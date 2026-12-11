#!/bin/sh
# Rebuild the shared content source from the legacy reviewed edition (one-time migration).
# After the migration has been accepted, edit content/chapters/*.html directly and do not rerun this.
set -e
cd "$(dirname "$0")/.."
python3 scripts/01_migrate_legacy.py "${1:-legacy/book-print-edition.reviewed-2026-11-28.html}" .
python3 scripts/02_editorial_ch22.py .
python3 scripts/03_renumber_reading_order.py .
python3 scripts/04_final_tidy.py .
python3 scripts/05_figure_consistency.py .
python3 scripts/audit_source.py "${1:-legacy/book-print-edition.reviewed-2026-11-28.html}" .
