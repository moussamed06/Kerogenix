#!/usr/bin/env python3
"""Fails while the PetroBowl page still has placeholder or unchecked questions.

PR 35 ships the page with 30 test questions. This check must pass before
the page is merged. Run it from the repo root:
    python3 tools/check-petrobowl.py
or point it at other data (used for testing the check itself):
    python3 tools/check-petrobowl.py path/to/data-folder

It exits 1 and lists every problem when
  - data/petrobowl.json has no questions,
  - any English question has a "placeholder" key whose value is anything
    other than the boolean false ("true", 1, null and so on all fail),
  - any English question's "verified" is not the boolean true
    (a missing key, false or the string "true" all fail),
  - any question id ends in -p and a number (the test ids, like geo-p01),
    in English or in a translation,
  - a translation (data/fr, de, es, ar) is missing, lacks a question that the
    English file has, holds a question that the English file does not, or
    carries a "placeholder" key that is not false.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGS = ("fr", "de", "es", "ar")
TEST_ID = re.compile(r"-p\d+$")


def load(base, path):
    with open(os.path.join(base, path), encoding="utf-8") as f:
        return json.load(f)


def listing(ids, limit=12):
    ids = [str(i) for i in ids]
    more = len(ids) - limit
    return ", ".join(ids[:limit]) + (" and %d more" % more if more > 0 else "")


def count(n, word):
    return "%d %s%s" % (n, word, "" if n == 1 else "s")


def main(argv):
    data = argv[1] if len(argv) > 1 else os.path.join(ROOT, "data")
    problems = []

    en = load(data, "petrobowl.json").get("questions", [])
    if not en:
        problems.append("data/petrobowl.json has no questions")
    en_ids = [q.get("id", "?") for q in en]
    en_set = set(en_ids)

    ph = [q.get("id", "?") for q in en if "placeholder" in q and q["placeholder"] is not False]
    if ph:
        problems.append("%s still marked as placeholder in data/petrobowl.json: %s"
                        % (count(len(ph), "question"), listing(ph)))

    unverified = [q.get("id", "?") for q in en if q.get("verified") is not True]
    if unverified:
        problems.append("%s in data/petrobowl.json not verified (\"verified\" must be true): %s"
                        % (count(len(unverified), "question"), listing(unverified)))

    test_ids = [i for i in en_ids if TEST_ID.search(str(i))]
    if test_ids:
        problems.append("%s in data/petrobowl.json still %s a test id ending in -p and a number: %s"
                        % (count(len(test_ids), "question"), "uses" if len(test_ids) == 1 else "use",
                           listing(test_ids)))

    for lang in LANGS:
        path = "%s/petrobowl.json" % lang
        shown = "data/" + path
        if not os.path.exists(os.path.join(data, path)):
            problems.append("%s is missing" % shown)
            continue
        qs = load(data, path).get("questions", [])
        ids = [q.get("id", "?") for q in qs]
        have = set(ids)
        missing = [i for i in en_ids if i not in have]
        extra = [i for i in ids if i not in en_set]
        if missing:
            problems.append("%s lacks %s that the English file has: %s"
                            % (shown, count(len(missing), "question"), listing(missing)))
        if extra:
            problems.append("%s has %s not in the English file: %s"
                            % (shown, count(len(extra), "question"), listing(extra)))
        tph = [q.get("id", "?") for q in qs if "placeholder" in q and q["placeholder"] is not False]
        if tph:
            problems.append("%s still marks %s as placeholder: %s"
                            % (shown, count(len(tph), "question"), listing(tph)))
        tid = [i for i in ids if TEST_ID.search(str(i)) and i not in en_set]
        if tid:
            problems.append("%s has test ids ending in -p and a number: %s" % (shown, listing(tid)))

    if problems:
        print("PetroBowl check failed:")
        for p in problems:
            print("  - " + p)
        print("Replace the test questions with the Academic Author's verified questions "
              "in all 5 languages before merging.")
        return 1
    print("ok: %s, all verified, in all 5 languages" % count(len(en), "PetroBowl question"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
