#!/usr/bin/env python3
"""Put a translation in place: python3 scripts/words.py fr fr.json   (fr.json: number of the text in site/words.en.json -> translation)
Texts of the 3D journey go to src/lang/, texts of the pages alone to site/. Fails when a text is missing."""
import json, pathlib, sys
src = pathlib.Path(__file__).resolve().parent.parent; lang, file = sys.argv[1:3]
en = json.loads((src / 'site/words.en.json').read_text()); new = json.loads(pathlib.Path(file).read_text()); n = len(en['journey'])
all_ = en['journey'] + en['page']; lost = [t for i, t in enumerate(all_) if not new.get(str(i))]
if lost: sys.exit(f'{len(lost)} texts missing: {lost[:5]}')
for path, part, k in ((f'src/lang/{lang}.json', en['journey'], 0), (f'site/words.{lang}.json', en['page'], n)):
    (src / path).parent.mkdir(exist_ok=True); (src / path).write_text(json.dumps({t: new[str(k + i)].strip() for i, t in enumerate(part)}, ensure_ascii=False, indent=1) + '\n')
print(lang, len(all_), 'texts')
