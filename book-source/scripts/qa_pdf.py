# PDF quality checks: pages, blank pages, bookmarks, TOC page accuracy, markers, fonts, links.
import json, re, subprocess, sys
from pathlib import Path
import pypdf
R = Path(__file__).resolve().parents[1]
pdf = R / 'dist/pdf/Petroleum-Geology-Mineralogy-Petrography.pdf'
book = json.loads((R / 'content/book.json').read_text())
pp = json.loads((R / 'build/pdf-pages.json').read_text())
r = pypdf.PdfReader(str(pdf))
n = len(r.pages)
out = {'pages': n, 'size_MB': round(pdf.stat().st_size / 1e6, 2)}
texts = []
for i in range(n):
    t = subprocess.run(['pdftotext', '-f', str(i + 1), '-l', str(i + 1), '-layout', str(pdf), '-'], capture_output=True, text=True).stdout
    texts.append(t)
out['blank_pages'] = [i + 1 for i, t in enumerate(texts) if len(re.sub(r'\s', '', t)) < 20 and i > 0]
# outline
def walk(items, depth=0, acc=None):
    acc = [] if acc is None else acc
    for it in items:
        if isinstance(it, list): walk(it, depth + 1, acc)
        else: acc.append((depth, it.title, r.get_destination_page_number(it) + 1))
    return acc
ol = walk(r.outline)
out['bookmarks_total'] = len(ol)
out['bookmarks_top_level'] = [t for d, t, p in ol if d == 0][:40]
# chapter openers: TOC page vs actual page that contains the chapter title in large type
bad = []
for c in book['chapters']:
    pg = pp['toc_pages'].get(c['id'])
    t = texts[pg - 1] if isinstance(pg, int) else ''
    if c['title'].split()[0] not in t: bad.append((c['id'], pg))
out['toc_chapter_page_mismatch'] = bad
# section page check: number + title start appears on the stated page
secbad = 0; checked = 0
for k, v in pp['toc_pages'].items():
    if not k.startswith('s') or not isinstance(v, int): continue
    num = k[1:]
    if num.count('.') != 1: continue
    checked += 1
    if num not in texts[v - 1]: secbad += 1
out['toc_sections_checked'] = checked; out['toc_section_page_mismatch'] = secbad
alltext = '\n'.join(texts)
pats = {'review-status': r'Waiting for Review|Pending Review|Awaiting (Academic )?Review|not reviewed|not approved for publication|v0\.1|PENDING|PLANNED|production record',
        'verify': r'VERIFY|\[TV\]|\[NV\]|\[gap\]|\[SOURCE\]', 'process': r'[Pp]rofessor|dossier|research phase|\bDRAWN\b', 'placeholder': r'fr\. missing|\[Source\]|TODO|TBD|\.\s+000\s*$'}
out['markers'] = {k: len(re.findall(p, alltext, flags=re.M)) for k, p in pats.items()}
# chapters present
out['chapters_found_in_text'] = sum(1 for c in book['chapters'] if c['title'] in alltext)
fonts = subprocess.run(['pdffonts', str(pdf)], capture_output=True, text=True).stdout
out['fonts_not_embedded'] = [l for l in fonts.splitlines()[2:] if ' no ' in l[50:60]]
links = sum(1 for p in r.pages for a in (p.get('/Annots') or []) if a.get_object().get('/Subtype') == '/Link')
out['link_annotations'] = links
eqs = len(re.findall(r'\(\d{1,2}\.\d{1,2}\)', alltext))
out['equation_numbers_in_text'] = eqs
print(json.dumps(out, indent=1, ensure_ascii=False))
json.dump(out, open(R / 'build/qa-pdf.json', 'w'), indent=1, ensure_ascii=False)
