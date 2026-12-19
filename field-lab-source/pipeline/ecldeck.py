"""Minimal reader for the parts of an Eclipse 100 deck the simulation pilot checks (MIT, written for this project).

It reads keywords and their '/'-terminated records, expands repeat counts (3* and 2*0.5), follows INCLUDE in order and
records SCHEDULE events in time order: DATES, WELSPECS, COMPDAT and WCONHIST/WCONINJE controls. It is not a full deck
parser: keywords it does not know are kept as raw records and never interpreted. Stops at the first END, as Eclipse does.
"""
from __future__ import annotations

import datetime as dt
import re
import shlex
from dataclasses import dataclass, field
from pathlib import Path

MONTHS = {m: i + 1 for i, m in enumerate("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split())}
MONTHS["JLY"] = 7

# Keywords that take no records (the next line is another keyword).
NO_DATA = {"RUNSPEC", "GRID", "EDIT", "PROPS", "REGIONS", "SOLUTION", "SUMMARY", "SCHEDULE", "OIL", "WATER", "GAS",
           "DISGAS", "VAPOIL", "METRIC", "FIELD", "LAB", "NOECHO", "ECHO", "UNIFOUT", "UNIFIN", "NEWTRAN", "INIT",
           "RPTRUNSP", "END", "ENDSCALE_", "NOSIM", "FMTOUT", "FMTIN", "ALL", "MSUMLINS", "MSUMNEWT", "SEPARATE",
           "RUNSUM", "EXCEL", "RPTONLY", "NOINSPEC", "NORSSPEC", "FIELD_", "PERFORMA", "CPR", "FMWSET", "TCPU",
           "ELAPSED", "MAXDPR", "FOPR", "FOPT", "FWPR", "FWPT", "FGPR", "FGPT", "FWIR", "FWIT", "FPR", "FWCT", "FGOR"}
# Keywords whose data is a single record ending at the first '/'.
ONE_RECORD = {"DIMENS", "START", "PARALLEL", "WSEGDIMS", "EQLDIMS", "EQLOPTS", "ENDSCALE", "FAULTDIM",
              "TABDIMS", "REGDIMS", "TRACERS", "WELLDIMS", "NUPCOL", "VFPPDIMS", "VFPIDIMS", "NSTACK", "SMRYDIMS",
              "GRIDOPTS", "GRIDFILE", "MESSAGES", "MINPV", "PINCH", "RPTGRID", "RPTSCHED", "RPTRST", "RPTSOL",
              "LIFTOPT", "COMPORD_", "PRIORITY", "INCLUDE", "ROCK_", "SCALECRS"}


def _strip(line: str) -> str:
    """Drop a '--' comment, outside quotes."""
    out, q = [], False
    i = 0
    while i < len(line):
        c = line[i]
        if c == "'":
            q = not q
        if not q and line.startswith("--", i):
            break
        out.append(c)
        if not q and c == "/":  # text after a record's closing '/' is a comment
            break
        i += 1
    return "".join(out)


def tokens(text: str) -> list[str]:
    """Deck text to tokens; '/' is its own token; quoted strings keep their content."""
    toks: list[str] = []
    for raw in text.splitlines():
        line = _strip(raw)
        if not line.strip():
            continue
        lex = shlex.shlex(line.replace("/", " / "), posix=False)  # quotes kept: a quoted word is never a keyword
        lex.whitespace_split = True
        lex.quotes = "'"
        lex.commenters = ""
        try:
            toks.extend(list(lex) + ["\n"])
        except ValueError:  # unbalanced quote: keep the line's words
            toks.extend(line.replace("/", " / ").split() + ["\n"])
    return toks


def unq(t: str) -> str:
    return t[1:-1] if len(t) >= 2 and t[0] == t[-1] == "'" else t


def expand(rec: list[str]) -> list[str | None]:
    """Repeat counts: '3*' is three defaults (None); '2*0.5' is two copies of 0.5."""
    out: list[str | None] = []
    for t in rec:
        m = re.fullmatch(r"(\d+)\*(.*)", t)
        if m:
            out.extend([unq(m.group(2)) or None] * int(m.group(1)))
        else:
            out.append(unq(t))
    return out


@dataclass
class Event:
    date: dt.date
    kind: str
    data: dict


@dataclass
class Deck:
    path: Path
    runspec: dict = field(default_factory=dict)
    includes: list[str] = field(default_factory=list)
    dates: list[dt.date] = field(default_factory=list)  # every DATES entry in order, after START
    events: list[Event] = field(default_factory=list)
    welspecs: dict = field(default_factory=dict)  # well -> {group, i, j, ref_depth, phase}
    unknown: dict = field(default_factory=dict)


def _date(rec: list[str]) -> dt.date:
    d, m, y = unq(rec[0]), unq(rec[1]).upper(), unq(rec[2])
    return dt.date(int(y), MONTHS[m[:3]], int(d))


def _num(v, default=None):
    if v is None:
        return default
    try:
        return float(v)
    except ValueError:
        return default


def read(path: str | Path) -> Deck:
    path = Path(path)
    deck = Deck(path=path)
    state = {"section": "", "now": None, "ended": False}

    def run(file: Path):
        toks = tokens(file.read_text(errors="replace"))
        i = 0

        def records_until_blank_slash():
            """Records of a multi-record keyword: each ends at '/', the list ends at a lone '/'."""
            nonlocal i
            recs, cur = [], []
            while i < len(toks):
                t = toks[i]
                i += 1
                if t == "\n":
                    continue
                if t == "/":
                    if not cur:
                        return recs
                    recs.append(cur)
                    cur = []
                    continue
                if not cur and re.fullmatch(r"[A-Z][A-Z0-9_+-]{1,7}", t) and t not in ("OPEN", "SHUT", "STOP", "AUTO") and recs:
                    # A keyword started without the closing '/' (allowed for some keywords): step back.
                    i -= 1
                    return recs
                cur.append(t)
            return recs

        def one_record():
            nonlocal i
            cur = []
            while i < len(toks):
                t = toks[i]
                i += 1
                if t == "/":
                    return cur
                if t != "\n":
                    cur.append(t)
            return cur

        while i < len(toks) and not state["ended"]:
            t = toks[i]
            i += 1
            if t == "\n" or t == "/":
                continue
            kw = t.upper()
            if kw in ("RUNSPEC", "GRID", "EDIT", "PROPS", "REGIONS", "SOLUTION", "SUMMARY", "SCHEDULE"):
                state["section"] = kw
                continue
            if kw == "END":
                state["ended"] = True
                return
            if state["section"] not in ("", "RUNSPEC", "SCHEDULE"):
                # GRID to SUMMARY are not interpreted (and their includes are not read): only section changes matter.
                if kw == "INCLUDE":
                    deck.includes.append(unq(one_record()[0]))
                continue
            if kw == "INCLUDE":
                rec = one_record()
                inc = unq(rec[0])
                deck.includes.append(inc)
                sub = file.parent / inc
                if sub.exists():
                    run(sub)
                else:
                    deck.unknown.setdefault("missing_includes", []).append(inc)
                continue
            if kw == "TITLE":  # one line of free text, no closing '/'
                while i < len(toks) and toks[i] != "\n":
                    i += 1
                i += 1
                while i < len(toks) and toks[i] != "\n":
                    i += 1
                continue
            if state["section"] == "RUNSPEC":
                if kw in ("OIL", "WATER", "GAS", "DISGAS", "VAPOIL"):
                    deck.runspec.setdefault("phases", []).append(kw)
                    continue
                if kw in ("METRIC", "FIELD", "LAB"):
                    deck.runspec["units"] = kw
                    continue
                if kw in ("DIMENS", "START", "WELLDIMS", "TABDIMS"):
                    rec = expand(one_record())
                    deck.runspec[kw] = rec
                    if kw == "START":
                        state["now"] = _date([r for r in rec if r is not None])
                    continue
            if state["section"] == "SCHEDULE":
                if kw == "DATES":
                    for rec in records_until_blank_slash():
                        d = _date(rec)
                        deck.dates.append(d)
                        state["now"] = d
                    continue
                if kw == "TSTEP":
                    deck.unknown.setdefault("TSTEP", 0)
                    deck.unknown["TSTEP"] += 1
                    records_until_blank_slash()
                    continue
                if kw == "WELSPECS":
                    for rec in records_until_blank_slash():
                        r = expand(rec)
                        deck.welspecs[r[0]] = {"group": r[1], "i": int(r[2]), "j": int(r[3]), "ref_depth": _num(r[4]), "phase": r[5]}
                        deck.events.append(Event(state["now"], "WELSPECS", {"well": r[0], **deck.welspecs[r[0]]}))
                    continue
                if kw == "COMPDAT":
                    for rec in records_until_blank_slash():
                        r = expand(rec) + [None] * 14
                        w = r[0]
                        ws = deck.welspecs.get(w, {})
                        if r[1] is not None and not r[1].lstrip("-").isdigit(): raise ValueError(f"COMPDAT record {rec} in {file.name}")
                        i_ = int(r[1]) if r[1] not in (None, "0") else ws.get("i")
                        j_ = int(r[2]) if r[2] not in (None, "0") else ws.get("j")
                        deck.events.append(Event(state["now"], "COMPDAT", {"well": w, "i": i_, "j": j_, "k1": int(r[3]), "k2": int(r[4]),
                                                                           "status": (r[5] or "OPEN").upper(), "dir": r[12]}))
                    continue
                if kw == "WHISTCTL":
                    r = expand(one_record()) + [None]
                    deck.events.append(Event(state["now"], "WHISTCTL", {"control": (r[0] or "").upper(), "after_dates": len(deck.dates)}))
                    continue
                if kw in ("WCONHIST", "WCONINJE", "WCONINJH", "WCONPROD"):
                    for rec in records_until_blank_slash():
                        r = expand(rec) + [None] * 12
                        deck.events.append(Event(state["now"], kw, {"well": r[0], "status": (r[1] or "").upper(), "control": (r[2] or "").upper() if kw != "WCONINJE" else (r[3] or "").upper(),
                                                                  "fields": [x for x in r[:12]]}))
                    continue
            # Anything else: skip its data without interpreting it.
            if kw in NO_DATA or re.fullmatch(r"[A-Z][A-Z0-9_+-]{0,7}", kw) is None:
                continue
            if kw in ONE_RECORD:
                one_record()
            else:
                records_until_blank_slash()
            deck.unknown.setdefault("skipped", set()).add(kw)

    run(path)
    if "skipped" in deck.unknown:
        deck.unknown["skipped"] = sorted(deck.unknown["skipped"])
    return deck
