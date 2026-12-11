#!/bin/sh
# Rebuild both editions from content/ and refresh the deployed website folder (site/).
set -e
cd "$(dirname "$0")/.."
python3 scripts/build.py
python3 scripts/qa_pdf.py >/dev/null && python3 scripts/qa_parity.py | tail -1 && python3 scripts/test_html.py
rm -rf site && cp -r dist/html site
echo "site/ updated — commit and push to redeploy"
