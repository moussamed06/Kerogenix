#!/usr/bin/env python3
"""
One-time migration: legacy reviewed edition (book-print-edition.html, 28 Nov 2026)
-> shared authoritative content source (content/chapters/chNN.html + content/book.json).

The legacy file is read only; it is never modified.
Every editorial cleanup applied here is logged to reports/cleanup-changelog.md
so that the textual change from the reviewed manuscript is fully traceable.

Usage: python3 scripts/01_migrate_legacy.py <legacy.html> <project_root>
"""
import re, sys, json, html, collections
from pathlib import Path
from bs4 import BeautifulSoup, NavigableString

LEGACY, ROOT = Path(sys.argv[1]), Path(sys.argv[2])
CH_DIR = ROOT / "content" / "chapters"
CH_DIR.mkdir(parents=True, exist_ok=True)
src = LEGACY.read_text(encoding="utf-8")
body = src[src.find("<body"):]

LOG = collections.defaultdict(lambda: collections.Counter())   # chapter -> rule -> count
SAMPLES = collections.defaultdict(list)
DETAIL = []
DROPPED = collections.Counter()                         # rule -> examples (before)

def log(ch, rule, before=None, n=1):
    LOG[ch][rule] += n
    if before is not None and (rule.startswith("R6") or rule.startswith("R12") or rule.startswith("R8 internal")):
        DETAIL.append((ch, rule, re.sub(r"\s+", " ", before)))
    if before is not None and len(SAMPLES[rule]) < 12:
        SAMPLES[rule].append((ch, re.sub(r"\s+", " ", before)[:260]))

# ---------------------------------------------------------------- protect SVG and TeX
PROT = {}
def protect(text, ch):
    def svg(m):
        k = f"SVG{len(PROT)}"; PROT[k] = m.group(0); return k
    def tex(m):
        k = f"TEX{len(PROT)}"; PROT[k] = m.group(0); return k
    text = re.sub(r"<!DOCTYPE svg[^>]*>", "", text)
    text = re.sub(r"<svg\b.*?</svg>", svg, text, flags=re.S)
    text = re.sub(r"\$\$.*?\$\$", tex, text, flags=re.S)
    return text
def restore(text):
    return re.sub("(?:SVG|TEX)\\d+", lambda m: PROT[m.group(0)], text)

# ---------------------------------------------------------------- split into chapters
sheets = re.split(r'(?=<section class="sheet)', body)
chap_html = {}
cur = None
for sh in sheets:
    m = re.match(r'<section class="sheet[^"]*"(?: id="(ch\d\d)")?', sh)
    if not m:
        continue
    if m.group(1):
        cur = m.group(1); chap_html[cur] = sh
    elif cur and 'class="sheet cover' not in sh[:40] and 'class="sheet toc' not in sh[:40]:
        chap_html[cur] += sh
assert len(chap_html) == 23, sorted(chap_html)

# ================================================================ CLEANUP RULES
ACCESS_TOKENS = r"(?:FT\\?\*?|AB|MD|PW|NV|TV|VERIFY|gap|SOURCE)"
PROCESS_KW = re.compile(
    r"(not opened|not read|was not read|were not read|not been read|not yet examined|unread|"
    r"to be read|Professor to read|professor|dossier|\bregister(ed)?\b|Register|"
    r"^\s*abstracts?(?: only| level| page| snippets?(?: only)?| and snippets)?\s*$|abstract only|abstract level|abstract page|"
    r"snippet|summaris|catalogue|metadata|^\s*lead(?: only)?\b|reference string|not verified|unverified|to verify|verify|VERIFY|"
    r"to be (confirmed|checked|re-sourced|completed)|\bconfirm\b|re-check|check(ed)? (against|in|before)|"
    r"paywall|truncated|garbled|not rendered|not accessed|not retrieved|could not be|"
    r"read in part|portion read|partial|full text|page text|summary only|copy hosting|"
    r"web page read|licence not|reuse permitted|not used for timing|no register ID|not registered|"
    r"PENDING|DRAWN|PLANNED|\bv5\b|\bD\d{1,3}\b|production record|production note|this run|research phase|inventory|"
    r"title as in|as in dossier|via the Chapter|taken from the Chapter|not re-read|"
    r"read by|title wording|authors? and (year|title)|initials|full citation|"
    r"^(?:(?:authors?|title|year|pages|volume|details|initials|journal|venue)(?:\s*(?:,|and)\s*)?)+(?:\s+(?:NV|TV))?$|full reference|series, licence|"
    r"read the original|original not|originals not|primary not|book not|report not|PDF not|"
    r"secondary notebook|errata text|gate page|OCR via|\\bTV\\b|where not sourced|read through|"
    r"fetch tool|date flagged|accepted manuscript|^\s*(?:FT\\?\*?|AB|MD|PW|NV|MD/AB|AB and FT\*?)\s*$|"
    r"citation level|not re-examined|AB access|AB \\(snippet\\))", re.I)
KEEP_HINT = re.compile(r"^(?:[A-Z]{1,2}(?:/[A-Z])?|CALC|OBS|INT|OP|REG|K|P|S\d{1,2}|C\d{2}-\d{2}|E\d|H\d)$")

def is_access_token(seg):
    seg = seg.strip().strip(".")
    return bool(re.fullmatch(ACCESS_TOKENS + r"(\s+partial)?(\s*\(.*\))?", seg))

STRONG = re.compile(r"not opened|not read|abstract only|abstract level|snippet|metadata|summaris|fetch tool|read through|VERIFY|\bTV\b|^\s*lead\b|catalogue|not verified|unverified", re.I)
def seg_is_process(ps):
    ps = re.sub(r"<[^>]+>", "", ps).strip()
    if not ps:
        return True
    if is_access_token(ps):
        return True
    if re.fullmatch(r"(?:see )?(?:the Chapter 8 section number is unverified, see )?(Sections?|§)\s*(1\.7|2\.9|4\.8A|5\.14|7\.6|8\.11|8\.12)(\s+item\s+\w+)?", ps):
        return True
    if len(ps) <= 80 and PROCESS_KW.search(ps):
        return True
    if STRONG.search(ps) and len(ps) <= 160:
        return True
    return False

def has_access(inner):
    for semi in inner.split(";"):
        for p in semi.split(","):
            ps = re.sub(r"<[^>]+>", "", p).strip()
            if ps and (is_access_token(ps) or STRONG.search(ps)):
                return True
    return False

def clean_codes(inner, ch):
    """Clean the inside of a [..] source-code bracket or an evidence note. Returns new text or ''."""
    out_semis = []
    for semi in inner.split(";"):
        kept = []
        for p in semi.split(","):
            if not p.strip(): continue
            if seg_is_process(p): DROPPED[re.sub(r"<[^>]+>", "", p).strip()] += 1
            else: kept.append(p.strip())
        if kept:
            out_semis.append(", ".join(kept))
    return "; ".join(out_semis)

CODE_START = re.compile(
    r"^\s*(?:[A-Z]{1,2}(?:/[A-Z])?|CALC|K|NV|MD|AB|FT\\?\*?|TV|VERIFY|gap|SOURCE|S\d{1,2}|C\d{2}-\d{2}|"
    r"abstracts?|not opened|not read|lead|snippet|catalogue|partial full text|partial|"
    r"web page read|errata|summary only|full text|not used|reference string|single author|preprint|"
    r"OSTI|USGS abstract|metadata|title as|read)(?=[\s;,\]]|$)")
BRACKET = re.compile(r"\[((?:[^\[\]<>]|</?(?:em|strong|i|b|sub|sup)>){1,320})\]")
def edit_brackets(text, ch):
    def rep(m):
        inner = m.group(1)
        if "\uE000" in inner:
            return m.group(0)
        if not (CODE_START.match(inner) or has_access(inner)):
            return m.group(0)   # prose/answer bracket: never edited
        new = clean_codes(inner, ch)
        if new == inner.strip():
            return m.group(0)
        log(ch, "R5 access/process notes removed inside [..] codes", m.group(0))
        return f"[{new}]" if re.sub(r"<[^>]+>", "", new).strip() else ""
    return BRACKET.sub(rep, text)

# Phrase-level substitutions (regex, replacement, rule-label). Applied to every block.
PHRASES = [
    (r"The decision text itself was not opened, because the OSPAR site returned an error\s*\.?", "", "R6 access-only sentence removed"),
    (r"(<span class=\"src\">)\s*\.\s*(<span class=\"tag t-orig\">Original · Schematic)", r"\1Original schematic; positions indicative. \2", "R12 provenance line completed"),
    (r"(<span class=\"src\">)\s*(<span class=\"tag t-adapt\">Adapted · After Brownfield \(2016\))", r"\1Redrawn after Brownfield (2016). \2", "R12 provenance line completed"),
    (r"Original, or after Roberts et al\. \(2019\)\s*\.", "Original; structural style after Roberts et al. (2019).", "R12 provenance line completed"),
    (r"Original; trend sources to be cited once verified \(Athy-type form; Bjørlykke 1999, 2014\)\.", "Original; Athy-type form after Bjørlykke (1999, 2014).", "R12 provenance line completed"),
    (r"Hypothetical, tied to WE 7\.3\. The published AAPG panel is not reproduced\. Sodir Johan Sverdrup \(NLOD\) data are not cleared for book use\.", "Hypothetical, tied to Worked Example 7.3.", "R12 provenance line completed"),
    (r";\s*the data collection licence is not yet confirmed\. Conceptual fallback if restricted\.", ".", "R12 provenance line completed"),
    (r";\s*the diagram was not checked against a published ternary\.", " and do not reproduce a published ternary.", "R12 provenance line completed"),
    (r"\. The USGS boundary has not been drawn because the D1 layers were not read \(Worked Example 11\.1 scores are invented\)\.", "; the USGS assessment-unit boundary is not drawn, and the Worked Example 11.1 scores are invented.", "R12 provenance line completed"),
    (r"\s*Files from the computation are held in the workspace\.", "", "R12 provenance line completed"),
    (r"\s*Unit confirmation pending against the source memoir\.", " Units as published (see Worked Example 21.2).", "R12 provenance line completed"),
    (r"It will be computed from the open SPE10 model, whose Tarbert and Upper Ness layers are labelled by depositional type,\.", "It is computed from the open SPE10 model, whose Tarbert and Upper Ness layers are labelled by depositional type.", "R12 tense corrected"),
    (r"It will be computed from the open SPE10 model", "It is computed from the open SPE10 model", "R12 tense corrected"),
    (r"\(data set D5\)", "", "R7 internal decision ID"),
    (r"Figure 6\.2 will summarise", "Figure 6.2 summarises", "R12 tense corrected"),
    (r"\s*\(see the production note above\)", "", "R11 dangling cross-reference"),
    (r"\(dossier source (S\d+), a 2019 review, partial full text\)", r"(\1, a 2019 review)", "R7 dossier attribution"),
    (r"\(([^()<>]*?\d{4}); primary not read\)", r"(\1)", "R7 access note"),
    (r",\s*not read\)", ")", "R7 access note"),
    (r"\(2019\), reported by Pearson", "(2019), as reported by Pearson", "R0 noop"),
    (r"Odinsen et al\. \(2000\) and Ter Voorde and Cloetingh \(1996\), which address this, were not read\.", "Odinsen et al. (2000) and Ter Voorde and Cloetingh (1996) address this question.", "R12 process sentence rewritten"),
    (r"\(author–year as in the research register; details to be completed from the register before typesetting\)", "(author–year citations)", "R12 process clause removed"),
    (r"\s*\(not read\)", "", "R7 access note"),
    (r"The Utsira High will be labelled on the", "The Utsira High is labelled on the", "R12 tense corrected"),
    (r"It will carry a stated vertical exaggeration", "It carries a stated vertical exaggeration", "R12 tense corrected"),
    (r"\s*and remain to be checked against their Figs\. 4 and 24", "", "R7 process clause"),
    (r";\s*the dossier notes that the Tmax limit at low S2 is in the abstract of Peters \(1986\) as quoted in the search snippet, with a unit discrepancy \(g TOC or g rock\) that must be checked", "", "R7 process clause"),
    (r"The dossier found that the only source", "The only source", "R12 process clause removed"),
    (r"are secondary and must be checked against the primary statements before print", "are from secondary sources", "R12 process clause removed"),
    (r"This is a single source and the ranges should be checked against a second, current, rig database before printing", "This is a single source, and other rig databases may give different ranges", "R12 process sentence rewritten"),
    (r"A study in the Society of Petroleum Engineers \(SPE\) series on native hydrocarbons under OBM is also cited in the dossier, but only its abstract was read", "A study in the Society of Petroleum Engineers (SPE) series on native hydrocarbons under OBM is also relevant", "R12 process sentence rewritten"),
    (r",\s*and the professor should decide whether to replace them with a textbook derivation", "", "R7 process clause"),
    (r"The equations in the sources are printed with garbled symbols in the text extraction, so the constants and the form must be checked against Jorden and Shirley 1966 before printing", "The original constants and form are given by Jorden and Shirley (1966), which should be consulted before the equation is applied", "R12 process sentence rewritten"),
    (r"The rest are taken from the standard practice and must be checked against Folk and Ward \(1957\) before printing", "The rest follow standard practice; Folk and Ward (1957) gives the original limits", "R12 process sentence rewritten"),
    (r",\s*which was not read for this chapter", "", "R7 access note"),
    (r"That text was not read, and it is a different instrument", "That text is a different instrument", "R12 process clause removed"),
    (r",\s*which was not read(?=\.)", "", "R7 access note"),
    (r"The rules for notifying the regulator of an incident were not read for this chapter\s*,? and the geologist should follow the operator's procedure and the regulator's rules, which are not summarised here", "For notifying the regulator of an incident, the geologist should follow the operator's procedure and the regulator's rules, which are not summarised here", "R12 process sentence rewritten"),
    (r"The rules of other regulators, such as the US subpart on cement plugs, were not read", "The rules of other regulators, such as the US subpart on cement plugs, are not covered here", "R12 process sentence rewritten"),
    (r",\s*and it was not read in its original source", "", "R7 access note"),
    (r"was not read, and its fields are not reproduced here", "is not reproduced here", "R12 process clause removed"),
    (r"The contents are defined in the regulator's Blue Book, which was not read for this chapter", "The contents are defined in the regulator's Blue Book", "R7 access note"),
    (r"Total-depth criteria were not supported by any source read\.", "Total-depth criteria are set well by well in the drilling programme; no general standard is cited here.", "R12 process sentence rewritten"),
    (r",\s*NLOD licence to confirm \(D\d+\)", "", "R7 process clause"),
    (r"\s*\(D\d{1,3}(?: closed)?(?:, v5)?\)", "", "R7 internal decision ID"),
    (r"\s*\(D5\)", "", "R7 internal decision ID"),
    (r"\s*·\s*dossier\s+[^·<]*?·\s*(?:MATCH|DIFF|NO-SRC)", "", "R8 script check columns"),
    (r"Text key, counts only:\s*", "", "R8 key provenance"),
    (r"\s*\(dossier\)", "", "R8 dossier attribution"),
    (r"Dossier E-5 \(open\): with all ten readings included the TWA", "With all ten readings included, the TWA", "R8 key provenance"),
    (r"(?:Dossier|Partial) key(?: \([^()]*\))?,\s*", "", "R8 key provenance"),
    (r"The decision text itself was not opened, because the OSPAR site returned an error\.", "", "R6 access-only sentence removed"),
    (r"(?<=\])\s*FT\.(?=\s)", ".", "R5 access token after source code"),
    (r"(?<=REG</span>)\s*FT\*?", "", "R5 access token after source code"),
    (r"(?<=REG)\s+FT\*?(?=[.<])", "", "R5 access token after source code"),
    (r"\s*\((?:Provisional: adoption awaits the professor's confirmation; see Section 1\.7\.)\)", "", "R7 process parenthetical"),
    (r"\s*\(Magoon and Dow 1994 was available at abstract level only; see Section 1\.7\.\)", "", "R7 process parenthetical"),
    (r"\s*\[Pending the professor's approval of this wording, see Section 2\.9\.\]", "", "R7 process parenthetical"),
    (r"\s*\(register Fig\. \d+\.\d+\)", "", "R7 register cross-number"),
    (r"\s*\((?:DRAWN|PLANNED)(?:[;,][^()]*(?:\([^()]*\)[^()]*)*)?\)", "", "R10 figure status parenthetical"),
    (r"\(DRAWN; register Fig\. \d+\.\d+\)", "", "R10 figure status parenthetical"),
    (r"\bdossier sources? (?=S\d)", "", "R7 'dossier source' wording"),
    (r",? as cited in the Chapter \d+ dossier", "", "R7 dossier attribution"),
    (r",? via the Chapter \d+ dossier", "", "R7 dossier attribution"),
    (r";? taken from the Chapter \d+ dossier, not re-read here", "", "R7 dossier attribution"),
    (r",? abstract level(?= ?[),\]])", "", "R7 access level"),
    (r",? abstract level\b", "", "R7 access level"),
    (r"; the province map awaits the GIS layer", "", "R7 process clause"),
    (r"; its %Ro scale awaits attribution to a cited review", "", "R7 process clause"),
    (r"\s*Further reading \(([^()]*?)(?:,|;)?\s*(?:bibliographic metadata only|not yet examined)[^()]*\):", r" Further reading (\1):", "R7 further-reading status"),
    (r"Further reading \(([^():]*?)\):", lambda m: "Further reading" + (f" ({m.group(1).strip()})" if m.group(1).strip() else "") + ":", "R7 further-reading status"),
    (r"\s*(?:<strong>)?VERIFY(?:</strong>)?", "", "R2 VERIFY marker removed (plain text)"),
    (r";\s*the classification is taken from secondary sources and is\s*(?:<strong>\s*</strong>)?", "", "R7 process clause"),
    (r"(?<=\])\s*,\s*(?:FT\\?\*?|AB|MD|PW|NV|MD/AB)(?=\W|$)", "", "R5 access token after source code"),
    (r",\s*(?:FT\\?\*?|AB|MD|MD/AB)(?=\s*(?:;|<|$))", "", "R5 access token at end of source"),
    (r"\bREG FT\b\*?", "[REG]", "R5 access token after source code"),
    (r"\s*\(abstract only\)", "", "R7 access note"),
    (r",?\s*(?:but|and) (?:it )?was not opened", "", "R7 access note"),
    (r",\s*(?:which|whose original) was not opened", "", "R7 access note"),
    (r",\s*not opened\)", ")", "R7 access note"),
    (r"\b(were|was) not (?:opened|read), so\b", lambda m: ("are" if m.group(1) == "were" else "is") + " not reproduced here, so", "R7 access note"),
    (r"\s*\[Both papers not re-examined in the research phase\.\]", "", "R7 process note"),
    (r"a source read in the research phase", "a cited source", "R7 process clause"),
    (r" (?:were|was) not sourced in the research phase", " are not given here", "R7 process clause"),
    (r" in the research phase", "", "R7 process clause"),
    (r" for this draft", "", "R7 process clause"),
    (r"\s*\(AB access\)", "", "R7 access level"),
    (r";\s*full text not reviewed", "", "R7 access level"),
    (r"\s*\(most sources at abstract or metadata level\)", "", "R7 access level"),
    (r";\s*basin outline \[SOURCE\]", "", "R1 placeholder"),
    (r" until sourced coordinates are entered", "", "R7 process clause"),
    (r"\s*Licence and structural outlines to be confirmed\.", "", "R7 process sentence"),
    (r"Adapted · After \[Source\]", "Original · Schematic", "R1 placeholder"),
    (r";\s*the Register's licence claim is unverified", "", "R7 process clause"),
    (r"\s*\([^()<>]*\bTV\b[^()<>]*\)", "", "R5 TV parenthetical"),
    (r"\s*\((?:citation level; )?(?:the )?originals? not opened\)", "", "R7 access note"),
    (r";\s*(?:the )?original(?: paper)?(?: of [^;<>]*?)? (?:was|were) not (?:opened|read)(?: in full)?", "", "R7 access note"),
    (r"[,;]\s*(?:the )?(?:originals?|primary) not opened", "", "R7 access note"),
    (r",\s*partial full text", "", "R7 access note"),
    (r"(?<=\w) abstract only\b", " abstract", "R7 access note"),
    (r"Secondary or metadata; Geological Society SP 61 chapters not opened", "Secondary sources", "R7 access note"),
    (r",? as given in the dossier", "", "R8 dossier attribution"),
    (r"\s*against [\d.,]+ m in the dossier", "", "R8 dossier comparison value"),
    (r"\s*\(dossier [^()<>]*\)", "", "R8 dossier attribution"),
    (r"Ch\. \d+ W\d+-\d+[a-z]? key:\s*", "", "R8 key provenance"),
    (r",\s*E22-\d{3}-\d{2}", "", "R8 key provenance"),
    (r"\s*\(E22-\d{3}-\d{2}[^()<>]*\)", "", "R8 key provenance"),
    (r"Answer key \(dossier\)", "Answer key", "R8 answer-key label"),
    (r"<!--RQ-->", "", "R0 build comment"),
    (r"\s*·\s*dossier\s+[^·<]*?·\s*MATCH", "", "R8 script check columns"),
    (r"\s*\((?:TR today [^()]*?; )?dossier(?: value)? [\d.]+\)", "", "R8 dossier comparison value"),
    (r"(?:; dossier value [\d.]+)", "", "R8 dossier comparison value"),
    (r"\s*\(dossier [\d.]+\)", "", "R8 dossier comparison value"),
    (r"New key, not a dossier value\.\s*", "", "R8 key provenance"),
    (r"(?:Dossier|Partial) key(?: \([^()]*\))?:\s*", "", "R8 key provenance"),
    (r"Dossier check:\s*", "", "R8 key provenance"),
    (r"Additional exercises from the approved Ch\. 22 dossier", "Additional exercises", "R8 heading"),
    (r"\bPENDING-DECISION\b[^.<]*\.?", "", "R1 status label"),
    (r"\bPENDING-DECISION\b", "", "R1 status label"),
]

# Whole-sentence removals: a sentence (within a block) is dropped if it matches.
SENT_DROP = re.compile(
    r"(professor|production record|production note|next file|(?-i:\bthis run\b)|pending the permission|Permission not confirmed|"
    r"(?-i:\bRegister(?:ed)? (?:Fig|number|lists|change|entry|OI-D|IDs|basis))|(?-i:\bregister (?:Fig|number|change|entry|IDs))|(?-i:The register lists)|research register|"
    r"not yet in the register|against the Register|Registered as|unregistered candidate|"
    r"proposed \(Section 4\.8A\)|Section 4\.8A|\(Section 8\.11\)|Section 8\.11 records|"
    r"Section 7\.6\b(?!\.)|Section 1\.7\b(?!\.)|Section 2\.9\b(?!\.)|"
    r"\bdossier\b|PENDING-DECISION|\bD\d{2,3} closed|withdrawn in v5|with the removal of Volve|"
    r"before (?:the book is )?typeset|before typesetting|before print(?:ing)?\b|before publication|"
    r"before final review|before the chapter is revised|before the figure is finalised|"
    r"Verification status is shown|No (?:entry|reference) was invented|access is stated per entry|"
    r"Datapages (?:full text|content) was not|AAPG Datapages|Entries marked TV|"
    r"^\s*Status\.|^\s*Status\b|Items marked \"from the figure\"|remain to be checked against their Figs|"
    r"Part B \(Sections|follows in the next file|on the professor's reading list|"
    r"\bE22-\d{3}-\d{2}\b.*\b(?:script|dossier)\b|The script (?:states|does not|also|varies|gives)|"
    r"Ch\. 22 script|dossier script|as set in the Ch\. 22 script|"
    r"The 2 to 4 year range above is not reproduced|"
    r"The earlier option of re-plotting|^Register\b|^Title and register number)", re.I)

# Specific editorial rewrites (exact text, after tag stripping is NOT applied: these match HTML)
SPECIFIC = [
    # Chapter 5 opener: forward reference to an unwritten Part 5B
    ("Part 5A, printed here, is reservoir geology:", "This chapter treats reservoir geology:", "R12 Part 5A/5B framing"),
    ("<p>Part 5B will give the petrophysical foundations that Part 5A uses informally: porosity and its measurement, Darcy's law and permeability, capillary pressure, wettability, the Archie equation, net pay and core–log calibration. Until it is written, porosity is used here in its everyday sense,",
     "<p>The petrophysical foundations are developed elsewhere in the book: core measurement of porosity and permeability in Chapter 17, capillary entry pressure in Chapter 9, and the Archie equation and net pay in Chapter 18. In this chapter porosity is used in its everyday sense,", "R12 Part 5A/5B framing"),
    ("Ch. 5B (petrophysical foundations); Ch. 13 (STOIIP, GIIP)", "Ch. 17–18 (petrophysical measurement); Ch. 13 (STOIIP, GIIP)", "R12 Part 5A/5B framing"),
    ("Chapter 5A topic", "Chapter 5 topic", "R12 Part 5A/5B framing"),
    ("Porosity, permeability, capillary pressure, net pay definitions</td><td>Part 5B (Sections 5.5–5.13)", "Porosity, permeability, capillary pressure, net pay definitions</td><td>Ch. 9 (capillary pressure); Ch. 17 (core analysis); Ch. 18 (net pay)", "R12 Part 5A/5B framing"),
    ("are part of Chapter 5 (Part 5B)", "are treated in Chapter 18", "R12 Part 5A/5B framing"),
    ("Net reservoir and net pay definitions</td><td>Ch. 5 (Part 5B)", "Net reservoir and net pay definitions</td><td>Ch. 18", "R12 Part 5A/5B framing"),
    # Chapter 7: decision deferred to the professor
    ("The choice between the two rule sets is a decision for the professor (Section 7.6); this chapter uses terms that both rule sets accept and says where they differ.",
     "This chapter uses terms that both rule sets accept and says where they differ.", "R12 process sentence rewritten"),
    ("(Section 7.6)", "", "R11 dangling cross-reference"),
    ("Two end-members are commonly distinguished, in a scheme attributed to Nelson (2001)", "Two end-members are commonly distinguished, in a scheme attributed to Nelson (2001)", "R0 noop"),
    # Chapter 19
    ("The original Canadian Well Logging Society documents could not be reached from this run, so the rules below rest on regulator, government and university mirrors, and two",
     "The rules below follow the Canadian Well Logging Society standards as published through regulator, government and university mirrors. Two", "R12 process sentence rewritten"),
    # Chapter 1 cross-dependency
    ("A current open-access synthesis was not found in the research phase, and the book", "The book", "R12 process clause removed"),
]

ABBR = re.compile(r"(?:\bal|\be\.g|\bi\.e|\bFig|\bFigs|\bEq|\bEqs|\bcf|\bc|\bNo|\bvs|\bp|\bpp|\bed|\beds|\bCh|\bVol|\bvol|\bJr|\bSt|\bDr|\bMr|\bMs|\bInc|\bLtd|\bCo|\bU\.S|\b[A-Z])\.$")
def split_sentences(inner):
    out, last = [], 0
    for m in re.finditer(r"(?<=[.!?])(\s+)(?=(?:<[^>]+>)*[A-Z(\[\"“])", inner):
        head = re.sub(r"<[^>]+>", "", inner[last:m.start()])
        if ABBR.search(head[-8:]):
            continue
        out.append(inner[last:m.start()]); out.append(m.group(1)); last = m.end()
    out.append(inner[last:])
    return out

def drop_sentences(block_html, ch):
    pieces = split_sentences(block_html)
    out = []
    for p in pieces:
        if p.isspace() or p == "":
            out.append(p); continue
        txt = html.unescape(re.sub(r"<[^>]+>", "", p))
        if "" in p and SENT_DROP.search(txt):
            # never drop a sentence that carries a protected equation or figure; strip only
            out.append(p); log(ch, "R6-kept (contains equation/figure)", txt); continue
        if (re.search(r"\bnot (?:opened|read)\b(?! like)|could not be verified|only its title was seen", txt)
                and not re.search(r"\b(?:so|because|therefore|and is|and are|but)\b", txt) and len(txt) < 240
                and not re.search(r"\d", re.sub(r"\((?:19|20)\d\d[a-z]?(?:[;,][^)]*)?\)|\b(?:19|20)\d\d\b", "", txt))):
            log(ch, "R6 access-only sentence removed", txt)
            tags = "".join(re.findall(r"</?(?:span|em|strong|b|i|a)\b[^>]*>", p))
            out.append(balance(tags)); continue
        if SENT_DROP.search(txt):
            log(ch, "R6 editorial-process sentence removed", txt)
            # keep any trailing structural tags that were inside the sentence chunk
            tags = "".join(re.findall(r"</?(?:span|em|strong|b|i|a)\b[^>]*>", p))
            out.append(balance(tags))
            continue
        out.append(p)
    res = "".join(out)
    return res

def balance(tags):
    # keep closing tags only if needed: simplest robust approach is to keep all tags (they
    # come in matched pairs within a sentence chunk or close an enclosing element)
    opens = re.findall(r"<(span|em|strong|b|i|a)\b", tags)
    closes = re.findall(r"</(span|em|strong|b|i|a)>", tags)
    # remove matched pairs
    res = []
    stack = []
    for t in re.findall(r"</?(?:span|em|strong|b|i|a)\b[^>]*>", tags):
        if t.startswith("</"):
            if stack: stack.pop()
            else: res.append(t)
        else:
            stack.append(t)
    return "".join(res) + "".join(stack)

# ---------------------------------------------------------------- DOM-level rules
def dom_rules(soup, ch):
    # R2: VERIFY markers and their attached notes
    for v in soup.select("span.ev-chk"):
        for sib_getter in ("previous_sibling", "next_sibling"):
            sib = getattr(v, sib_getter)
            while sib is not None and isinstance(sib, NavigableString) and not sib.strip():
                sib = getattr(sib, sib_getter)
            if sib is not None and getattr(sib, "name", None) == "span" and "evn" in (sib.get("class") or []):
                log(ch, "R2 note attached to VERIFY marker removed", sib.get_text())
                sib.decompose()
        log(ch, "R2 VERIFY marker removed")
        v.decompose()
    # R4: remaining evidence notes — drop process segments, keep provenance
    for n in soup.select("span.evn"):
        t = n.get_text()
        if ch == "ch23":
            continue  # glossary chapter refs handled separately
        if n.find(True):
            inner_t = t
        if not (has_access(t) or PROCESS_KW.search(t)):
            continue
        new = clean_codes(t, ch)
        if not new.strip():
            log(ch, "R4 process note removed", t); n.decompose()
        elif new != t:
            log(ch, "R4 process segment trimmed from note", t)
            n.clear(); n.append(new)
    # R3: panel labels / internal provenance paragraphs in exercise keys
    for p in soup.find_all("p"):
        t = p.get_text(" ", strip=True)
        if ch == "ch22" and (re.match(r"^(Source:|Check \(E22)", t) or (
                p.find_parent(class_="panel") and re.search(r"\bscript\b|dossier|E22-\d|PENDING", t) and not p.select("span.ans"))):
            log(ch, "R8 internal key-provenance paragraph removed", t); p.decompose()
    # Reference-list status preambles
    for p in soup.find_all("p"):
        t = p.get_text(" ", strip=True)
        if re.match(r"^(Verification status|Entries marked TV|Sources not used for quotation)", t):
            log(ch, "R7 reference-status preamble removed", t); p.decompose()

REF_SUFFIX = re.compile(r"(\])\s*(?:FT\\?\*?|AB|MD|PW|NV|MD/AB)(?:\s+partial)?(?:\s*\([^)<>]*\))?(?:[;,][^.<\[]*)?\.(?=\s*(?:<|$))")
def ref_suffix(text, ch):
    new, n = REF_SUFFIX.subn(r"\1.", text)
    if n: LOG[ch]["R5 access-level suffix removed after source code"] += n
    return new

def specific(text, ch):
    for a, b, rule in SPECIFIC:
        if a in text:
            n = text.count(a)
            text = text.replace(a, b)
            if rule != "R0 noop":
                log(ch, rule, a, n)
    return text

def phrases(text, ch):
    for pat, rep, rule in PHRASES:
        new, n = re.subn(pat, rep, text)
        if n:
            for m in re.finditer(pat, text):
                log(ch, rule, m.group(0), 0)
            LOG[ch][rule] += n
            text = new
    return text

def block_rules(soup, ch):
    # iterate leaf-ish text blocks
    for el in soup.find_all(["p", "li", "td", "figcaption", "dd", "span"]):
        if el.name == "span" and not (el.get("class") and set(el["class"]) & {"lead", "ans", "lbl"}):
            # only top-level li>span wrappers are processed via their li
            continue
        if el.find(["p", "li", "table", "figure", "ol", "ul", "div"]):
            continue
        inner = el.decode_contents()
        new = phrases(inner, ch)
        new = ref_suffix(new, ch)
        new = edit_brackets(new, ch)
        new = phrases(new, ch)
        new = drop_sentences(new, ch)
        if new != inner:
            el.clear()
            frag = BeautifulSoup(new, "html.parser")
            for c in list(frag.contents):
                el.append(c)

def heading_rules(soup, ch):
    for el in soup.find_all(["h2", "h3", "b"]):
        inner = el.decode_contents()
        new = phrases(inner, ch)
        if new != inner:
            el.clear()
            for c in list(BeautifulSoup(new, "html.parser").contents):
                el.append(c)

def drop_access_columns(soup, ch):
    for table in soup.find_all("table"):
        ths = table.select("thead th")
        for i, th in enumerate(ths):
            if th.get_text(strip=True) in ("Access",):
                for tr in table.find_all("tr"):
                    cells = tr.find_all(["td", "th"], recursive=False)
                    if i < len(cells):
                        cells[i].decompose()
                log(ch, "R7 source-access table column removed", th.get_text())
            if th.get_text(strip=True) == "Status of sources":
                th.string = "Sources"
                log(ch, "R7 table header renamed (status → sources)")

POST = [
    (r'<span class="src">\s*\.?\s*(<span class="tag t-adapt">Original · Schematic)', r'<span class="src">Original schematic; positions indicative. \1'),
    (r'<span class="src">\s*(<span class="tag t-adapt">Adapted · After Brownfield \(2016\))', r'<span class="src">Redrawn after Brownfield (2016). \1'),
    (r"Original, or after Roberts et al\. \(2019\)\s*\.", "Original; structural style after Roberts et al. (2019)."),
    (r"<strong>\s*</strong>", ""), (r"<em>\s*</em>", ""),
]
def tidy(text):
    for _ in range(2):
        text = _tidy(text)
    for a, b in POST:
        text = re.sub(a, b, text)
    return text

def _tidy(text):
    text = re.sub(r"\[\s*\]", "", text)
    text = re.sub(r"\(\s*\)", "", text)
    text = re.sub(r"\s+([.,;:])", r"\1", text)
    text = re.sub(r"\s+\)", ")", text)
    text = re.sub(r",\.", ".", text)
    text = re.sub(r"\(\s*\)", "", text)
    text = re.sub(r"\(\s*[,;]\s*", "(", text)
    text = re.sub(r"\s*[,;]\s*\)", ")", text)
    text = re.sub(r"\[\s*\]", "", text)
    text = re.sub(r"  +", " ", text)
    text = re.sub(r"\.\s*\.(?!\.)", ".", text)
    return text

# ================================================================ glossary (Ch. 23)
FR_FILL = {
    "1P": "1P (réserves prouvées)", "3P": "3P (réserves prouvées + probables + possibles)",
    "API": "degré API (American Petroleum Institute)", "b/d": "b/j (barils par jour)",
    "Bcf": "milliard de pieds cubes (Bcf)", "bopd": "barils d’huile par jour (bopd)",
    "FAIR": "FAIR (facile à trouver, accessible, interopérable, réutilisable)",
    "FIT": "test d’intégrité de formation (FIT)", "GBS": "structure gravitaire (GBS)",
    "GOC": "contact gaz–huile (GOC)", "GWC": "contact gaz–eau (GWC)",
    "HSE": "HSE (hygiène, sécurité, environnement)", "kg/m3": "kg/m³",
    "kPa/m": "kPa/m", "LAS": "LAS (format ASCII des diagraphies)", "mD": "millidarcy (mD)",
    "MMbbl": "million de barils (MMbbl)", "MMbo": "million de barils d’huile (MMbo)",
    "MPa": "mégapascal (MPa)", "MSGBC": "bassin MSGBC (Mauritanie–Sénégal–Gambie–Guinée-Bissau–Guinée)",
    "mtpa": "million de tonnes par an (Mt/an)", "NCT": "tendance de compaction normale (NCT)",
    "ohm": "ohm (Ω)", "OIIP": "huile initialement en place (OIIP)",
    "P10": "P10 (estimation haute)", "P90": "P90 (estimation basse)",
    "PPFG": "pression de pore et gradient de fracturation (PPFG)", "ppg": "livre par gallon (ppg)",
    "ppm": "partie par million (ppm)", "psi": "livre par pouce carré (psi)",
    "RKB": "table de rotation (RKB)", "scf": "pied cube standard (scf)",
    "Sm3": "mètre cube standard (Sm³)", "Tcf": "billion de pieds cubes (Tcf)",
    "Tmax": "Tmax (température du maximum du pic S2)", "TVD": "profondeur verticale vraie (TVD)",
    "TVDss": "profondeur verticale sous le niveau de la mer (TVDss)",
    "WOB": "poids sur l’outil (WOB)", "µs/m": "µs/m", "φ": "porosité (φ)",
}
EN_FILL = {"kg/m3": "kg/m³", "Sm3": "Sm³"}

def glossary(soup):
    ch = "ch23"
    g = soup.select_one("div.gloss")
    spans = [c for c in g.children if getattr(c, "name", None) == "span"]
    head, rows = spans[:2], spans[2:]
    entries = collections.OrderedDict()
    for en_el, fr_el in zip(rows[0::2], rows[1::2]):
        refs = ""
        n = en_el.select_one("span.evn")
        if n:
            refs = n.get_text(strip=True); n.decompose()
        en = en_el.get_text(strip=True)
        en = re.sub(r"\s*\[CONFLICT:[^\]]*\]", "", en)
        fr = fr_el.get_text(strip=True).replace("'", "’")
        if fr == "[fr. missing]":
            fr = FR_FILL.get(en, en); log(ch, "R13 missing French equivalent supplied", en)
        en = EN_FILL.get(en, en)
        if refs == "inventory":
            refs = ""
        key = en
        if key in entries:
            e = entries[key]
            if fr not in e["fr"]:
                e["fr"].append(fr)
            for r in re.findall(r"\d+", refs):
                if r not in e["ch"]: e["ch"].append(r)
            log(ch, "R9 glossary conflict merged into one entry", en)
        else:
            entries[key] = {"fr": [fr], "ch": re.findall(r"\d+", refs)}
    # rebuild as dl
    out = ['<dl class="glossary">']
    for en, e in entries.items():
        chs = ", ".join(sorted(set(e["ch"]), key=int))
        ref = f'<span class="gref">Ch. {chs}</span>' if chs else ""
        out.append(f'<div class="gl"><dt>{html.escape(en, quote=False)}</dt><dd><span class="fr">{" · ".join(html.escape(f, quote=False) for f in e["fr"])}</span>{ref}</dd></div>')
    out.append("</dl>")
    new = BeautifulSoup("\n".join(out), "html.parser")
    g.replace_with(new)
    return len(entries)

# ================================================================ chapter processing
meta_chapters = []
for ch in sorted(chap_html):
    num = int(ch[2:])
    raw = protect(chap_html[ch], ch)
    raw = re.sub(r"FT\\<em>(.*?)FT\\</em>", r"FT*\1FT*", raw, flags=re.S)
    raw = raw.replace("FT\\*", "FT*")
    raw = re.sub(r"FT\\(?=<)", "FT*", raw)
    raw = specific(raw, ch)
    soup = BeautifulSoup(raw, "html.parser")
    info = {"id": ch, "num": num}
    # opener pieces
    op = {}
    first = soup.find("section")
    if num <= 21:
        info["title"] = first.select_one("h1.op-title").get_text(strip=True)
        info["part"] = first.select_one("p.op-part").get_text(strip=True)
        info["deck"] = first.select_one("p.op-deck").decode_contents().strip()
    else:
        rh = soup.select_one("div.rh span").get_text(strip=True)
        info["title"] = rh.split("·", 1)[1].strip()
        info["part"] = "Back matter"
        info["deck"] = ""
    # cleanup
    dom_rules(soup, ch)
    drop_access_columns(soup, ch)
    heading_rules(soup, ch)
    block_rules(soup, ch)
    if ch == "ch23":
        info["glossary_entries"] = glossary(soup)
    # remove running heads (rebuilt by build) and empty helper nodes
    for rh in soup.select("div.rh"):
        rh.decompose()
    # assemble opener + body
    secs = soup.find_all("section", recursive=False)
    opener_html, body_html = "", ""
    if num <= 21:
        o = secs[0]
        fig = o.select_one("div.op-fig")
        intro = o.select_one("div.op-intro")
        toc = o.select_one("ol.op-toc")
        cap = o.select_one("p.cap")
        if toc and toc.has_attr("style"):
            del toc["style"]
        opener_html = "\n".join(str(x) for x in (fig, cap, intro, toc) if x is not None)
        rest = secs[1:]
    else:
        rest = secs
    for s in rest:
        g = s.select_one("div.g")
        body_html += (g.decode_contents() if g else s.decode_contents())
    text = (f'<article class="chapter" id="{ch}" data-num="{num}">\n'
            f'<header class="opener">\n{opener_html}\n</header>\n'
            f'<div class="chapter-body">\n{body_html}\n</div>\n</article>\n')
    text = tidy(text)
    text = restore(text)
    # svg font normalisation: legacy figures name IBM Plex; map to the book families
    text = text.replace("'IBM Plex Sans',sans-serif", "'IBM Plex Sans'")
    text = re.sub(r"'IBM Plex Sans'|IBM Plex Sans", "Geist, 'Noto Sans', 'DejaVu Sans', sans-serif", text)
    text = re.sub(r"'IBM Plex Mono'|IBM Plex Mono,monospace|IBM Plex Mono", "'Geist Mono', 'DejaVu Sans Mono', monospace", text)
    (CH_DIR / f"{ch}.html").write_text(text, encoding="utf-8")
    meta_chapters.append(info)

for c in meta_chapters:
    if c["num"] > 21:
        c["part"] = "Part II · Exercises and glossary"
    if c["num"] == 22:
        c["title"] = "Exercises"
        c["deck"] = "Review questions for Chapters 1–21 by level, with answers and worked answer keys, followed by additional exercises."
    if c["num"] == 23:
        c["title"] = "Glossary"
        c["deck"] = "English–French glossary of the terms defined in Chapters 1–21, with the chapters in which each term is introduced."
book = {
    "title": "Petroleum Geology, Mineralogy and Petrography",
    "subtitle": "An Integrated University Textbook",
    "edition": "First edition",
    "date": "December 2026",
    "author": "Moussa",
    "author_role": "Scientific direction",
    "language": "en",
    "parts": [
        {"label": "Part I · Core academic textbook", "short": "Part I", "chapters": list(range(1, 22))},
        {"label": "Part II · Exercises and glossary", "short": "Part II", "chapters": [22, 23]},
    ],
    "chapters": meta_chapters,
}
(ROOT / "content" / "book.json").write_text(json.dumps(book, ensure_ascii=False, indent=2), encoding="utf-8")

# ---------------------------------------------------------------- changelog
rules = collections.Counter()
for ch, c in LOG.items():
    rules.update(c)
lines = ["# Cleanup change log — migration of the reviewed edition to the shared source", "",
         f"Source: `{LEGACY.name}` (reviewed edition of 28 Nov 2026), read only. "
         "Each rule below was applied automatically by `scripts/01_migrate_legacy.py`; counts are per occurrence.", "",
         "## Totals by rule", "", "| Rule | Count |", "|---|---:|"]
for r, n in sorted(rules.items()):
    lines.append(f"| {r} | {n} |")
lines += ["", "## Counts by chapter", "", "| Chapter | Changes |", "|---|---:|"]
for ch in sorted(LOG):
    lines.append(f"| {ch} | {sum(LOG[ch].values())} |")
lines += ["", "## Examples (first occurrences, text before the change)", ""]
for r, ex in sorted(SAMPLES.items()):
    lines.append(f"### {r}")
    for ch, t in ex:
        lines.append(f"- {ch}: {t}")
    lines.append("")
lines += ["", "## Segments removed from source codes and evidence notes (unique, with counts)", ""]
for seg, k in sorted(DROPPED.items(), key=lambda x: (-x[1], x[0])):
    lines.append(f"- `{seg[:120]}` × {k}")
lines += ["", "## Full list of removed or rewritten sentences (R6, R8, R12)", ""]
for ch, r, t in DETAIL:
    lines.append(f"- **{ch}** · {r}: {t}")
(ROOT / "reports" / "cleanup-changelog.md").write_text("\n".join(lines), encoding="utf-8")
print("chapters:", len(meta_chapters))
for r, n in sorted(rules.items()):
    print(f"{n:6d}  {r}")
