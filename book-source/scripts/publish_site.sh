#!/bin/sh
# Rebuild both editions from content/ and refresh the book on the Kerogenix site (../book/, served at /book/).
set -e
cd "$(dirname "$0")/.."
python3 scripts/build.py
python3 scripts/qa_pdf.py >/dev/null && python3 scripts/qa_parity.py | tail -1 && python3 scripts/test_html.py
rm -rf ../book && cp -r dist/html ../book
python3 ../tools/seo.py   # canonical, share tags, JSON-LD and sitemap for the rebuilt book
echo "../book/ updated — commit and push to redeploy Kerogenix"
