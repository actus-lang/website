"""The error-code pages (docs/errors/E####.mdx) and their catalog grammar.

These pages are generated from the diagnostic catalog of the Actus repository
(docs/language/diagnostics/E####.md), which has its own fence grammar. This
module mirrors the compiler's own test of the catalog
(tests/diagnostic_catalog/{entry,project,repeat,suite}.rs) so that the website
checks every page exactly as the compiler checks its entry.

A page has `## Example` and `## Fix` sections. The blocks of a section are
split into groups: a block whose file is already in the current group starts
the next group, so several examples of one section are separate projects.

    Example group with a `fails=E####` block   `actus <command>` must report
        the page's code as its first error line, inside one of the group's files.
    Fix group with a `compiles` block          `actus <command>` must succeed.

Only the Python 3 standard library is used.
"""

import os
import pathlib
import re
import subprocess
import tempfile

PAGE_NAME = re.compile(r"E\d{4}\.mdx")
DEFAULT_SOURCE = "src/main.act"
TIMEOUT_SECONDS = 240
# Errors of the toolchain or the environment name no file (ADR-0123).
ENVIRONMENT_CODES = ("E1803", "E1806", "E1880", "E1881")


def is_catalog_page(path):
    """Whether `path` is an error-code page, docs/errors/E####.mdx."""
    return path.parent.name == "errors" and PAGE_NAME.fullmatch(path.name) is not None


def is_code(text):
    return re.fullmatch(r"E\d{4}", text) is not None


class Block:
    """One fenced `actus` or `toml` block of a page (entry.rs, Block)."""

    def __init__(self, section, line):
        self.section = section
        self.line = line
        self.fails = None
        self.build = False
        self.test = False
        self.strict = False
        self.compiles = False
        self.llvm = False
        self.file = None
        self.body = ""

    def target(self):
        return self.file or DEFAULT_SOURCE

    def is_test_file(self):
        return "tests" in self.target().split("/")


def command_for(group):
    """The `actus` command that verifies a group (Block::command_for)."""
    failing = next((block for block in group if block.fails is not None), None)
    if failing is not None:
        return "test" if failing.test else "build" if failing.build else "check"
    return "test" if any(block.is_test_file() for block in group) else "check"


def needs_llvm(group):
    return any(block.llvm for block in group)


def strict_for(group):
    """Whether the group runs with `--strict` (Block::strict_for)."""
    failing = next((block for block in group if block.fails is not None), None)
    if failing is not None:
        return failing.strict
    return any(block.compiles and block.strict for block in group)


def parse_fails(word, line):
    """Read `fails=E####[,build|,test][,strict][,llvm]`; return (code, command, strict, llvm)."""
    parts = word[len("fails="):].split(",")
    code, flags = parts[0], parts[1:]
    llvm = bool(flags) and flags[-1] == "llvm"
    if llvm:
        flags = flags[:-1]
    if flags == []:
        command, strict = "", False
    elif flags == ["strict"]:
        command, strict = "", True
    elif len(flags) == 1 and flags[0] in ("build", "test"):
        command, strict = flags[0], False
    elif len(flags) == 2 and flags[0] in ("build", "test") and flags[1] == "strict":
        command, strict = flags[0], True
    else:
        raise ValueError(f"line {line}: bad marker `{word}`")
    if not is_code(code):
        raise ValueError(f"line {line}: bad marker `{word}`")
    return code, command, strict, llvm


def parse_info(info, section, line):
    """Read the info string of an opening fence; None for other languages."""
    words = info.split()
    language = words[0] if words else ""
    if language not in ("actus", "toml"):
        return None
    block = Block(section, line)
    word_strict = word_llvm = False
    for word in words[1:]:
        if word.startswith("fails="):
            code, command, strict, llvm = parse_fails(word, line)
            block.fails, block.strict, block.llvm = code, strict, llvm
            block.build, block.test = command == "build", command == "test"
        elif word == "compiles":
            block.compiles = True
        elif word == "strict":
            word_strict = True
        elif word == "llvm":
            word_llvm = True
        elif word.startswith("file="):
            path = word[len("file="):]
            if not path or path.startswith("/") or "\\" in path or ".." in path:
                raise ValueError(f"line {line}: `{word}` must be a relative path with `/`")
            block.file = path
        else:
            raise ValueError(f"line {line}: unknown marker `{word}`")
    if word_llvm:
        if not block.compiles or block.fails is not None:
            raise ValueError(f"line {line}: the word `llvm` belongs to `compiles`; "
                             "a failing block is marked `fails=E####,llvm`")
        block.llvm = True
    if word_strict:
        if not block.compiles or block.fails is not None:
            raise ValueError(f"line {line}: the word `strict` belongs to `compiles`; "
                             "a failing block is marked `fails=E####,strict`")
        block.strict = True
    if language == "toml" and block.file is None:
        raise ValueError(f"line {line}: a toml block needs `file=`")
    if language == "actus" and block.fails is None and not block.compiles and block.file is None:
        raise ValueError(f"line {line}: an actus block needs `fails=` or `compiles`")
    return block


def body_lines(text):
    """Yield (line number, text) below the YAML front matter and above the footer rule.

    A page starts with `---` ... `---` instead of the `# E####:` title; the
    footer after the last block is also introduced by a `---` rule outside
    any fence. Neither is part of the catalog entry."""
    lines = text.splitlines()
    start = 0
    if lines and lines[0].strip() == "---":
        start = next((i + 1 for i in range(1, len(lines)) if lines[i].strip() == "---"), len(lines))
    fenced = False
    for index in range(start, len(lines)):
        line = lines[index]
        if line.startswith("```"):
            fenced = line.rstrip() != "```" or not fenced
        elif not fenced and line.strip() == "---":
            return
        yield index + 1, line


def scan_body(text):
    """Read the headings and fenced blocks of a page (entry.rs, scan_body)."""
    headings, blocks = [], []
    # `False` is a fence of another language, a Block a checked block.
    opened = None
    for number, line in body_lines(text):
        if opened is not None:
            if line.rstrip() == "```":
                if opened is not False:
                    blocks.append(opened)
                opened = None
            elif opened is not False:
                opened.body += line + "\n"
        elif line.startswith("```"):
            section = headings[-1] if headings else ""
            block = parse_info(line[3:], section, number)
            opened = False if block is None else block
        elif line.startswith("## "):
            headings.append(line[3:].strip())
    if opened is not None:
        raise ValueError("a code fence is never closed")
    return headings, blocks


def check_sections(code, headings, blocks):
    """The shape of the sections (entry.rs, check_sections)."""
    if headings == ["Example", "Fix"]:
        example_form = True
    elif headings == ["Cause", "Fix"]:
        example_form = False
    else:
        raise ValueError(f"sections must be Example and Fix, or Cause and Fix: {headings}")
    for block in blocks:
        if block.fails is not None and (block.fails != code or block.section != "Example"):
            raise ValueError(f"line {block.line}: `fails={block.fails}` must be in Example "
                             f"and name `{code}`")
        if not example_form:
            raise ValueError(f"line {block.line}: a Cause entry has no checked blocks")
    if example_form:
        if not any(b.section == "Example" and b.fails is not None for b in blocks):
            raise ValueError("Example needs a block marked `fails=`")
        if not any(b.section == "Fix" and b.compiles for b in blocks):
            raise ValueError("Fix needs a block marked `compiles`")


REPEAT = "catalog: repeat "
END = "catalog: end"


def comment(line):
    """The text of a comment line (`# ...`), or None."""
    stripped = line.lstrip()
    return stripped[1:] if stripped.startswith("#") else None


def expand(body):
    """Write the `catalog: repeat N` regions of a body out (repeat.rs, expand)."""
    output = []
    region = None  # (count, lines) of the open region
    for line in body.splitlines():
        marker = comment(line)
        if marker is not None and REPEAT in marker:
            if region is not None:
                raise ValueError("`catalog: repeat` inside a region; regions do not nest")
            count = marker.split(REPEAT, 1)[1].strip()
            if not count.isascii() or not count.isdigit() or int(count) == 0:
                raise ValueError(f"`catalog: repeat {count}` needs a number greater than zero")
            region = (int(count), [])
        elif marker is not None and END in marker:
            if region is None:
                raise ValueError("`catalog: end` without `catalog: repeat`")
            count, lines = region
            region = None
            width = len(str(count))
            for index in range(1, count + 1):
                number = f"{index:0{width}d}"
                output.extend(inner.replace("{n}", number) for inner in lines)
            output.append(line)
        elif region is not None:
            region[1].append(line)
        else:
            output.append(line)
    if region is not None:
        raise ValueError("`catalog: repeat` is never closed by `catalog: end`")
    return "".join(line + "\n" for line in output)


def groups(blocks):
    """Split the blocks of one section into projects (project.rs, groups)."""
    result = []
    for block in blocks:
        starts = (not result or result[-1][0].section != block.section
                  or any(member.target() == block.target() for member in result[-1]))
        if starts:
            result.append([])
        result[-1].append(block)
    return result


class Group:
    """One project of a page: what is checked, and where it is reported."""

    def __init__(self, page, code, section, blocks):
        self.page = page
        self.code = code
        self.section = section
        self.blocks = blocks
        marked = [b for b in blocks if (b.fails is not None if section == "Example" else b.compiles)]
        self.line = marked[0].line

    @property
    def kind(self):
        return "fails" if self.section == "Example" else "compiles"


def read_page(path):
    """Return (groups, problem) for an error-code page."""
    code = path.stem
    try:
        headings, blocks = scan_body(path.read_text(encoding="utf-8"))
        for block in blocks:
            try:
                expand(block.body)
            except ValueError as problem:
                raise ValueError(f"line {block.line}: {problem}") from None
        check_sections(code, headings, blocks)
    except ValueError as problem:
        return [], str(problem)
    found = []
    for section, wanted in (("Example", lambda b: b.fails is not None),
                            ("Fix", lambda b: b.compiles)):
        for blocks_of_group in groups([b for b in blocks if b.section == section]):
            if any(wanted(block) for block in blocks_of_group):
                found.append(Group(path, code, section, blocks_of_group))
    return found, None


def run_actus(actus, arguments, cwd):
    """Run the compiler; return (success, output) with stderr first, as project.rs does."""
    try:
        done = subprocess.run([actus] + arguments, cwd=cwd, stdin=subprocess.DEVNULL,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
                              timeout=TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        return False, f"timed out after {TIMEOUT_SECONDS} seconds"
    except OSError as error:
        return False, f"cannot start the compiler: {error}"
    return done.returncode == 0, done.stderr + done.stdout


def first_error(output):
    """Return (code, location) of the first `error[E####]` line, or None (project.rs)."""
    for line in output.splitlines():
        if line.startswith("error["):
            location, rest = None, line[len("error["):]
        elif ": error[" in line:
            location, rest = line.split(": error[", 1)
            location = location.replace("\\", "/")
        else:
            continue
        code = rest.split("]", 1)[0]
        if is_code(code):
            return code, location
    return None


def inside_example(location, files):
    """Whether the reported location is one of the files or a directory holding one."""
    location = location.removeprefix("error: ").removeprefix("./")
    return any(location.endswith(name) or name.startswith(location.rstrip("/") + "/")
               for name in files)


def is_expected(error, code, files):
    """Whether the first error is the page's code, inside the example (project.rs)."""
    found, location = error
    if found != code:
        return False
    if location is None:
        return code in ENVIRONMENT_CODES
    return inside_example(location, files)


def build_project(actus, group, base):
    """`actus new example --no-git`, then the blocks over the template; return (root, problem)."""
    created, output = run_actus(actus, ["new", "example", "--no-git"], base)
    if not created:
        return None, f"`actus new` failed: {first_lines(output)}"
    root = pathlib.Path(base) / "example"
    for block in group.blocks:
        target = root / block.target()
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(expand(block.body), encoding="utf-8")
    if not any(block.target() == "Actus.lock" for block in group.blocks):
        # A manifest the blocks broke is the failure the example is about.
        run_actus(actus, ["lock"], root)
    return root, None


def first_lines(text, count=6):
    lines = [line for line in (text or "").splitlines() if line.strip()]
    return " | ".join(lines[:count]) or "no output"


def check_group(actus, group):
    """Check one group and return a problem text, or None when it passes."""
    blocks = group.blocks
    command = command_for(blocks)
    strict = strict_for(blocks)
    shown = f"actus {command}" + (" --strict" if strict else "")
    with tempfile.TemporaryDirectory(prefix="actus-catalog-") as base:
        root, problem = build_project(actus, group, base)
        if problem:
            return problem
        success, output = run_actus(actus, [command] + (["--strict"] if strict else []), root)
    if group.kind == "compiles":
        if not success:
            return f"expected `{shown}` to pass, got: {first_lines(output)}"
        return None
    files = [block.target() for block in blocks]
    error = first_error(output)
    if error is None:
        return f"expected `{shown}` to report {group.code}, got no error: {first_lines(output)}"
    if not is_expected(error, group.code, files):
        got = f"{error[0]} at `{error[1] or 'no file'}`"
        return (f"expected `{shown}` to report {group.code} in one of {files}, "
                f"got {got}: {first_lines(output)}")
    return None
