#!/usr/bin/env python3
"""Sync a committed PDF from a source repository into a local portfolio checkout."""

import errno
import hashlib
import json
import os
import stat
import subprocess
import sys
import tempfile

METADATA_VERSION = 1
METADATA_NAME = "resume-sync.json"
HOOK_NAME = "post-commit"
PDF_DIR = "public"
PDF_PATH = "public/resume.pdf"
_CONFIG_ENV = (
    "GIT_CONFIG_GLOBAL",
    "GIT_CONFIG_SYSTEM",
    "GIT_CONFIG_NOSYSTEM",
    "GIT_ATTR_NOSYSTEM",
)
USAGE = (
    "usage: resume_sync.py install <source-repo> <tracked-pdf-name> <portfolio-repo>"
    " | sync <source-repo> | uninstall <source-repo>"
)


class SyncError(Exception):
    pass


def _git_env():
    env = {}
    for key, value in os.environ.items():
        if key.startswith("GIT_"):
            if key in _CONFIG_ENV:
                env[key] = value
            continue
        env[key] = value
    env["GIT_TERMINAL_PROMPT"] = "0"
    env["GIT_OPTIONAL_LOCKS"] = "0"
    env["GIT_NO_LAZY_FETCH"] = "1"
    return env


def _git(repo, *args, binary=False):
    try:
        return subprocess.run(
            ["git", "-C", repo, *args],
            env=_git_env(),
            capture_output=True,
            text=not binary,
        )
    except OSError as exc:
        raise SyncError("could not run Git: %s" % (exc.strerror or "unavailable"))


def _resolve_repo(arg):
    if not arg:
        raise SyncError("repository path must not be empty")
    path = os.path.abspath(arg)
    proc = _git(path, "rev-parse", "--is-inside-work-tree")
    if proc.returncode != 0 or proc.stdout.strip() != "true":
        raise SyncError("path is not a Git working tree")
    proc = _git(path, "rev-parse", "--show-toplevel")
    if proc.returncode != 0 or not proc.stdout.rstrip("\n"):
        raise SyncError("could not determine the repository root")
    top = proc.stdout.rstrip("\n")
    if os.path.realpath(top) != os.path.realpath(path):
        raise SyncError("path must be the Git repository root")
    return path


def _common_git_dir(repo):
    proc = _git(repo, "rev-parse", "--git-common-dir")
    if proc.returncode != 0 or not proc.stdout.rstrip("\n"):
        raise SyncError("could not locate Git metadata")
    raw = proc.stdout.rstrip("\n")
    if not os.path.isabs(raw):
        raw = os.path.join(repo, raw)
    return os.path.normpath(raw)


def _require_default_hooks(repo):
    proc = _git(repo, "config", "--get", "core.hooksPath")
    if proc.returncode == 0:
        raise SyncError("custom core.hooksPath is configured; refusing to change hooks")
    if proc.returncode != 1:
        raise SyncError("could not read the hooks configuration")


def _validate_pdf_name(name):
    if (
        not name
        or name in (".", "..")
        or len(name) <= 4
        or not name.endswith(".pdf")
        or "/" in name
        or "\\" in name
        or os.path.basename(name) != name
        or name.startswith(":")
        or any(ch in name for ch in "*?[")
        or any(ord(ch) < 32 or ord(ch) == 127 for ch in name)
    ):
        raise SyncError("configured PDF name must be a single root-level .pdf filename")


def _parse_entry(entry, expected_path, label):
    meta, sep, path = entry.partition(b"\t")
    if not sep or os.fsdecode(path) != expected_path:
        raise SyncError("configured %s PDF path does not match one tracked file" % label)
    parts = meta.decode("ascii", "replace").split(" ")
    if len(parts) != 3:
        raise SyncError("could not parse the %s PDF entry" % label)
    return parts


def _tree_entry(repo, treeish, name, label):
    proc = _git(repo, "ls-tree", "-z", treeish, "--", name, binary=True)
    if proc.returncode != 0:
        raise SyncError("could not inspect the %s PDF in Git" % label)
    entries = [entry for entry in proc.stdout.split(b"\0") if entry]
    if len(entries) != 1:
        raise SyncError("configured %s PDF is missing from %s" % (label, treeish))
    mode, obj_type, sha = _parse_entry(entries[0], name, label)
    if obj_type != "blob":
        raise SyncError("configured %s PDF is not a tracked file" % label)
    if mode == "120000":
        raise SyncError("configured %s PDF is a symlink; refusing to use it" % label)
    if mode not in ("100644", "100755"):
        raise SyncError("configured %s PDF is not a regular file" % label)
    return mode, sha


def _read_blob(repo, sha, label):
    proc = _git(repo, "cat-file", "blob", sha, binary=True)
    if proc.returncode != 0:
        raise SyncError("could not read the committed %s PDF blob" % label)
    return proc.stdout


def _validate_pdf(data):
    if (
        len(data) <= len(b"%PDF-") + len(b"%%EOF")
        or not data.startswith(b"%PDF-")
        or not data.rstrip().endswith(b"%%EOF")
    ):
        raise SyncError("committed PDF is malformed; expected a PDF header and terminal %%EOF")


def _committed_pdf(repo, name):
    _mode, sha = _tree_entry(repo, "HEAD", name, "source")
    data = _read_blob(repo, sha, "source")
    _validate_pdf(data)
    return data


def _sha256(data):
    return hashlib.sha256(data).hexdigest()


def _portfolio_target(portfolio):
    public = os.path.join(portfolio, PDF_DIR)
    try:
        public_stat = os.lstat(public)
    except FileNotFoundError:
        raise SyncError("portfolio public directory is missing")
    except OSError as exc:
        raise SyncError("could not inspect the portfolio public directory: %s" % (exc.strerror or "error"))
    if stat.S_ISLNK(public_stat.st_mode):
        raise SyncError("portfolio public directory must not be a symlink")
    if not stat.S_ISDIR(public_stat.st_mode):
        raise SyncError("portfolio public path is not a directory")

    target = os.path.join(public, "resume.pdf")
    try:
        target_stat = os.lstat(target)
    except FileNotFoundError:
        raise SyncError("portfolio PDF is missing; expected an existing regular tracked file")
    except OSError as exc:
        raise SyncError("could not inspect the portfolio PDF: %s" % (exc.strerror or "error"))
    if stat.S_ISLNK(target_stat.st_mode):
        raise SyncError("portfolio PDF must not be a symlink")
    if not stat.S_ISREG(target_stat.st_mode):
        raise SyncError("portfolio PDF must be an existing regular file")
    return target


def _portfolio_head_and_index(portfolio):
    proc = _git(portfolio, "ls-tree", "-z", "HEAD", "--", PDF_PATH, binary=True)
    if proc.returncode != 0:
        raise SyncError("could not inspect the portfolio PDF at HEAD")
    entries = [entry for entry in proc.stdout.split(b"\0") if entry]
    if len(entries) != 1:
        raise SyncError("portfolio PDF is not committed at HEAD; refusing to sync")
    head_mode, obj_type, head_sha = _parse_entry(entries[0], PDF_PATH, "portfolio")
    if obj_type != "blob" or head_mode not in ("100644", "100755"):
        raise SyncError("portfolio HEAD PDF is not a regular tracked file")
    head_bytes = _read_blob(portfolio, head_sha, "portfolio")

    proc = _git(portfolio, "ls-files", "--stage", "-z", "--", PDF_PATH, binary=True)
    if proc.returncode != 0:
        raise SyncError("could not inspect the portfolio index")
    entries = [entry for entry in proc.stdout.split(b"\0") if entry]
    if not entries:
        raise SyncError("portfolio PDF is not tracked in the index")
    if len(entries) != 1:
        raise SyncError("portfolio PDF has staged changes; resolve them before syncing")
    index_mode, index_sha, stage = _parse_entry(entries[0], PDF_PATH, "portfolio")
    if stage != "0":
        raise SyncError("portfolio PDF has staged changes; resolve them before syncing")
    if index_mode not in ("100644", "100755") or index_sha != head_sha or index_mode != head_mode:
        raise SyncError("portfolio PDF has staged changes; resolve them before syncing")
    return head_bytes


def _read_target(target):
    flags = os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0)
    try:
        fd = os.open(target, flags)
    except OSError as exc:
        if exc.errno == errno.ELOOP:
            raise SyncError("portfolio PDF must not be a symlink")
        raise SyncError("could not read the portfolio PDF: %s" % (exc.strerror or "error"))
    try:
        st = os.fstat(fd)
        if not stat.S_ISREG(st.st_mode):
            raise SyncError("portfolio PDF must be a regular file")
        chunks = []
        while True:
            chunk = os.read(fd, 1024 * 1024)
            if not chunk:
                break
            chunks.append(chunk)
        return b"".join(chunks), st
    finally:
        os.close(fd)


def _fsync_dir(directory):
    try:
        fd = os.open(directory, os.O_RDONLY)
    except OSError:
        return
    try:
        os.fsync(fd)
    except OSError:
        pass
    finally:
        os.close(fd)


def _atomic_write(path, data, mode, expected=None):
    directory = os.path.dirname(path) or "."
    fd = None
    tmp = None
    try:
        fd, tmp = tempfile.mkstemp(prefix=".resume-sync-", dir=directory)
        os.fchmod(fd, mode)
        view = memoryview(data)
        while view:
            written = os.write(fd, view)
            if written <= 0:
                raise OSError(errno.EIO, "short write")
            view = view[written:]
        os.fsync(fd)
        os.close(fd)
        fd = None
        if expected is not None:
            try:
                now = os.lstat(path)
            except OSError:
                raise SyncError("destination changed during sync; refusing to replace it")
            if (
                not stat.S_ISREG(now.st_mode)
                or now.st_dev != expected.st_dev
                or now.st_ino != expected.st_ino
            ):
                raise SyncError("destination changed during sync; refusing to replace it")
        os.replace(tmp, path)
        tmp = None
        _fsync_dir(directory)
    finally:
        if fd is not None:
            try:
                os.close(fd)
            except OSError:
                pass
        if tmp is not None:
            try:
                os.unlink(tmp)
            except OSError:
                pass


def _is_hex64(value):
    return (
        isinstance(value, str)
        and len(value) == 64
        and all(ch in "0123456789abcdef" for ch in value)
    )


def _read_metadata(path):
    try:
        st = os.lstat(path)
    except FileNotFoundError:
        raise SyncError("resume sync is not installed for this repository")
    except OSError as exc:
        raise SyncError("could not read resume sync metadata: %s" % (exc.strerror or "error"))
    if not stat.S_ISREG(st.st_mode):
        raise SyncError("resume sync metadata must be a regular file")
    try:
        with open(path, "r", encoding="utf-8") as handle:
            data = json.load(handle)
    except OSError as exc:
        raise SyncError("could not read resume sync metadata: %s" % (exc.strerror or "error"))
    except (ValueError, UnicodeDecodeError):
        raise SyncError("resume sync metadata is unreadable; reinstall or remove it")
    if not isinstance(data, dict) or data.get("version") != METADATA_VERSION:
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    for key in ("pdf_name", "source_root", "portfolio_root", "hook_sha256"):
        if not isinstance(data.get(key), str) or not data[key]:
            raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    if not _is_hex64(data["hook_sha256"]):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    last_digest = data.get("last_digest")
    if last_digest is not None and not _is_hex64(last_digest):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    data["last_digest"] = last_digest
    return data


def _metadata_payload(metadata):
    return (json.dumps(metadata, sort_keys=True, indent=2) + "\n").encode("utf-8")


def _write_metadata(path, metadata):
    _atomic_write(path, _metadata_payload(metadata), 0o600)


def _script_bytes():
    try:
        with open(os.path.abspath(__file__), "rb") as handle:
            return handle.read()
    except OSError as exc:
        raise SyncError("could not read the installer script: %s" % (exc.strerror or "error"))


def _check_distinct(source, portfolio):
    source_real = os.path.realpath(source)
    portfolio_real = os.path.realpath(portfolio)
    if source_real == portfolio_real:
        raise SyncError("source and portfolio repositories must be separate checkouts")
    try:
        common = os.path.commonpath([source_real, portfolio_real])
    except ValueError:
        common = ""
    if common == source_real or common == portfolio_real:
        raise SyncError("source and portfolio repositories must be separate checkouts")


def _sync_target(source, portfolio, pdf_name, last_digest):
    data = _committed_pdf(source, pdf_name)
    digest = _sha256(data)
    target = _portfolio_target(portfolio)
    head_bytes = _portfolio_head_and_index(portfolio)
    current, current_stat = _read_target(target)
    mode = stat.S_IMODE(current_stat.st_mode)
    if current == data:
        return digest, False, current, mode, current_stat, target
    current_digest = _sha256(current)
    if current != head_bytes and (last_digest is None or current_digest != last_digest):
        raise SyncError("portfolio PDF has manual changes; resolve them before syncing")
    _atomic_write(target, data, mode, expected=current_stat)
    return digest, True, current, mode, current_stat, target


def _run_sync(source_root, metadata, meta_path):
    if not isinstance(source_root, str) or not os.path.isabs(source_root):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    _validate_pdf_name(metadata["pdf_name"])
    portfolio_root = metadata["portfolio_root"]
    if not os.path.isabs(portfolio_root):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    source = _resolve_repo(source_root)
    if os.path.realpath(source) != os.path.realpath(source_root):
        raise SyncError("resume sync metadata does not match this repository; reinstall it")
    portfolio = _resolve_repo(portfolio_root)
    _check_distinct(source, portfolio)
    old_digest = metadata["last_digest"]
    digest, changed, old_data, old_mode, _old_stat, target = _sync_target(
        source, portfolio, metadata["pdf_name"], old_digest
    )
    if digest != old_digest:
        metadata["last_digest"] = digest
        try:
            _write_metadata(meta_path, metadata)
        except Exception:
            metadata["last_digest"] = old_digest
            if changed:
                try:
                    now = os.lstat(target)
                    _atomic_write(target, old_data, old_mode, expected=now)
                except Exception:
                    pass
            raise
    return changed


def _hook_main():
    hook_file = os.path.realpath(os.path.abspath(__file__))
    git_dir = os.path.dirname(os.path.dirname(hook_file))
    meta_path = os.path.join(git_dir, METADATA_NAME)
    try:
        metadata = _read_metadata(meta_path)
        _run_sync(metadata["source_root"], metadata, meta_path)
        return 0
    except SyncError as exc:
        print("resume-sync: %s" % exc, file=sys.stderr)
        return 1
    except OSError as exc:
        print("resume-sync: filesystem error: %s" % (exc.strerror or "operation failed"), file=sys.stderr)
        return 1


def _sync_cli(source_arg):
    source = _resolve_repo(source_arg)
    common = _common_git_dir(source)
    meta_path = os.path.join(common, METADATA_NAME)
    metadata = _read_metadata(meta_path)
    if os.path.realpath(metadata["source_root"]) != os.path.realpath(source):
        raise SyncError("resume sync metadata does not match this repository; reinstall it")
    _run_sync(source, metadata, meta_path)


def _ensure_hooks_dir(hooks_dir):
    if os.path.lexists(hooks_dir):
        try:
            st = os.lstat(hooks_dir)
        except OSError as exc:
            raise SyncError("could not inspect the hooks directory: %s" % (exc.strerror or "error"))
        if stat.S_ISLNK(st.st_mode) or not stat.S_ISDIR(st.st_mode):
            raise SyncError("hooks directory must be a real directory")
        return
    try:
        os.makedirs(hooks_dir, mode=0o755)
    except OSError as exc:
        raise SyncError("could not create the hooks directory: %s" % (exc.strerror or "error"))


def _install(source_arg, pdf_name, portfolio_arg):
    _validate_pdf_name(pdf_name)
    source = _resolve_repo(source_arg)
    portfolio = _resolve_repo(portfolio_arg)
    _check_distinct(source, portfolio)
    _require_default_hooks(source)
    common = _common_git_dir(source)
    meta_path = os.path.join(common, METADATA_NAME)
    hooks_dir = os.path.join(common, "hooks")
    hook_path = os.path.join(hooks_dir, HOOK_NAME)

    if os.path.lexists(hooks_dir):
        try:
            hooks_stat = os.lstat(hooks_dir)
        except OSError as exc:
            raise SyncError("could not inspect the hooks directory: %s" % (exc.strerror or "error"))
        if stat.S_ISLNK(hooks_stat.st_mode) or not stat.S_ISDIR(hooks_stat.st_mode):
            raise SyncError("hooks directory must be a real directory")

    existing_meta = None
    old_meta_bytes = None
    if os.path.lexists(meta_path):
        existing_meta = _read_metadata(meta_path)
        try:
            with open(meta_path, "rb") as handle:
                old_meta_bytes = handle.read()
        except OSError as exc:
            raise SyncError("could not read resume sync metadata: %s" % (exc.strerror or "error"))

    old_hook_bytes = None
    old_hook_mode = 0o755
    if os.path.lexists(hook_path):
        try:
            hook_stat = os.lstat(hook_path)
        except OSError as exc:
            raise SyncError("could not inspect the post-commit hook: %s" % (exc.strerror or "error"))
        if stat.S_ISLNK(hook_stat.st_mode) or not stat.S_ISREG(hook_stat.st_mode):
            raise SyncError("existing post-commit hook is not a regular file; refusing to replace it")
        if existing_meta is None:
            raise SyncError("existing post-commit hook is not managed by resume sync; refusing to replace it")
        try:
            with open(hook_path, "rb") as handle:
                old_hook_bytes = handle.read()
        except OSError as exc:
            raise SyncError("could not read the post-commit hook: %s" % (exc.strerror or "error"))
        if _sha256(old_hook_bytes) != existing_meta["hook_sha256"]:
            raise SyncError("post-commit hook was modified; refusing to replace it")
        old_hook_mode = stat.S_IMODE(hook_stat.st_mode)

    script = _script_bytes()
    old_digest = existing_meta["last_digest"] if existing_meta is not None else None
    digest, changed, old_data, old_mode, _old_stat, target = _sync_target(
        source, portfolio, pdf_name, old_digest
    )
    metadata = {
        "version": METADATA_VERSION,
        "pdf_name": pdf_name,
        "source_root": source,
        "portfolio_root": portfolio,
        "last_digest": digest,
        "hook_sha256": _sha256(script),
    }

    wrote_meta = False
    wrote_hook = False
    try:
        _ensure_hooks_dir(hooks_dir)
        _write_metadata(meta_path, metadata)
        wrote_meta = True
        _atomic_write(hook_path, script, 0o755)
        wrote_hook = True
    except Exception:
        try:
            if old_meta_bytes is not None:
                _atomic_write(meta_path, old_meta_bytes, 0o600)
            elif wrote_meta and os.path.lexists(meta_path):
                os.unlink(meta_path)
        except Exception:
            pass
        try:
            if old_hook_bytes is not None:
                _atomic_write(hook_path, old_hook_bytes, old_hook_mode)
            elif wrote_hook and os.path.lexists(hook_path):
                os.unlink(hook_path)
        except Exception:
            pass
        if changed:
            try:
                now = os.lstat(target)
                _atomic_write(target, old_data, old_mode, expected=now)
            except Exception:
                pass
        raise


def _uninstall(source_arg):
    source = _resolve_repo(source_arg)
    _require_default_hooks(source)
    common = _common_git_dir(source)
    meta_path = os.path.join(common, METADATA_NAME)
    hook_path = os.path.join(common, "hooks", HOOK_NAME)
    hook_exists = os.path.lexists(hook_path)
    meta_exists = os.path.lexists(meta_path)
    if not meta_exists:
        if hook_exists:
            raise SyncError("post-commit hook is not managed by resume sync; refusing to remove it")
        return
    metadata = _read_metadata(meta_path)
    if hook_exists:
        try:
            hook_stat = os.lstat(hook_path)
        except OSError as exc:
            raise SyncError("could not inspect the post-commit hook: %s" % (exc.strerror or "error"))
        if stat.S_ISLNK(hook_stat.st_mode) or not stat.S_ISREG(hook_stat.st_mode):
            raise SyncError("post-commit hook is not a regular file; refusing to remove it")
        try:
            with open(hook_path, "rb") as handle:
                hook_bytes = handle.read()
        except OSError as exc:
            raise SyncError("could not read the post-commit hook: %s" % (exc.strerror or "error"))
        if _sha256(hook_bytes) != metadata["hook_sha256"]:
            raise SyncError("post-commit hook was modified; refusing to remove it")
    try:
        if hook_exists:
            os.unlink(hook_path)
        os.unlink(meta_path)
    except OSError as exc:
        raise SyncError("could not remove resume sync files: %s" % (exc.strerror or "error"))


def main(argv):
    if len(argv) == 1 and os.path.basename(argv[0]) == HOOK_NAME:
        return _hook_main()
    args = argv[1:]
    if len(args) == 4 and args[0] == "install":
        action = lambda: _install(args[1], args[2], args[3])
    elif len(args) == 2 and args[0] == "sync":
        action = lambda: _sync_cli(args[1])
    elif len(args) == 2 and args[0] == "uninstall":
        action = lambda: _uninstall(args[1])
    else:
        print(USAGE, file=sys.stderr)
        return 2
    try:
        action()
        return 0
    except SyncError as exc:
        print("resume-sync: %s" % exc, file=sys.stderr)
        return 1
    except OSError as exc:
        print("resume-sync: filesystem error: %s" % (exc.strerror or "operation failed"), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv))
