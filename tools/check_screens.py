#!/usr/bin/env python3
"""Checks the screens before a PR is merged.

Run from the repo root:  python3 tools/check_screens.py

1. Every screen's JavaScript parses (node --check).
2. Every link to another screen (href="X.dc.html") points to a screen that exists.
3. Every photos/... reference points to a file that exists.
4. The committed index.html is exactly what build_single.py produces from the
   screens. If someone changes a screen and forgets to rebuild, this fails.

Exit code 0 = all good, 1 = something to fix.
"""
import filecmp
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "canvas-source", "project")
BUILDER = os.path.join(ROOT, "tools", "build_single.py")
COMMITTED = os.path.join(ROOT, "index.html")

problems = []


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


screens = sorted(f for f in os.listdir(SRC) if f.endswith(".dc.html"))
print(f"Checking {len(screens)} screens in {os.path.relpath(SRC, ROOT)}")

# 1. Script syntax
for name in screens:
    html = read(os.path.join(SRC, name))
    m = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', html, re.S)
    if not m:
        problems.append(f"{name}: no text/x-dc script block")
        continue
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tmp:
        tmp.write("class DCLogic {}\n" + m.group(1))
        tmp_path = tmp.name
    try:
        result = subprocess.run(["node", "--check", tmp_path], capture_output=True, text=True)
        if result.returncode != 0:
            problems.append(f"{name}: script does not parse\n{result.stderr.strip()}")
    finally:
        os.unlink(tmp_path)

# 2. Screen links
for name in screens:
    html = read(os.path.join(SRC, name))
    for target in set(re.findall(r'href="([^"#?]+\.dc\.html)"', html)):
        if target not in screens:
            problems.append(f"{name}: links to missing screen {target}")

# 3. Photo references
for name in screens:
    html = read(os.path.join(SRC, name))
    for photo in set(re.findall(r"photos/[A-Za-z0-9._-]+", html)):
        if not os.path.isfile(os.path.join(SRC, photo)):
            problems.append(f"{name}: missing photo {photo}")

# 4. Committed index.html matches a fresh build
with tempfile.TemporaryDirectory() as tmpdir:
    built = os.path.join(tmpdir, "index.html")
    result = subprocess.run([sys.executable, BUILDER, SRC, built], capture_output=True, text=True)
    if result.returncode != 0:
        problems.append(f"build_single.py failed:\n{result.stderr.strip()}")
    elif not os.path.isfile(COMMITTED):
        problems.append("index.html is not committed")
    elif not filecmp.cmp(built, COMMITTED, shallow=False):
        problems.append("index.html is out of date: rebuild with tools/build_single.py and commit it")

if problems:
    print("\nProblems found:")
    for p in problems:
        print(" -", p)
    sys.exit(1)

print("All checks passed.")
