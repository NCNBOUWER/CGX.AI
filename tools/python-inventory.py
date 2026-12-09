"""Inspect the imports or pinned package names in one explicitly selected text file."""
import argparse
import ast
import json
import os
import re
import stat
import sys

LIMIT = 256 * 1024
NAME = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*){0,24}$")
PIN = re.compile(r"^([A-Za-z0-9][A-Za-z0-9_.-]{0,119})==([A-Za-z0-9][A-Za-z0-9_.+!-]{0,119})$")
BINDINGS = {
    "sqlite3": ("sqlite-receipts", "reuse-bounded"),
    "math": ("host-arithmetic", "host-standard-library"),
    "decimal": ("host-arithmetic", "host-standard-library"),
    "fractions": ("host-arithmetic", "host-standard-library"),
    "hashlib": ("binary-door-digest", "compare-existing"),
    "pathlib": ("host-files", "host-adapter-not-native"),
    "os": ("host-files", "host-adapter-not-native"),
    "json": ("typed-conversion", "compare-existing"),
}


def read_selected(path):
    before = os.lstat(path)
    if not stat.S_ISREG(before.st_mode) or before.st_size > LIMIT:
        raise ValueError("Select a regular file no larger than 256 KiB")
    fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_BINARY", 0))
    with os.fdopen(fd, "rb") as stream:
        after = os.fstat(stream.fileno())
        if not stat.S_ISREG(after.st_mode) or not os.path.samestat(before, after):
            raise ValueError("Selected file changed")
        data = stream.read(LIMIT + 1)
    if len(data) > LIMIT:
        raise ValueError("Selected file changed size")
    return data.decode("utf-8-sig")


def analyse(mode, text):
    held = 0
    items = set()
    if mode == "py":
        tree = ast.parse(text)
        walk = ast.walk(tree)
        for node in walk:
            if isinstance(node, ast.Import):
                items.update((alias.name, False, None) for alias in node.names)
            elif isinstance(node, ast.ImportFrom):
                items.add((node.module or "", bool(node.level), None))
            elif isinstance(node, ast.Call):
                name = getattr(node.func, "id", None) or getattr(node.func, "attr", None)
                if name in {"__import__", "import_module"}:
                    held += 1
    else:
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            m = PIN.fullmatch(line)
            if m:
                items.add((re.sub(r"[-_.]+", "-", m[1]).lower(), False, m[2]))
            else:
                held += 1
    if len(items) > 512:
        raise ValueError("Too many dependencies; select a smaller source")
    dependencies = []
    for name, relative, version in sorted(items, key=lambda x: (x[0], x[1], x[2] or "")):
        if mode == "py" and name and not NAME.fullmatch(name):
            held += 1
            continue
        root = name.split(".")[0]
        if relative:
            cap, state = None, "local-reference-unresolved"
        elif mode == "freeze":
            cap, state = None, "dependency-declaration-only"
        elif root in BINDINGS:
            cap, state = BINDINGS[root]
        elif root in sys.stdlib_module_names:
            cap, state = None, "host-standard-library"
        else:
            cap, state = None, "dependency-unresolved"
        dependencies.append({"name": name, "relative": relative, "version": version, "capability": cap, "state": state})
    return {"schema": "cgx.python.dependency-inventory/1", "mode": mode, "dependencies": dependencies, "held": held,
            "coverage": "static-only", "sourceExecuted": False, "installed": False, "authority": "none"}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("mode", choices=("py", "freeze"))
    cli.add_argument("source")
    args = cli.parse_args()
    try:
        print(json.dumps(analyse(args.mode, read_selected(args.source)), ensure_ascii=True, sort_keys=True, indent=2))
    except (OSError, ValueError, SyntaxError, UnicodeError, MemoryError, RecursionError):
        cli.exit(1, "CGX: could not read a bounded UTF-8 source or parse its declared format\n")


if __name__ == "__main__":
    main()
