#!/bin/sh
# Rebuild the editions from content/ and refresh the book on the Kerogenix site:
# English (PDF + HTML) -> ../book/ (served at /book/); French and Arabic (HTML only) -> ../fr/book/ and ../ar/book/.
set -e
cd "$(dirname "$0")/.."
python3 scripts/build.py
python3 scripts/qa_pdf.py >/dev/null && python3 scripts/qa_parity.py | tail -1 && python3 scripts/test_html.py
rm -rf ../book && cp -r dist/html ../book
for lang in fr ar; do
  python3 scripts/build.py --html --lang=$lang
  rm -rf ../$lang/book && cp -r dist/html-$lang ../$lang/book
done
python3 scripts/site_search_data.py && python3 ../tools/build-data.py   # chapter titles for the site search
python3 ../tools/seo.py   # canonical, share tags, JSON-LD and sitemap for the rebuilt book
echo "../book/, ../fr/book/ and ../ar/book/ updated — commit and push to redeploy Kerogenix"
