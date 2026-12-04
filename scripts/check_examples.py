#!/usr/bin/env python3
"""Check every Actus example in the documentation with the real compiler.

Usage:
    python3 scripts/check_examples.py [--actus PATH] [--docs DIR] [--landing FILE] [--jobs N] [FILE ...]

    --actus PATH   the compiler to use (default: `actus` on PATH)
    --docs DIR     the documentation folder (default: docs, next to this script's repository root)
    --landing FILE the data file of the landing page (default: src/data/landing-examples.json)
    --jobs N       how many examples to check at the same time (default: 4)
    FILE ...       check only these .mdx files instead of every file under docs/

The script reads every fenced code block whose language is `actus` in
docs/**/*.mdx. The info string after the language says how the example is
checked. It uses the same words as the Actus guide, and every example must
have exactly one of them:

    ```actus run                 a complete program. It is built and run. If the
                                 next two blocks are ```bash with `actus run` and
                                 ```text, everything that `actus run` prints
                                 (the program's standard output and standard
                                 error, the `process exited with status N` line
                                 or the compiler's error) must equal that text
                                 block exactly. Without them the program must
                                 build and run.
    ```actus compiles            must pass `actus check`.
    ```actus fails=E1234         `actus check` must fail with exactly that code.
                                 If the next two blocks are ```bash with
                                 `actus check` and ```text, the compiler's
                                 message must also equal that text block. The
                                 folder part of every path is ignored, so
                                 /home/you/hello/src/main.act and a temporary
                                 folder compare equal.
    ```actus test               a project with `meta test` verbs. `actus test`
                                 is run in it and must succeed. If a ```bash block
                                 with a line that starts with `actus test` and a
                                 ```text block follow (before the next actus
                                 block), that command is run instead, and its
                                 output must equal the text block. Times (`10 ms`, `finished in 71 ms`) are
                                 ignored, and the command may fail (a test that
                                 is meant to fail).
    ```actus fragment            a piece of a program. It is not checked.

A plain ```actus block, an unknown word or two words are errors of the
checker, so every example is classified on purpose. Other words in the info
string, such as title="src/main.act", are allowed and ignored.

Examples that need more than one file use two more words:

    file=PATH      where the example is written in the project (default
                   src/main.act). The path is relative to the project folder.
    project=NAME   joins the example to the project NAME of the same page. The
                   project holds every earlier block with that name; a later
                   block with the same file replaces the earlier one, so a page
                   can show a file changing. The block that carries run,
                   compiles or fails= is the one that is checked.
    part           a block that only adds its file to a project and is not
                   checked on its own. It is used with project=NAME.

For example, ```actus part project=geometry file=src/geometry/geometry.act
adds the facade of a module, and a later ```actus run project=geometry block
(src/main.act) builds and runs the whole project.

The error-code pages docs/errors/E####.mdx are the exception. They follow the
catalog grammar of the Actus repository (scripts/catalog_examples.py): the
fences of their `## Example` and `## Fix` sections are grouped into projects,
as the compiler's own catalog test does, and every group is checked as a whole.
A group with a `fails=E####` block must make `actus check` (or `build`, `test`,
`--strict`, as the marker says) report that code first, inside the group's
files; a group with a `compiles` block must pass. Each group counts as one
example in the summary.

The landing page keeps its programs in one data file, src/data/landing-examples.json:
a list of entries with `id`, `source`, `kind` (`run`, `compiles` or `fails=E####`)
and `expected`. Every entry is checked like the fence of the same kind and is
counted in the same summary. For `run`, `expected` is everything that
`actus run` prints; for `fails=E####`, it is the diagnostic, with the project
folder written as `<root>/`; for `compiles` it is empty. The file is read when
no FILE is given.

Each example gets a fresh temporary project: an Actus.toml like the one that
`actus new` writes, an Actus.lock made by `actus lock`, and the example as
src/main.act. Only the Python 3
standard library is used. The exit status is 0 when every example passes and
1 otherwise. One line is printed for every failing example.
"""

import argparse
import concurrent.futures
import json
import pathlib
import re
import shlex
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import catalog_examples  # noqa: E402

MANIFEST = """[package]
name = "example"
version = "0.1.0"
edition = "alpha"
entry = "main"

[build]
target = "host"
profile = "debug"
runtime = "std"
"""

KINDS = ("run", "compiles", "test", "fragment", "part")
FENCE_OPEN = re.compile(r"^(\s*)(`{3,})\s*(.*)$")
ERROR_CODE = re.compile(r"error\[(E\d+)\]")
TIMEOUT_SECONDS = 240


class Fence:
    """One fenced code block of an .mdx file."""

    def __init__(self, path, line, language, meta, body):
        self.path = path
        self.line = line
        self.language = language
        self.meta = meta
        self.body = body


def read_fences(path):
    """Return every fenced block of the file, in order."""
    fences = []
    current = None
    for number, text in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if current is None:
            match = FENCE_OPEN.match(text)
            if match:
                info = match.group(3).strip()
                language, _, meta = info.partition(" ")
                current = (number, len(match.group(2)), match.group(1), language, meta.strip(), [])
            continue
        start, width, indent, language, meta, body = current
        stripped = text.strip()
        if stripped and set(stripped) == {"`"} and len(stripped) >= width:
            fences.append(Fence(path, start, language, meta, "\n".join(body) + "\n"))
            current = None
        else:
            body.append(text[len(indent):] if text.startswith(indent) else text.lstrip())
    return fences


def classify(fence):
    """Return (kind, expected_code, problem) for an actus fence."""
    try:
        words = shlex.split(fence.meta)
    except ValueError as error:
        return None, None, f"cannot read the info string: {error}"
    classes = [w for w in words if w in KINDS or w.startswith("fails=")]
    if len(classes) != 1:
        return None, None, "info string needs exactly one of: run, compiles, fails=E####, test, fragment, part"
    word = classes[0]
    if word.startswith("fails="):
        code = word[len("fails="):]
        if not re.fullmatch(r"E\d{4}", code):
            return None, None, f"bad diagnostic code `{code}` in fails="
        return "fails", code, None
    return word, None, None


def option(fence, name, default=None):
    """Return the value of `name=value` in the info string, or the default."""
    for word in shlex.split(fence.meta):
        if word.startswith(name + "="):
            return word[len(name) + 1:]
    return default


def project_files(fences, index):
    """Return {path: text} for the project that the fence at `index` belongs to."""
    fence = fences[index]
    name = option(fence, "project")
    files = {}
    if name:
        for earlier in fences[:index]:
            if earlier.language == "actus" and option(earlier, "project") == name:
                files[option(earlier, "file", "src/main.act")] = earlier.body
    files[option(fence, "file", "src/main.act")] = fence.body
    return files


def expected_output(fences, index):
    """Return the text block that follows an `actus run` fence, if any."""
    following = fences[index + 1:index + 3]
    if len(following) == 2 and following[0].language == "bash" \
            and following[0].body.strip() == "actus run" and following[1].language == "text":
        return following[1].body
    return None


def expected_test_command(fences, index):
    """Return (arguments, text) of the `actus test ...` command that follows a test fence.

    A text block with the project layout may come between the fence and the
    command, so the search goes on until the next actus block."""
    for position in range(index + 1, len(fences) - 1):
        candidate = fences[position]
        if candidate.language == "actus":
            break
        if candidate.language == "bash" and fences[position + 1].language == "text":
            words = shlex.split(candidate.body.strip())
            if words[:2] == ["actus", "test"]:
                return words[2:], fences[position + 1].body
    return None, None


def normalize_times(text):
    """Replace the run times of `actus test` output, which differ on every run."""
    text = re.sub(r"\(\d+ ms", "(N ms", text)
    return re.sub(r"finished in [\d.]+ (?:ms|s)", "finished in T", text)


def expected_check_output(fences, index):
    """Return the text block that follows an `actus fails=` fence, if any."""
    following = fences[index + 1:index + 3]
    if len(following) == 2 and following[0].language == "bash" \
            and following[0].body.strip() == "actus check" and following[1].language == "text":
        return following[1].body
    return None


ROOT_PATH = re.compile(r"/(?:[\w.\-]+/)+?(?=(?:src|tests)/|Actus\.(?:toml|lock))")


def normalize_diagnostics(text):
    """Make the project folder the same in expected and real messages."""
    lines = [line for line in text.replace("\r\n", "\n").split("\n")
             if not line.startswith("For more information about an error")]
    return normalize(ROOT_PATH.sub("<root>/", "\n".join(lines)))


def normalize(text):
    """Drop trailing spaces and blank lines so that only the content is compared."""
    return "\n".join(line.rstrip() for line in text.replace("\r\n", "\n").rstrip().split("\n"))


def run_command(command, cwd):
    """Run the compiler with no input and return (status, merged output)."""
    try:
        done = subprocess.run(command, cwd=cwd, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, text=True, timeout=TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        return None, f"timed out after {TIMEOUT_SECONDS} seconds"
    except OSError as error:
        return None, f"cannot start the compiler: {error}"
    return done.returncode, done.stdout


def check_one(actus, files, kind, code, expected, test_args=None):
    """Check one example and return a problem text, or None when it passes."""
    with tempfile.TemporaryDirectory(prefix="actus-example-") as folder:
        root = pathlib.Path(folder)
        (root / "Actus.toml").write_text(MANIFEST, encoding="utf-8")
        for relative, text in files.items():
            target = root / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(text, encoding="utf-8")
        status, output = run_command([actus, "lock"], root)
        if status != 0:
            return f"`actus lock` failed: {first_lines(output)}"
        if kind == "compiles":
            status, output = run_command([actus, "check"], root)
            if status != 0:
                return f"expected `actus check` to pass, got: {first_lines(output)}"
        elif kind == "fails":
            status, output = run_command([actus, "check"], root)
            codes = sorted(set(ERROR_CODE.findall(output or "")))
            if status in (None, 0) or codes != [code]:
                return f"expected failure {code}, got: {', '.join(codes) or first_lines(output)}"
            if expected is not None and normalize_diagnostics(output) != normalize_diagnostics(expected):
                return (f"message differs\n--- expected\n{normalize_diagnostics(expected)}"
                        f"\n--- got\n{normalize_diagnostics(output)}")
        elif kind == "test":
            status, output = run_command([actus, "test"] + (test_args or []), root)
            if status is None or (expected is None and status != 0):
                return f"expected `actus test` to pass, got: {first_lines(output)}"
            if expected is not None and normalize_times(normalize_diagnostics(output)) \
                    != normalize_times(normalize_diagnostics(expected)):
                return (f"output differs\n--- expected\n{normalize_times(normalize_diagnostics(expected))}"
                        f"\n--- got\n{normalize_times(normalize_diagnostics(output))}")
        elif kind == "run":
            status, output = run_command([actus, "run"], root)
            if status is None or (expected is None and "process exited with status" not in output):
                return f"expected the program to build and run, got: {first_lines(output)}"
            if expected is not None and normalize(output) != normalize(expected):
                return f"output differs\n--- expected\n{normalize(expected)}\n--- got\n{normalize(output)}"
    return None


def first_lines(text, count=6):
    """Return the first lines of a compiler message, for one report line."""
    lines = [line for line in (text or "").splitlines() if line.strip()]
    return " | ".join(lines[:count]) or "no output"


def collect(files):
    """Return (jobs, failures, fragments, catalog groups) for the given files."""
    jobs, failures, fragments, catalog = [], [], [], []
    for path in files:
        if catalog_examples.is_catalog_page(path):
            page_groups, problem = catalog_examples.read_page(path)
            if problem:
                failures.append(((str(path), 1), "classify", problem))
            catalog.extend(page_groups)
            continue
        fences = read_fences(path)
        for index, fence in enumerate(fences):
            if fence.language != "actus":
                continue
            kind, code, problem = classify(fence)
            where = (str(path), fence.line)
            if problem:
                failures.append((where, "classify", problem))
            elif kind == "fragment":
                fragments.append(where)
            elif kind == "part":
                if not option(fence, "project"):
                    failures.append((where, "classify", "`part` needs project=NAME"))
            else:
                expected = None
                if kind == "run":
                    expected = expected_output(fences, index)
                elif kind == "fails":
                    expected = expected_check_output(fences, index)
                test_args = None
                if kind == "test":
                    test_args, expected = expected_test_command(fences, index)
                jobs.append((where, project_files(fences, index), kind, code, expected, test_args))
    return jobs, failures, fragments, catalog


def collect_landing(path):
    """Return (jobs, failures) for the entries of the landing data file."""
    jobs, failures = [], []
    if not path.exists():
        return jobs, [((str(path), 1), "classify", "the landing data file does not exist")]
    for number, entry in enumerate(json.loads(path.read_text(encoding="utf-8")), 1):
        where = (str(path), number)
        kind, code = entry.get("kind", ""), None
        if kind.startswith("fails="):
            kind, code = "fails", kind[len("fails="):]
        if kind not in ("run", "compiles", "fails") or (kind == "fails" and not re.fullmatch(r"E\d{4}", code)):
            failures.append((where, "classify", f"entry `{entry.get('id')}` has a bad kind"))
        elif not entry.get("source") or (kind != "compiles" and not entry.get("expected")):
            failures.append((where, "classify", f"entry `{entry.get('id')}` needs source and expected"))
        else:
            expected = entry["expected"] if kind != "compiles" else None
            jobs.append((where, {"src/main.act": entry["source"] + "\n"}, kind, code, expected, None))
    return jobs, failures


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="Check the Actus examples in the documentation.")
    parser.add_argument("--actus", default="actus", help="compiler to use (default: actus on PATH)")
    parser.add_argument("--docs", default=str(root / "docs"), help="documentation folder")
    parser.add_argument("--landing", default=str(root / "src" / "data" / "landing-examples.json"),
                        help="data file with the landing page programs")
    parser.add_argument("--jobs", type=int, default=4, help="examples checked at the same time")
    parser.add_argument("files", nargs="*", help="check only these .mdx files")
    options = parser.parse_args()

    files = [pathlib.Path(f) for f in options.files] or sorted(pathlib.Path(options.docs).rglob("*.mdx"))
    jobs, failures, fragments, catalog = collect(files)
    if not options.files:
        landing_jobs, landing_failures = collect_landing(pathlib.Path(options.landing))
        jobs += landing_jobs
        failures += landing_failures

    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, options.jobs)) as pool:
        futures = [(job, pool.submit(check_one, options.actus, job[1], job[2], job[3], job[4], job[5])) for job in jobs]
        for job, future in futures:
            problem = future.result()
            if problem:
                failures.append((job[0], job[2], problem))
        for group, future in [(g, pool.submit(catalog_examples.check_group, options.actus, g)) for g in catalog]:
            problem = future.result()
            if problem:
                failures.append(((str(group.page), group.line), group.kind, problem))

    for where, kind, problem in sorted(failures):
        print(f"{where[0]}:{where[1]}: {kind}: {problem}")
    passed = len(jobs) + len(catalog) - len([f for f in failures if f[1] != "classify"])
    print(f"{passed} passed, {len(failures)} failed, {len(fragments)} fragments (not checked), "
          f"{len(files)} files")
    for where in sorted(fragments):
        print(f"fragment: {where[0]}:{where[1]}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
