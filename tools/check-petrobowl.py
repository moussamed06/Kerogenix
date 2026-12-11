#!/usr/bin/env python3
"""Fails while the PetroBowl page still has placeholder questions.

PR 35 ships the page with 30 test questions marked "placeholder": true.
This check must pass before the page is merged: run it from the repo root,
    python3 tools/check-petrobowl.py
It exits 1 and prints what is left when
  - any English question in data/petrobowl.json has "placeholder": true, or
  - a translation (data/fr, de, es, ar) still holds a question whose id is
    not in the English file (for example a leftover placeholder translation).
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ("fr", "de", "es", "ar")


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as f:
        return json.load(f)


def main():
    en = load("data/petrobowl.json").get("questions", [])
    ids = {q.get("id") for q in en}
    problems = []

    left = [q.get("id", "?") for q in en if q.get("placeholder") is True]
    if left:
        problems.append(
            "%d placeholder question%s left in data/petrobowl.json: %s"
            % (len(left), "" if len(left) == 1 else "s", ", ".join(left))
        )

    for lang in LANGS:
        path = "data/%s/petrobowl.json" % lang
        if not os.path.exists(os.path.join(ROOT, path)):
            continue
        extra = [q.get("id", "?") for q in load(path).get("questions", []) if q.get("id") not in ids]
        if extra:
            problems.append(
                "%d question%s in %s not in the English file: %s"
                % (len(extra), "" if len(extra) == 1 else "s", path, ", ".join(extra))
            )

    if problems:
        print("PetroBowl check failed:")
        for p in problems:
            print("  - " + p)
        print("Replace the placeholders with the Academic Author's questions before merging.")
        return 1
    print("ok: %d PetroBowl questions, no placeholders left" % len(en))
    return 0


if __name__ == "__main__":
    sys.exit(main())
