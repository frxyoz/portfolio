#!/usr/bin/env python3
"""Integration tests for the local resume PDF sync using synthetic Git fixtures."""

import os
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SCRIPT = REPO_ROOT / "scripts" / "resume_sync.py"


def synthetic_pdf(tag):
    if isinstance(tag, str):
        tag = tag.encode("ascii")
    return (
        b"%PDF-1.4\n"
        b"1 0 obj\n<< /Title (Synthetic " + tag + b") >>\nendobj\n"
        b"trailer\n<< /Root 1 0 R >>\n%%EOF\n"
    )


class ResumeSyncTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory(prefix="resume-sync-test-")
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)
        self.home = self.root / "home"
        self.home.mkdir()
        env = os.environ.copy()
        for key in list(env):
            if key.startswith("GIT_"):
                del env[key]
        env.update({
            "HOME": str(self.home),
            "XDG_CONFIG_HOME": str(self.home / ".config"),
            "GIT_CONFIG_NOSYSTEM": "1",
            "GIT_CONFIG_GLOBAL": os.devnull,
            "GIT_TERMINAL_PROMPT": "0",
        })
        self.env = env

    def git(self, repo, *args, check=True):
        proc = subprocess.run(
            ["git", "-C", str(repo), *args],
            env=self.env,
            capture_output=True,
            text=True,
        )
        if check and proc.returncode != 0:
            self.fail("git %r failed (%d): %s" % (args, proc.returncode, proc.stderr))
        return proc

    def init_repo(self, path):
        proc = subprocess.run(
            ["git", "-c", "init.defaultBranch=main", "init", "-q", str(path)],
            env=self.env,
            capture_output=True,
            text=True,
        )
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.git(path, "config", "user.name", "Synthetic Tester")
        self.git(path, "config", "user.email", "synthetic@example.invalid")
        self.git(path, "config", "commit.gpgsign", "false")
        self.git(path, "config", "tag.gpgsign", "false")
        self.git(path, "config", "core.autocrlf", "false")

    def commit(self, repo, message, *extra, check=True):
        return self.git(repo, "commit", "-q", "-m", message, *extra, check=check)

    def make_portfolio(self, name="portfolio", pdf_bytes=None, mode=0o644):
        path = Path(name)
        if not path.is_absolute():
            path = self.root / path
        path.mkdir(parents=True, exist_ok=True)
        self.init_repo(path)
        public = path / "public"
        public.mkdir()
        target = public / "resume.pdf"
        target.write_bytes(pdf_bytes if pdf_bytes is not None else synthetic_pdf("portfolio-clean"))
        os.chmod(target, mode)
        (path / "notes.txt").write_text("portfolio notes\n", encoding="utf-8")
        self.git(path, "add", "public/resume.pdf", "notes.txt")
        self.commit(path, "initial portfolio")
        return path

    def make_source(self, name="source-repo", pdf_name="resume.pdf", pdf_bytes=None):
        path = Path(name)
        if not path.is_absolute():
            path = self.root / name
        path.mkdir(parents=True, exist_ok=True)
        self.init_repo(path)
        pdf_path = path / pdf_name
        pdf_path.parent.mkdir(parents=True, exist_ok=True)
        pdf_path.write_bytes(pdf_bytes if pdf_bytes is not None else synthetic_pdf("source-one"))
        (path / "notes.txt").write_text("source notes\n", encoding="utf-8")
        self.git(path, "add", "-A")
        self.commit(path, "initial source")
        return path

    def run_cli(self, *args, script=None):
        command = [sys.executable, "-B", str(script or SCRIPT), *[str(a) for a in args]]
        return subprocess.run(command, cwd=str(REPO_ROOT), env=self.env, capture_output=True, text=True)

    def run_hook(self, source, cwd=None):
        hook = source / ".git" / "hooks" / "post-commit"
        return subprocess.run(
            [str(hook)], cwd=str(cwd or source), env=self.env, capture_output=True, text=True
        )

    def hook_path(self, source):
        return source / ".git" / "hooks" / "post-commit"

    def metadata_path(self, source):
        return source / ".git" / "resume-sync.json"

    def assert_pdf(self, path, expected):
        self.assertEqual(path.read_bytes(), expected)

    def assert_no_temp_files(self, directory):
        leftovers = [p.name for p in directory.iterdir() if p.name.startswith(".resume-sync-")]
        self.assertEqual(leftovers, [])


class ResumeSyncTests(ResumeSyncTest):
    def test_install_seeds_and_commits_update_unstaged_target(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        portfolio_head = self.git(portfolio, "rev-parse", "HEAD").stdout.strip()
        portfolio_index = self.git(portfolio, "ls-files", "--stage").stdout
        source_tracked = self.git(source, "ls-files").stdout

        (source / "resume.pdf").write_bytes(synthetic_pdf("uncommitted-working"))
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("a"))
        self.assertEqual(self.git(source, "ls-files").stdout, source_tracked)
        self.assertTrue(self.metadata_path(source).is_file())
        self.assertTrue(self.hook_path(source).is_file())
        self.assertTrue(os.access(self.hook_path(source), os.X_OK))
        self.assertEqual(self.git(portfolio, "rev-parse", "HEAD").stdout.strip(), portfolio_head)
        self.assertEqual(self.git(portfolio, "ls-files", "--stage").stdout, portfolio_index)
        self.assertEqual(self.git(portfolio, "diff", "--cached", "--name-only").stdout, "")
        self.assertEqual(self.git(portfolio, "diff", "--name-only", "--", "public/resume.pdf").stdout.strip(), "public/resume.pdf")
        self.assertEqual(sorted(p.name for p in (portfolio / "public").iterdir()), ["resume.pdf"])
        self.assert_no_temp_files(portfolio / "public")
        self.assert_no_temp_files(source / ".git" / "hooks")

        st1 = os.stat(target)
        (source / "notes.txt").write_text("changed source notes\n", encoding="utf-8")
        self.git(source, "add", "notes.txt")
        self.assertEqual(self.commit(source, "source only").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("a"))
        st2 = os.stat(target)
        self.assertEqual((st2.st_mtime_ns, st2.st_ino), (st1.st_mtime_ns, st1.st_ino))

        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "second pdf").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))
        st3 = os.stat(target)
        self.assertEqual(self.git(portfolio, "rev-parse", "HEAD").stdout.strip(), portfolio_head)
        self.assertEqual(self.git(portfolio, "ls-files", "--stage").stdout, portfolio_index)
        self.assertEqual(self.git(portfolio, "diff", "--cached", "--name-only").stdout, "")
        self.assertEqual(self.git(portfolio, "diff", "--name-only", "--", "public/resume.pdf").stdout.strip(), "public/resume.pdf")
        self.assertEqual((portfolio / "notes.txt").read_text(encoding="utf-8"), "portfolio notes\n")

        (source / "resume.pdf").write_bytes(synthetic_pdf("c"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "third pdf").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("c"))
        st4 = os.stat(target)
        self.assertEqual(self.git(portfolio, "ls-files", "--stage").stdout, portfolio_index)
        self.assertEqual(self.git(portfolio, "diff", "--cached", "--name-only").stdout, "")
        self.assertNotEqual(st4.st_ino, st3.st_ino)
        self.assertGreater(st4.st_mtime_ns, st1.st_mtime_ns)
        self.assertEqual(sorted(p.name for p in (portfolio / "public").iterdir()), ["resume.pdf"])
        self.assert_no_temp_files(portfolio / "public")

    def test_sync_ignores_uncommitted_and_staged_source_pdf(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("committed"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)

        (source / "resume.pdf").write_bytes(synthetic_pdf("dirty-worktree"))
        proc = self.run_cli("sync", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("committed"))

        (source / "resume.pdf").write_bytes(synthetic_pdf("staged-only"))
        self.git(source, "add", "resume.pdf")
        proc = self.run_cli("sync", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("committed"))
        staged_blob = self.git(source, "rev-parse", ":resume.pdf").stdout.strip()
        head_blob = self.git(source, "rev-parse", "HEAD:resume.pdf").stdout.strip()
        self.assertNotEqual(staged_blob, head_blob)

    def test_identical_blob_source_only_empty_and_repeated_sync_do_not_rewrite_target(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("same"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        before = os.stat(target)

        (source / "notes.txt").write_text("changed source notes\n", encoding="utf-8")
        self.git(source, "add", "notes.txt")
        self.assertEqual(self.commit(source, "source only").returncode, 0)
        self.assertEqual(self.commit(source, "empty commit", "--allow-empty").returncode, 0)
        proc = self.run_cli("sync", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        after = os.stat(target)
        self.assertEqual((after.st_mtime_ns, after.st_ino), (before.st_mtime_ns, before.st_ino))
        self.assert_pdf(target, synthetic_pdf("same"))

    def test_literal_paths_with_spaces_and_apostrophes(self):
        base = self.root / "dir with spaces" / "it's synthetic"
        source = self.make_source(base / "source repo's copy", pdf_name="my resume's draft.pdf", pdf_bytes=synthetic_pdf("one"))
        portfolio = self.make_portfolio(base / "portfolio's checkout", pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        proc = self.run_cli("install", source, "my resume's draft.pdf", portfolio)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("one"))

        (source / "my resume's draft.pdf").write_bytes(synthetic_pdf("two"))
        self.git(source, "add", "--", "my resume's draft.pdf")
        self.assertEqual(self.commit(source, "second pdf").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("two"))

        proc = self.run_cli("uninstall", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())
        self.assert_pdf(target, synthetic_pdf("two"))

    def test_install_rejects_missing_malformed_symlink_and_invalid_names(self):
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        old = target.read_bytes()

        missing = self.make_source("source-missing", pdf_bytes=synthetic_pdf("valid"))
        self.git(missing, "rm", "-q", "resume.pdf")
        self.commit(missing, "remove pdf")
        proc = self.run_cli("install", missing, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertNotIn("%PDF-", proc.stderr)
        self.assertFalse(self.hook_path(missing).exists())
        self.assertFalse(self.metadata_path(missing).exists())
        self.assertEqual(target.read_bytes(), old)

        for index, bad in enumerate((b"", b"plain text\n", b"%PDF-1.4\ntruncated\n", b"headerless\n%%EOF\n")):
            bad_source = self.make_source("source-bad-%d" % index, pdf_bytes=bad)
            proc = self.run_cli("install", bad_source, "resume.pdf", portfolio)
            self.assertNotEqual(proc.returncode, 0, "bad pdf %d" % index)
            self.assertIn("resume-sync:", proc.stderr)
            self.assertNotIn("%PDF-", proc.stderr)
            self.assertFalse(self.hook_path(bad_source).exists())
            self.assertFalse(self.metadata_path(bad_source).exists())
            self.assertEqual(target.read_bytes(), old)

        linked = self.root / "source-linked"
        linked.mkdir()
        self.init_repo(linked)
        (linked / "real.txt").write_bytes(synthetic_pdf("target"))
        os.symlink("real.txt", linked / "resume.pdf")
        self.git(linked, "add", "-A")
        self.commit(linked, "symlink pdf")
        proc = self.run_cli("install", linked, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertFalse(self.hook_path(linked).exists())
        self.assertFalse(self.metadata_path(linked).exists())
        self.assertEqual(target.read_bytes(), old)

        good = self.make_source("source-good", pdf_bytes=synthetic_pdf("valid"))
        for name in ("sub/resume.pdf", "../resume.pdf", "*.pdf", "resume.txt", ".pdf", "", "dir\\resume.pdf", "resume.PDF"):
            proc = self.run_cli("install", good, name, portfolio)
            self.assertNotEqual(proc.returncode, 0, "name %r" % name)
            self.assertFalse(self.hook_path(good).exists())
            self.assertFalse(self.metadata_path(good).exists())
        self.assertEqual(target.read_bytes(), old)

    def test_hook_fails_closed_on_deleted_malformed_or_symlink_pdf(self):
        source = self.make_source("source-delete", pdf_bytes=synthetic_pdf("good"))
        portfolio = self.make_portfolio("portfolio-delete", pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        head_before = self.git(source, "rev-parse", "HEAD").stdout.strip()
        self.git(source, "rm", "-q", "resume.pdf")
        self.commit(source, "delete pdf", check=False)
        self.assertNotEqual(self.git(source, "rev-parse", "HEAD").stdout.strip(), head_before)
        self.assert_pdf(target, synthetic_pdf("good"))
        proc = self.run_hook(source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertNotIn("%PDF-", proc.stderr)

        source2 = self.make_source("source-malformed", pdf_bytes=synthetic_pdf("good"))
        portfolio2 = self.make_portfolio("portfolio-malformed", pdf_bytes=synthetic_pdf("portfolio"))
        target2 = portfolio2 / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source2, "resume.pdf", portfolio2).returncode, 0)
        head_before = self.git(source2, "rev-parse", "HEAD").stdout.strip()
        (source2 / "resume.pdf").write_bytes(b"%PDF-1.4\nno terminal marker\n")
        self.git(source2, "add", "resume.pdf")
        self.commit(source2, "malformed pdf", check=False)
        self.assertNotEqual(self.git(source2, "rev-parse", "HEAD").stdout.strip(), head_before)
        self.assert_pdf(target2, synthetic_pdf("good"))
        proc = self.run_hook(source2)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertNotIn("%PDF-", proc.stderr)

        source3 = self.make_source("source-symlink", pdf_bytes=synthetic_pdf("good"))
        portfolio3 = self.make_portfolio("portfolio-symlink", pdf_bytes=synthetic_pdf("portfolio"))
        target3 = portfolio3 / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source3, "resume.pdf", portfolio3).returncode, 0)
        self.git(source3, "rm", "-q", "resume.pdf")
        (source3 / "real.pdf").write_bytes(synthetic_pdf("symlink-target"))
        os.symlink("real.pdf", source3 / "resume.pdf")
        self.git(source3, "add", "-A")
        self.commit(source3, "symlink pdf", check=False)
        self.assert_pdf(target3, synthetic_pdf("good"))
        proc = self.run_hook(source3)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertNotIn("%PDF-", proc.stderr)

    def test_unsafe_destinations_are_refused(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("new"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"

        link_repo = self.make_portfolio("portfolio-target-symlink", pdf_bytes=synthetic_pdf("portfolio"))
        link_target = link_repo / "public" / "resume.pdf"
        outside = self.root / "outside.txt"
        outside.write_bytes(synthetic_pdf("outside"))
        link_target.unlink()
        os.symlink(outside, link_target)
        proc = self.run_cli("install", source, "resume.pdf", link_repo)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertTrue(link_target.is_symlink())
        self.assertEqual(link_target.read_bytes(), synthetic_pdf("outside"))
        self.assertEqual(outside.read_bytes(), synthetic_pdf("outside"))
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())

        dir_repo = self.make_portfolio("portfolio-dir-symlink", pdf_bytes=synthetic_pdf("portfolio"))
        real_public = dir_repo / "public-real"
        (dir_repo / "public").rename(real_public)
        os.symlink("public-real", dir_repo / "public")
        proc = self.run_cli("install", source, "resume.pdf", dir_repo)
        self.assertNotEqual(proc.returncode, 0)
        self.assertTrue((dir_repo / "public").is_symlink())
        self.assertEqual((real_public / "resume.pdf").read_bytes(), synthetic_pdf("portfolio"))
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())

        missing_repo = self.make_portfolio("portfolio-missing", pdf_bytes=synthetic_pdf("portfolio"))
        (missing_repo / "public" / "resume.pdf").unlink()
        proc = self.run_cli("install", source, "resume.pdf", missing_repo)
        self.assertNotEqual(proc.returncode, 0)
        self.assertFalse((missing_repo / "public" / "resume.pdf").exists())
        self.assertFalse(self.hook_path(source).exists())

        untracked_repo = self.root / "portfolio-untracked"
        untracked_repo.mkdir()
        self.init_repo(untracked_repo)
        (untracked_repo / "public").mkdir()
        (untracked_repo / "public" / "resume.pdf").write_bytes(synthetic_pdf("untracked"))
        (untracked_repo / "notes.txt").write_text("portfolio notes\n", encoding="utf-8")
        self.git(untracked_repo, "add", "notes.txt")
        self.commit(untracked_repo, "initial untracked portfolio")
        proc = self.run_cli("install", source, "resume.pdf", untracked_repo)
        self.assertNotEqual(proc.returncode, 0)
        self.assertEqual((untracked_repo / "public" / "resume.pdf").read_bytes(), synthetic_pdf("untracked"))
        self.assertFalse(self.hook_path(source).exists())

        same = self.make_portfolio("portfolio-same", pdf_bytes=synthetic_pdf("portfolio"))
        self.assertNotEqual(self.run_cli("install", same, "resume.pdf", same).returncode, 0)
        self.assertFalse(self.hook_path(same).exists())
        self.assertFalse(self.metadata_path(same).exists())
        self.assert_pdf(target, synthetic_pdf("portfolio"))

    def test_manual_pdf_edit_conflicts_preserved_and_recovery(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        self.assert_pdf(target, synthetic_pdf("a"))

        manual = synthetic_pdf("manual-edit")
        target.write_bytes(manual)
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        head_before = self.git(source, "rev-parse", "HEAD").stdout.strip()
        self.commit(source, "new pdf with manual target", check=False)
        self.assertNotEqual(self.git(source, "rev-parse", "HEAD").stdout.strip(), head_before)
        self.assert_pdf(target, manual)
        proc = self.run_hook(source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("manual", proc.stderr.lower())
        self.assertNotIn("%PDF-", proc.stderr)
        proc = self.run_cli("sync", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("manual", proc.stderr.lower())
        self.assert_pdf(target, manual)

        target.write_bytes(synthetic_pdf("portfolio"))
        proc = self.run_cli("sync", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("b"))

    def test_install_refuses_manual_portfolio_pdf_without_active_hook(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        manual = synthetic_pdf("manual-before-install")
        target.write_bytes(manual)
        index_before = self.git(portfolio, "ls-files", "--stage").stdout
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("manual", proc.stderr.lower())
        self.assert_pdf(target, manual)
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())
        self.assertEqual(self.git(portfolio, "ls-files", "--stage").stdout, index_before)

    def test_staged_pdf_edit_conflicts_and_unrelated_staged_files_survive(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)

        staged_pdf = synthetic_pdf("staged-pdf")
        target.write_bytes(staged_pdf)
        (portfolio / "notes.txt").write_text("staged unrelated\n", encoding="utf-8")
        self.git(portfolio, "add", "public/resume.pdf", "notes.txt")
        cached_before = self.git(portfolio, "diff", "--cached").stdout
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.commit(source, "new pdf with staged target", check=False)
        self.assert_pdf(target, staged_pdf)
        self.assertEqual(self.git(portfolio, "diff", "--cached").stdout, cached_before)
        proc = self.run_cli("sync", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("staged", proc.stderr.lower())
        self.assert_pdf(target, staged_pdf)

        source2 = self.make_source("source-unrelated-staged", pdf_bytes=synthetic_pdf("a"))
        portfolio2 = self.make_portfolio("portfolio-unrelated-staged", pdf_bytes=synthetic_pdf("portfolio"))
        target2 = portfolio2 / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source2, "resume.pdf", portfolio2).returncode, 0)
        (portfolio2 / "notes.txt").write_text("staged unrelated\n", encoding="utf-8")
        self.git(portfolio2, "add", "notes.txt")
        cached_before = self.git(portfolio2, "diff", "--cached").stdout
        (source2 / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source2, "add", "resume.pdf")
        self.assertEqual(self.commit(source2, "new pdf with unrelated staged file").returncode, 0)
        self.assert_pdf(target2, synthetic_pdf("b"))
        self.assertEqual(self.git(portfolio2, "diff", "--cached").stdout, cached_before)
        self.assertEqual(self.git(portfolio2, "diff", "--cached", "--name-only").stdout.strip(), "notes.txt")
        self.assertEqual(self.git(portfolio2, "diff", "--cached", "--name-only", "--", "public/resume.pdf").stdout, "")

    def test_clean_committed_portfolio_version_is_replaced(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        committed = synthetic_pdf("portfolio-committed-new")
        target.write_bytes(committed)
        self.git(portfolio, "add", "public/resume.pdf")
        self.commit(portfolio, "commit new portfolio pdf")
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "new source pdf").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))

    def test_existing_hooks_symlink_hook_and_custom_hooks_path_untouched(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("new"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        hook = self.hook_path(source)
        hook.write_text("#!/bin/sh\necho foreign\n", encoding="utf-8")
        os.chmod(hook, 0o755)
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("hook", proc.stderr.lower())
        self.assertEqual(hook.read_text(encoding="utf-8"), "#!/bin/sh\necho foreign\n")
        self.assertFalse(self.metadata_path(source).exists())
        self.assert_pdf(target, synthetic_pdf("portfolio"))

        hook.unlink()
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        installed = hook.read_bytes()
        hook.write_bytes(installed + b"\n# modified\n")
        before = hook.read_bytes()
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("modified", proc.stderr.lower())
        self.assertEqual(hook.read_bytes(), before)
        proc = self.run_cli("uninstall", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("modified", proc.stderr.lower())
        self.assertEqual(hook.read_bytes(), before)
        self.assertTrue(self.metadata_path(source).exists())

        custom = self.make_source("source-custom-hooks", pdf_bytes=synthetic_pdf("new"))
        custom_portfolio = self.make_portfolio("portfolio-custom-hooks", pdf_bytes=synthetic_pdf("portfolio"))
        self.git(custom, "config", "core.hooksPath", "custom-hooks")
        proc = self.run_cli("install", custom, "resume.pdf", custom_portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("hook", proc.stderr.lower())
        self.assertFalse(self.hook_path(custom).exists())
        self.assertFalse((custom / "custom-hooks").exists())
        self.assertFalse(self.metadata_path(custom).exists())
        self.assert_pdf(custom_portfolio / "public" / "resume.pdf", synthetic_pdf("portfolio"))

        symlinked = self.make_source("source-symlink-hook", pdf_bytes=synthetic_pdf("new"))
        symlinked_portfolio = self.make_portfolio("portfolio-symlink-hook", pdf_bytes=synthetic_pdf("portfolio"))
        outside_hook = self.root / "outside-hook.sh"
        outside_hook.write_text("#!/bin/sh\nexit 0\n", encoding="utf-8")
        os.symlink(outside_hook, self.hook_path(symlinked))
        proc = self.run_cli("install", symlinked, "resume.pdf", symlinked_portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertTrue(self.hook_path(symlinked).is_symlink())
        self.assertEqual(outside_hook.read_text(encoding="utf-8"), "#!/bin/sh\nexit 0\n")
        self.assertFalse(self.metadata_path(symlinked).exists())

    def test_reinstall_and_uninstall_are_safe_and_remove_only_owned(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        tracked_before = self.git(source, "ls-files").stdout
        hook_before = self.hook_path(source).read_bytes()
        before_stat = os.stat(target)
        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        after_stat = os.stat(target)
        self.assertEqual((after_stat.st_mtime_ns, after_stat.st_ino), (before_stat.st_mtime_ns, before_stat.st_ino))
        self.assertEqual(self.hook_path(source).read_bytes(), hook_before)
        self.assertEqual(self.git(source, "ls-files").stdout, tracked_before)

        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "second pdf").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))

        proc = self.run_cli("uninstall", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())
        self.assert_pdf(target, synthetic_pdf("b"))
        self.assertEqual(self.git(source, "ls-files").stdout, tracked_before)
        proc = self.run_cli("uninstall", source)
        self.assertEqual(proc.returncode, 0, proc.stderr)

        (source / "resume.pdf").write_bytes(synthetic_pdf("c"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "after uninstall").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))
        self.assertFalse(self.hook_path(source).exists())
        self.assertFalse(self.metadata_path(source).exists())

        clean_source = self.make_source("source-no-install", pdf_bytes=synthetic_pdf("a"))
        proc = self.run_cli("uninstall", clean_source)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        foreign = self.make_source("source-foreign-hook", pdf_bytes=synthetic_pdf("a"))
        self.hook_path(foreign).write_text("#!/bin/sh\nexit 0\n", encoding="utf-8")
        proc = self.run_cli("uninstall", foreign)
        self.assertNotEqual(proc.returncode, 0)
        self.assertTrue(self.hook_path(foreign).exists())

    def test_hook_works_after_installer_checkout_is_removed(self):
        installer = self.root / "installer folder's copy"
        installer.mkdir()
        installer_script = installer / "resume_sync.py"
        installer_script.write_bytes(SCRIPT.read_bytes())
        source = self.make_source("source-installer", pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio("portfolio-installer", pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        proc = self.run_cli("install", source, "resume.pdf", portfolio, script=installer_script)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        installer_script.unlink()
        installer.rmdir()
        self.assertFalse(installer.exists())
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "after installer removed").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))

    def test_permissions_preserved_and_no_temp_files_left(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"), mode=0o640)
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        self.assertEqual(stat.S_IMODE(os.stat(target).st_mode), 0o640)
        self.assert_pdf(target, synthetic_pdf("a"))
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "second pdf").returncode, 0)
        self.assertEqual(stat.S_IMODE(os.stat(target).st_mode), 0o640)
        self.assert_pdf(target, synthetic_pdf("b"))
        self.assertEqual(sorted(p.name for p in (portfolio / "public").iterdir()), ["resume.pdf"])
        self.assert_no_temp_files(portfolio / "public")
        self.assert_no_temp_files(portfolio)
        self.assert_no_temp_files(source / ".git" / "hooks")

    def test_cli_usage_and_errors(self):
        self.assertEqual(self.run_cli().returncode, 2)
        self.assertEqual(self.run_cli("unknown").returncode, 2)
        self.assertEqual(self.run_cli("sync").returncode, 2)
        self.assertEqual(self.run_cli("install", "a", "b").returncode, 2)
        self.assertEqual(self.run_cli("uninstall").returncode, 2)
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        proc = self.run_cli("sync", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        proc = self.run_cli("sync", self.root / "missing-repo")
        self.assertNotEqual(proc.returncode, 0)
        proc = self.run_cli("install", self.root / "missing-repo", "resume.pdf", self.make_portfolio("portfolio-cli"))
        self.assertNotEqual(proc.returncode, 0)
        self.assertFalse((self.root / "missing-repo").exists())

    def test_moved_source_syncs_its_own_commit_and_rejects_unrelated_hook_call(self):
        original = self.root / "source-original"
        source = self.make_source(original, pdf_bytes=synthetic_pdf("a"))
        moved = self.root / "source-moved"
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)

        source.rename(moved)
        replacement = self.make_source(original, pdf_bytes=synthetic_pdf("replacement"))

        (moved / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(moved, "add", "resume.pdf")
        self.assertEqual(self.commit(moved, "moved source commit").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("b"))
        self.assertEqual((replacement / "resume.pdf").read_bytes(), synthetic_pdf("replacement"))

        proc = self.run_cli("sync", moved)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("b"))

        unrelated = self.make_source("unrelated-source", pdf_bytes=synthetic_pdf("unrelated"))
        proc = self.run_hook(moved, cwd=unrelated)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assert_pdf(target, synthetic_pdf("b"))

    def test_replaced_portfolio_destination_requires_reinstall_for_hook_and_sync(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio("portfolio-destination", pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        self.assert_pdf(target, synthetic_pdf("a"))

        portfolio.rename(self.root / "portfolio-destination-old")
        replacement = self.make_portfolio("portfolio-destination", pdf_bytes=synthetic_pdf("replacement-clean"))
        self.assert_pdf(target, synthetic_pdf("replacement-clean"))

        head_before = self.git(source, "rev-parse", "HEAD").stdout.strip()
        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.commit(source, "commit after destination replacement", check=False)
        self.assertNotEqual(self.git(source, "rev-parse", "HEAD").stdout.strip(), head_before)
        self.assert_pdf(target, synthetic_pdf("replacement-clean"))

        proc = self.run_cli("sync", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("reinstall", proc.stderr.lower())
        self.assert_pdf(target, synthetic_pdf("replacement-clean"))
        proc = self.run_hook(source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("reinstall", proc.stderr.lower())
        self.assert_pdf(target, synthetic_pdf("replacement-clean"))

        proc = self.run_cli("install", source, "resume.pdf", replacement)
        self.assertEqual(proc.returncode, 0, proc.stderr)
        self.assert_pdf(target, synthetic_pdf("b"))
        (source / "resume.pdf").write_bytes(synthetic_pdf("c"))
        self.git(source, "add", "resume.pdf")
        self.assertEqual(self.commit(source, "commit after reinstall").returncode, 0)
        self.assert_pdf(target, synthetic_pdf("c"))

    def test_explicit_install_does_not_share_last_digest_with_another_portfolio(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        first = self.make_portfolio("portfolio-first", pdf_bytes=synthetic_pdf("portfolio"))
        first_target = first / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", first).returncode, 0)
        first_target.write_bytes(synthetic_pdf("manual-first"))

        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.commit(source, "second source pdf while first conflicts", check=False)
        self.assert_pdf(first_target, synthetic_pdf("manual-first"))

        second = self.make_portfolio("portfolio-second", pdf_bytes=synthetic_pdf("portfolio"))
        second_target = second / "public" / "resume.pdf"
        second_target.write_bytes(synthetic_pdf("a"))
        second_index = self.git(second, "ls-files", "--stage").stdout
        proc = self.run_cli("install", source, "resume.pdf", second)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("manual", proc.stderr.lower())
        self.assert_pdf(second_target, synthetic_pdf("a"))
        self.assertEqual(self.git(second, "ls-files", "--stage").stdout, second_index)

    def test_symlinked_hooks_directory_is_refused_for_uninstall_reinstall_and_hook(self):
        source = self.make_source(pdf_bytes=synthetic_pdf("a"))
        portfolio = self.make_portfolio(pdf_bytes=synthetic_pdf("portfolio"))
        target = portfolio / "public" / "resume.pdf"
        self.assertEqual(self.run_cli("install", source, "resume.pdf", portfolio).returncode, 0)
        hooks = source / ".git" / "hooks"
        meta = self.metadata_path(source)
        hook_bytes = self.hook_path(source).read_bytes()
        meta_bytes = meta.read_bytes()
        backup = source / ".git" / "hooks-backup"
        hooks.rename(backup)
        os.symlink("hooks-backup", hooks)

        proc = self.run_cli("uninstall", source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertEqual((backup / "post-commit").read_bytes(), hook_bytes)
        self.assertEqual(meta.read_bytes(), meta_bytes)

        proc = self.run_cli("install", source, "resume.pdf", portfolio)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assertEqual((backup / "post-commit").read_bytes(), hook_bytes)
        self.assertEqual(meta.read_bytes(), meta_bytes)
        self.assert_pdf(target, synthetic_pdf("a"))

        (source / "resume.pdf").write_bytes(synthetic_pdf("b"))
        self.git(source, "add", "resume.pdf")
        self.commit(source, "commit with symlinked hooks directory", check=False)
        self.assert_pdf(target, synthetic_pdf("a"))
        proc = self.run_hook(source)
        self.assertNotEqual(proc.returncode, 0)
        self.assertIn("resume-sync:", proc.stderr)
        self.assert_pdf(target, synthetic_pdf("a"))
        self.assertEqual((backup / "post-commit").read_bytes(), hook_bytes)
        self.assertEqual(meta.read_bytes(), meta_bytes)


if __name__ == "__main__":
    unittest.main()
