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
  - any question's text (question, answer, explanation and so on) still
    contains the word "placeholder", in English or in a translation,
  - a data file is missing or is not valid JSON (a clear message, no crash),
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


class DataError(Exception):
    pass


def load(base, path):
    full = os.path.join(base, path)
    if not os.path.exists(full):
        raise DataError("data/%s is missing" % path)
    try:
        with open(full, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, ValueError) as e:
        raise DataError("data/%s could not be read as JSON: %s" % (path, e))
    if not isinstance(data, dict) or not isinstance(data.get("questions", []), list):
        raise DataError("data/%s has no \"questions\" list" % path)
    return data


def strings(value):
    """Every string inside a question, however deep, except its id."""
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for v in value:
            for s in strings(v):
                yield s
    elif isinstance(value, dict):
        for k, v in value.items():
            if k != "id":
                for s in strings(v):
                    yield s


def says_placeholder(q):
    return any("placeholder" in s.lower() for s in strings(q))


def listing(ids, limit=12):
    ids = [str(i) for i in ids]
    more = len(ids) - limit
    return ", ".join(ids[:limit]) + (" and %d more" % more if more > 0 else "")


def count(n, word):
    return "%d %s%s" % (n, word, "" if n == 1 else "s")


def main(argv):
    data = argv[1] if len(argv) > 1 else os.path.join(ROOT, "data")
    try:
        return check(data)
    except DataError as e:
        print("PetroBowl check failed:")
        print("  - %s" % e)
        return 1


def check(data):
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

    word = [q.get("id", "?") for q in en if says_placeholder(q)]
    if word:
        problems.append("%s in data/petrobowl.json still %s the word \"placeholder\": %s"
                        % (count(len(word), "question"), "says" if len(word) == 1 else "say",
                           listing(word)))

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
        try:
            qs = load(data, path).get("questions", [])
        except DataError as e:
            problems.append(str(e))
            continue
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
        tword = [q.get("id", "?") for q in qs if says_placeholder(q)]
        if tword:
            problems.append("%s has %s that still %s \"placeholder\": %s"
                            % (shown, count(len(tword), "question"),
                               "says" if len(tword) == 1 else "say", listing(tword)))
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
