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
from pathlib import Path

METADATA_VERSION = 2
METADATA_NAME = "resume-sync.json"
HOOK_NAME = "post-commit"
PDF_DIR = "public"
PDF_PATH = "public/resume.pdf"
_CONFIG_ENV = ("GIT_CONFIG_GLOBAL", "GIT_CONFIG_SYSTEM", "GIT_CONFIG_NOSYSTEM", "GIT_ATTR_NOSYSTEM")
USAGE = (
    "usage: resume_sync.py install <source-repo> <tracked-pdf-name> <portfolio-repo>"
    " | sync <source-repo> | uninstall <source-repo>"
)


class SyncError(Exception):
    pass


def _git(repo, *args, binary=False, error=None):
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_") or k in _CONFIG_ENV}
    env.update({"GIT_TERMINAL_PROMPT": "0", "GIT_OPTIONAL_LOCKS": "0", "GIT_NO_LAZY_FETCH": "1"})
    try:
        proc = subprocess.run(["git", "-C", str(repo), *args], env=env, capture_output=True, text=not binary)
    except OSError as exc:
        raise SyncError("could not run Git: %s" % (exc.strerror or "unavailable"))
    if error is not None and proc.returncode != 0:
        raise SyncError(error)
    return proc.stdout if error is not None else proc


def _entries(repo, args, error):
    return [entry for entry in _git(repo, *args, binary=True, error=error).split(b"\0") if entry]


def _resolve_repo(arg):
    if not arg:
        raise SyncError("repository path must not be empty")
    path = os.path.abspath(str(arg))
    proc = _git(path, "rev-parse", "--is-inside-work-tree")
    if proc.returncode != 0 or proc.stdout.strip() != "true":
        raise SyncError("path is not a Git working tree")
    top = _git(path, "rev-parse", "--show-toplevel", error="could not determine the repository root").rstrip("\n")
    if not top or os.path.realpath(top) != os.path.realpath(path):
        raise SyncError("path must be the Git repository root")
    return path


def _common_git_dir(repo):
    raw = _git(repo, "rev-parse", "--git-common-dir", error="could not locate Git metadata").rstrip("\n")
    if not raw:
        raise SyncError("could not locate Git metadata")
    return os.path.normpath(raw if os.path.isabs(raw) else os.path.join(str(repo), raw))


def _require_default_hooks(repo):
    proc = _git(repo, "config", "--get", "core.hooksPath")
    if proc.returncode == 0:
        raise SyncError("custom core.hooksPath is configured; refusing to change hooks")
    if proc.returncode != 1:
        raise SyncError("could not read the hooks configuration")


def _hook_paths(repo):
    common = _common_git_dir(repo)
    hooks_dir = os.path.join(common, "hooks")
    return hooks_dir, os.path.join(hooks_dir, HOOK_NAME), os.path.join(common, METADATA_NAME)


def _check_hooks_dir(hooks_dir, create=False):
    try:
        st = os.lstat(hooks_dir)
    except FileNotFoundError:
        if not create:
            return False
        try:
            os.makedirs(hooks_dir, mode=0o755)
        except OSError as exc:
            raise SyncError("could not create the hooks directory: %s" % (exc.strerror or "error"))
        return True
    except OSError as exc:
        raise SyncError("could not inspect the hooks directory: %s" % (exc.strerror or "error"))
    if stat.S_ISLNK(st.st_mode) or not stat.S_ISDIR(st.st_mode):
        raise SyncError("hooks directory must be a real directory")
    return True


def _read_bytes(path, label):
    try:
        return Path(path).read_bytes()
    except OSError as exc:
        raise SyncError("could not read %s: %s" % (label, exc.strerror or "error"))


def _regular_bytes(path, what, missing=None):
    try:
        st = os.lstat(path)
    except FileNotFoundError:
        if missing is None:
            return None, None
        raise SyncError(missing)
    except OSError as exc:
        raise SyncError("could not inspect %s: %s" % (what, exc.strerror or "error"))
    if stat.S_ISLNK(st.st_mode) or not stat.S_ISREG(st.st_mode):
        raise SyncError("%s must be a regular file, not a symlink" % what)
    return _read_bytes(path, what), st


def _read_hook(hook_path):
    data, st = _regular_bytes(hook_path, "the post-commit hook")
    return None if data is None else (data, st)


def _validate_pdf_name(name):
    if (not name or name in (".", "..") or len(name) <= 4 or not name.endswith(".pdf")
            or "/" in name or "\\" in name or os.path.basename(name) != name or name.startswith(":")
            or any(ch in name for ch in "*?[")
            or any(ord(ch) < 32 or ord(ch) == 127 for ch in name)):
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
    entries = _entries(repo, ("ls-tree", "-z", treeish, "--", name), "could not inspect the %s PDF in Git" % label)
    if len(entries) != 1:
        raise SyncError("configured %s PDF is missing from %s" % (label, treeish))
    mode, obj_type, sha = _parse_entry(entries[0], name, label)
    if obj_type != "blob" or mode not in ("100644", "100755", "120000"):
        raise SyncError("configured %s PDF is not a tracked regular file" % label)
    if mode == "120000":
        raise SyncError("configured %s PDF is a symlink; refusing to use it" % label)
    return mode, sha


def _read_blob(repo, sha, label):
    return _git(repo, "cat-file", "blob", sha, binary=True,
                error="could not read the committed %s PDF blob" % label)


def _committed_pdf(repo, name):
    _mode, sha = _tree_entry(repo, "HEAD", name, "source")
    data = _read_blob(repo, sha, "source")
    if (len(data) <= len(b"%PDF-") + len(b"%%EOF") or not data.startswith(b"%PDF-")
            or not data.rstrip().endswith(b"%%EOF")):
        raise SyncError("committed PDF is malformed; expected a PDF header and terminal %%EOF")
    return data


def _sha256(data):
    return hashlib.sha256(data).hexdigest()


def _portfolio_target(portfolio):
    public = os.path.join(str(portfolio), PDF_DIR)
    target = os.path.join(public, "resume.pdf")
    for path, kind in ((public, "directory"), (target, "file")):
        try:
            st = os.lstat(path)
        except FileNotFoundError:
            if kind == "directory":
                raise SyncError("portfolio public directory is missing")
            raise SyncError("portfolio PDF is missing; expected an existing regular tracked file")
        except OSError as exc:
            raise SyncError("could not inspect the portfolio %s: %s" % (kind, exc.strerror or "error"))
        if stat.S_ISLNK(st.st_mode):
            raise SyncError("portfolio %s must not be a symlink" % ("public directory" if kind == "directory" else "PDF"))
        if kind == "directory" and not stat.S_ISDIR(st.st_mode):
            raise SyncError("portfolio public path is not a directory")
        if kind == "file" and not stat.S_ISREG(st.st_mode):
            raise SyncError("portfolio PDF must be an existing regular file")
    return target


def _portfolio_head_and_index(portfolio):
    entries = _entries(portfolio, ("ls-tree", "-z", "HEAD", "--", PDF_PATH), "could not inspect the portfolio PDF at HEAD")
    if len(entries) != 1:
        raise SyncError("portfolio PDF is not committed at HEAD; refusing to sync")
    head_mode, obj_type, head_sha = _parse_entry(entries[0], PDF_PATH, "portfolio")
    if obj_type != "blob" or head_mode not in ("100644", "100755"):
        raise SyncError("portfolio HEAD PDF is not a regular tracked file")
    head_bytes = _read_blob(portfolio, head_sha, "portfolio")
    entries = _entries(portfolio, ("ls-files", "--stage", "-z", "--", PDF_PATH),
                       "could not inspect the portfolio index")
    if not entries:
        raise SyncError("portfolio PDF is not tracked in the index")
    if len(entries) != 1:
        raise SyncError("portfolio PDF has staged changes; resolve them before syncing")
    index_mode, index_sha, stage = _parse_entry(entries[0], PDF_PATH, "portfolio")
    if (stage != "0" or index_mode not in ("100644", "100755")
            or index_sha != head_sha or index_mode != head_mode):
        raise SyncError("portfolio PDF has staged changes; resolve them before syncing")
    return head_bytes


def _read_target(target):
    try:
        fd = os.open(target, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0))
    except OSError as exc:
        if exc.errno == errno.ELOOP:
            raise SyncError("portfolio PDF must not be a symlink")
        raise SyncError("could not read the portfolio PDF: %s" % (exc.strerror or "error"))
    with os.fdopen(fd, "rb") as handle:
        st = os.fstat(handle.fileno())
        if not stat.S_ISREG(st.st_mode):
            raise SyncError("portfolio PDF must be a regular file")
        return handle.read(), st


def _quiet(call, *args):
    try:
        call(*args)
    except Exception:
        pass


def _fsync_dir(directory):
    try:
        fd = os.open(directory, os.O_RDONLY)
        try:
            os.fsync(fd)
        finally:
            os.close(fd)
    except OSError:
        pass


def _atomic_write(path, data, mode, expected=None):
    path = os.fspath(path)
    directory = os.path.dirname(path) or "."
    fd = tmp = None
    try:
        fd, tmp = tempfile.mkstemp(prefix=".resume-sync-", dir=directory)
        os.fchmod(fd, mode)
        with os.fdopen(fd, "wb") as handle:
            fd = None
            handle.write(data)
            handle.flush()
            os.fsync(handle.fileno())
        if expected is not None:
            try:
                now = os.lstat(path)
            except OSError:
                now = None
            if (now is None or not stat.S_ISREG(now.st_mode)
                    or (now.st_dev, now.st_ino) != (expected.st_dev, expected.st_ino)):
                raise SyncError("destination changed during sync; refusing to replace it")
        os.replace(tmp, path)
        tmp = None
        _fsync_dir(directory)
    finally:
        if fd is not None:
            _quiet(os.close, fd)
        if tmp is not None:
            _quiet(os.unlink, tmp)


def _is_hex64(value):
    return isinstance(value, str) and len(value) == 64 and all(ch in "0123456789abcdef" for ch in value)


def _valid_metadata(data):
    if not isinstance(data, dict) or data.get("version") != METADATA_VERSION:
        return False
    keys = ("pdf_name", "source_root", "portfolio_root", "hook_sha256")
    if not all(isinstance(data.get(k), str) and data[k] for k in keys):
        return False
    identity = data.get("portfolio_identity")
    return (os.path.isabs(data["source_root"]) and os.path.isabs(data["portfolio_root"])
            and _is_hex64(data["hook_sha256"])
            and (data.get("last_digest") is None or _is_hex64(data.get("last_digest")))
            and isinstance(identity, dict) and set(identity) == {"dev", "ino"}
            and all(type(identity.get(k)) is int for k in ("dev", "ino")))


def _read_metadata(path):
    raw, _st = _regular_bytes(path, "resume sync metadata", "resume sync is not installed for this repository")
    try:
        data = json.loads(raw)
    except ValueError:
        raise SyncError("resume sync metadata is unreadable; reinstall or remove it")
    if not _valid_metadata(data):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    data["last_digest"] = data.get("last_digest")
    return data


def _write_metadata(path, metadata):
    _atomic_write(path, (json.dumps(metadata, sort_keys=True, indent=2) + "\n").encode("utf-8"), 0o600)


def _destination_identity(portfolio):
    common = _common_git_dir(portfolio)
    try:
        st = os.stat(os.path.realpath(common))
    except OSError as exc:
        raise SyncError("could not inspect portfolio Git metadata: %s" % (exc.strerror or "error"))
    return {"dev": st.st_dev, "ino": st.st_ino}


def _check_distinct(source, portfolio):
    source, portfolio = os.path.realpath(source), os.path.realpath(portfolio)
    try:
        common = os.path.commonpath([source, portfolio])
    except ValueError:
        return
    if common in (source, portfolio):
        raise SyncError("source and portfolio repositories must be separate checkouts")


def _restore_file(path, old_bytes, mode):
    if old_bytes is not None:
        _quiet(_atomic_write, path, old_bytes, mode)
    elif os.path.lexists(path):
        _quiet(os.unlink, path)


def _restore_target(target, old_data, old_mode):
    _quiet(lambda: _atomic_write(target, old_data, old_mode, expected=os.lstat(target)))


def _sync_target(source, portfolio, pdf_name, last_digest):
    data = _committed_pdf(source, pdf_name)
    digest = _sha256(data)
    target = _portfolio_target(portfolio)
    head_bytes = _portfolio_head_and_index(portfolio)
    current, current_stat = _read_target(target)
    mode = stat.S_IMODE(current_stat.st_mode)
    if current == data:
        return digest, False, current, mode, target
    if current != head_bytes and (last_digest is None or _sha256(current) != last_digest):
        raise SyncError("portfolio PDF has manual changes; resolve them before syncing")
    _atomic_write(target, data, mode, expected=current_stat)
    return digest, True, current, mode, target


def _run_sync(source, metadata, meta_path):
    _validate_pdf_name(metadata["pdf_name"])
    root = metadata["portfolio_root"]
    if not os.path.isabs(root):
        raise SyncError("resume sync metadata is invalid; reinstall or remove it")
    try:
        portfolio = _resolve_repo(root)
    except SyncError:
        raise SyncError("portfolio repository is missing or changed; reinstall resume sync")
    _check_distinct(source, portfolio)
    if metadata["portfolio_identity"] != _destination_identity(portfolio):
        raise SyncError("portfolio repository was replaced or moved; reinstall resume sync")
    digest, changed, old_data, old_mode, target = _sync_target(
        source, portfolio, metadata["pdf_name"], metadata["last_digest"]
    )
    updated = dict(metadata, last_digest=digest, source_root=source)
    if updated != metadata:
        try:
            _write_metadata(meta_path, updated)
        except Exception:
            if changed:
                _restore_target(target, old_data, old_mode)
            raise
    return changed


def _guarded(action):
    try:
        action()
        return 0
    except SyncError as exc:
        print("resume-sync: %s" % exc, file=sys.stderr)
        return 1
    except OSError as exc:
        print("resume-sync: filesystem error: %s" % (exc.strerror or "operation failed"), file=sys.stderr)
        return 1


def _hook_action():
    repo = _resolve_repo(os.getcwd())
    _require_default_hooks(repo)
    hooks_dir, hook_path, meta_path = _hook_paths(repo)
    if not _check_hooks_dir(hooks_dir):
        raise SyncError("hooks directory is missing; reinstall resume sync")
    hook_entry = _read_hook(hook_path)
    if hook_entry is None:
        raise SyncError("post-commit hook is missing; reinstall resume sync")
    if os.path.realpath(os.path.abspath(__file__)) != os.path.realpath(hook_path):
        raise SyncError("post-commit hook does not belong to this repository")
    metadata = _read_metadata(meta_path)
    if _sha256(hook_entry[0]) != metadata["hook_sha256"]:
        raise SyncError("post-commit hook was modified; reinstall resume sync")
    _run_sync(repo, metadata, meta_path)


def _sync_cli(source_arg):
    source = _resolve_repo(source_arg)
    meta_path = os.path.join(_common_git_dir(source), METADATA_NAME)
    _run_sync(source, _read_metadata(meta_path), meta_path)


def _install(source_arg, pdf_name, portfolio_arg):
    _validate_pdf_name(pdf_name)
    source = _resolve_repo(source_arg)
    portfolio = _resolve_repo(portfolio_arg)
    _check_distinct(source, portfolio)
    _require_default_hooks(source)
    hooks_dir, hook_path, meta_path = _hook_paths(source)
    hooks_exist = _check_hooks_dir(hooks_dir)
    existing_meta = old_meta_bytes = old_hook_bytes = None
    if os.path.lexists(meta_path):
        existing_meta = _read_metadata(meta_path)
        old_meta_bytes = _read_bytes(meta_path, "resume sync metadata")
    hook_entry = _read_hook(hook_path) if hooks_exist else None
    old_hook_mode = stat.S_IMODE(hook_entry[1].st_mode) if hook_entry is not None else 0o755
    if hook_entry is not None:
        old_hook_bytes = hook_entry[0]
        if existing_meta is None:
            raise SyncError("existing post-commit hook is not managed by resume sync; refusing to replace it")
        if _sha256(old_hook_bytes) != existing_meta["hook_sha256"]:
            raise SyncError("post-commit hook was modified; refusing to replace it")
    script = _read_bytes(Path(__file__).resolve(), "the installer script")
    identity = _destination_identity(portfolio)
    old_digest = existing_meta["last_digest"] if (
        existing_meta is not None and existing_meta["portfolio_identity"] == identity
    ) else None
    digest, changed, old_data, old_mode, target = _sync_target(source, portfolio, pdf_name, old_digest)
    metadata = {
        "version": METADATA_VERSION, "pdf_name": pdf_name, "source_root": source,
        "portfolio_root": portfolio, "portfolio_identity": identity,
        "last_digest": digest, "hook_sha256": _sha256(script),
    }
    try:
        _check_hooks_dir(hooks_dir, create=True)
        _write_metadata(meta_path, metadata)
        _atomic_write(hook_path, script, 0o755)
    except Exception:
        _restore_file(meta_path, old_meta_bytes, 0o600)
        _restore_file(hook_path, old_hook_bytes, old_hook_mode)
        if changed:
            _restore_target(target, old_data, old_mode)
        raise


def _uninstall(source_arg):
    source = _resolve_repo(source_arg)
    _require_default_hooks(source)
    hooks_dir, hook_path, meta_path = _hook_paths(source)
    hook_entry = _read_hook(hook_path) if _check_hooks_dir(hooks_dir) else None
    if not os.path.lexists(meta_path):
        if hook_entry is not None:
            raise SyncError("post-commit hook is not managed by resume sync; refusing to remove it")
        return
    metadata = _read_metadata(meta_path)
    if hook_entry is not None and _sha256(hook_entry[0]) != metadata["hook_sha256"]:
        raise SyncError("post-commit hook was modified; refusing to remove it")
    try:
        if hook_entry is not None:
            os.unlink(hook_path)
        os.unlink(meta_path)
    except OSError as exc:
        raise SyncError("could not remove resume sync files: %s" % (exc.strerror or "error"))


def main(argv):
    if len(argv) == 1 and os.path.basename(argv[0]) == HOOK_NAME:
        return _guarded(_hook_action)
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
    return _guarded(action)


if __name__ == "__main__":
    sys.exit(main(sys.argv))
