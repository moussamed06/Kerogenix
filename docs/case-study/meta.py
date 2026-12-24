"""python3 meta.py : writes title and author into both PDFs"""
import os, pypdf
H = os.path.dirname(os.path.abspath(__file__))
for d in ('', '-dark'):
    f = os.path.join(H, f'kerogenix-case-study{d}.pdf'); w = pypdf.PdfWriter(clone_from=f)
    w.add_metadata({'/Title': 'Kerogenix: where we stand. A case study', '/Author': 'Moussa Mohamed Sid’Ahmed'}); w.write(f)
