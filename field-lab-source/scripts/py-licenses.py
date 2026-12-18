#!/usr/bin/env python3
"""G4.5-0 (D-CI1) Python licence check, the counterpart of scripts/licenses.mjs.

Every package pinned in pipeline/requirements.txt, and everything it depends on (installed metadata, found with
importlib.metadata), must carry a permissive licence on the allow-list. GPL/LGPL/AGPL and unknown licences fail:
the project keeps GPL/LGPL tools outside the repository. Run after `pip install -r pipeline/requirements.txt`.
Usage: python scripts/py-licenses.py [requirements.txt] [out.json]
"""
import json
import re
import sys
from importlib import metadata
from pathlib import Path

# Normalised (lower case, punctuation stripped) names of allowed licences.
ALLOWED = {
    'mit', 'mitlicense', 'mit0', 'bsd', 'bsdlicense', 'bsd2clause', 'bsd3clause', 'bsd2', 'bsd3', 'newbsd', 'simplifiedbsd',
    'apache2', 'apache20', 'apachelicense20', 'apachesoftwarelicense', 'apachelicenseversion20', 'apachelicensev20',
    # MIT-CMU (Pillow) is the permissive HPND-style licence.
    'psf', 'psf2', 'psfl', 'pythonsoftwarefoundationlicense', 'psfl20', 'python201',
    'isc', 'isclicense', 'mitcmu', 'zlib', 'zlibpng', 'cc0', 'cc010', 'unlicense', 'hpnd', '0bsd', 'bsd0clause',
}
# SPDX ids and trove classifiers that mean the same, mapped to the normalised names above.
CLASSIFIERS = {
    'License :: OSI Approved :: MIT License': 'mit',
    'License :: OSI Approved :: BSD License': 'bsd',
    'License :: OSI Approved :: Apache Software License': 'apache2',
    'License :: OSI Approved :: Python Software Foundation License': 'psf',
    'License :: OSI Approved :: ISC License (ISCL)': 'isc',
    'License :: OSI Approved :: zlib/libpng License': 'zlib',
    'License :: CC0 1.0 Universal (CC0 1.0) Public Domain Dedication': 'cc0',
    'License :: OSI Approved :: The Unlicense (Unlicense)': 'unlicense',
}
COPYLEFT = re.compile(r'\b(a?l?gpl|gnu|lesser general|affero|general public)', re.I)
# "name==version" (name normalised) -> reason. Version-pinned owner approvals, like APPROVED in licenses.mjs,
# so an upgrade is checked again.
APPROVED = {
    'certifi==2026.11.20': 'Trusted-certificate bundle pulled in by pyproj (and pip-audit) in the external data pipeline; '
                           'never shipped to visitors. MPL-2.0 is file-level copyleft and puts no terms on our code or data. '
                           'Approved by the owner, G4.5-0 decision G45-0-L1, 2026-12-18.',
}


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def canon(name):
    return re.sub(r'[-_.]+', '-', name).lower()


def single_ok(lic):
    lic = lic.strip().strip('()')
    return norm(lic) in ALLOWED


def expr_ok(expr):
    """SPDX expression: OR needs one allowed side, AND needs both, WITH exceptions are not accepted."""
    e = expr.strip().strip('()').strip()
    if not e:
        return False
    if re.search(r'\sOR\s', e, re.I):
        return any(expr_ok(p) for p in re.split(r'\sOR\s', e, flags=re.I))
    if re.search(r'\sAND\s', e, re.I):
        return all(expr_ok(p) for p in re.split(r'\sAND\s', e, flags=re.I))
    return single_ok(e)


def licence_of(dist):
    """Returns (licence text, source). Checks License-Expression, then License (short), then classifiers."""
    md = dist.metadata
    expr = md.get('License-Expression')
    if expr:
        return expr, 'License-Expression'
    lic = (md.get('License') or '').strip()
    cls = [c for c in md.get_all('Classifier') or [] if c.startswith('License ::')]
    mapped = [CLASSIFIERS.get(c) or c.split('::')[-1].strip() for c in cls]
    # Free-text License fields such as "Dual License" say nothing checkable: when every trove classifier is a
    # known licence, the classifiers decide (python-dateutil, review of 18 Dec).
    if cls and all(CLASSIFIERS.get(c) for c in cls):
        return ' OR '.join(mapped) if len(set(mapped)) > 1 else mapped[0], 'Classifier'
    if lic and lic.upper() != 'UNKNOWN' and '\n' not in lic and len(lic) < 100:
        return lic, 'License'
    if mapped:
        return ' OR '.join(mapped) if len(set(mapped)) > 1 and all(CLASSIFIERS.get(c) for c in cls) else ' AND '.join(mapped), 'Classifier'
    if lic and '\n' in lic:  # long licence text: first line only for well-known texts
        head = lic[:300]
        if re.search(r'MIT License|Permission is hereby granted, free of charge', head, re.I):
            return 'MIT', 'License text'
        if re.search(r'Apache License\s+Version 2\.0', head, re.I):
            return 'Apache-2.0', 'License text'
        if re.search(r'Redistribution and use in source and binary forms', lic, re.I):
            return 'BSD-3-Clause', 'License text'
    return None, 'none'


def requirement_names(path):
    names = []
    for line in Path(path).read_text().splitlines():
        line = line.split('#')[0].strip()
        m = re.match(r'([A-Za-z0-9][A-Za-z0-9._-]*)', line)
        if m:
            names.append(m.group(1))
    return names


def closure(roots):
    """Pinned packages plus their installed runtime dependencies (extras and environment markers skipped when unmet)."""
    from importlib.metadata import PackageNotFoundError, distribution
    seen, rows, todo, missing = {}, [], list(roots), []
    while todo:
        n = canon(todo.pop())
        if n in seen:
            continue
        try:
            d = distribution(n)
        except PackageNotFoundError:
            missing.append(n)
            continue
        seen[n] = d
        for r in d.requires or []:
            if 'extra ==' in r or 'extra==' in r:
                continue
            m = re.match(r'([A-Za-z0-9][A-Za-z0-9._-]*)', r)
            if not m:
                continue
            if ';' in r:
                try:
                    from packaging.markers import Marker
                    if not Marker(r.split(';', 1)[1].strip()).evaluate():
                        continue
                except Exception:
                    pass
            todo.append(m.group(1))
    return seen, missing


def main():
    req = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parent.parent / 'pipeline' / 'requirements.txt')
    out = sys.argv[2] if len(sys.argv) > 2 else None
    pinned = {canon(n) for n in requirement_names(req)}
    dists, missing = closure(pinned)
    rows, blocked = [], []
    for n in sorted(dists):
        d = dists[n]
        lic, src = licence_of(d)
        ok = bool(lic) and expr_ok(lic) and not (COPYLEFT.search(lic) and not expr_ok(lic))
        status = 'allowed' if ok else ('approved' if f"{n}=={d.version}" in APPROVED else ('blocked' if lic else 'unknown'))
        rows.append({'package': f"{n}=={d.version}", 'license': lic, 'licence_from': src, 'pinned': n in pinned, 'status': status})
        if status in ('blocked', 'unknown'):
            blocked.append(rows[-1])
    for n in missing:
        rows.append({'package': n, 'license': None, 'licence_from': 'none', 'pinned': n in pinned, 'status': 'not installed'})
        if n in pinned:
            blocked.append(rows[-1])
    for r in rows:
        print(f"{r['status']:<10} {r['package']:<28} {r['license']}  [{r['licence_from']}]")
    if out:
        Path(out).write_text(json.dumps(rows, indent=1) + '\n')
    if blocked:
        print('\nFAIL: packages not on the allow-list and not approved by the owner (copyleft such as GPL, LGPL, AGPL, and unknown licences are never allowed):', file=sys.stderr)
        for r in blocked:
            print(f"  {r['package']}: {r['license'] or 'unknown licence'} ({r['status']})", file=sys.stderr)
        sys.exit(1)
    print(f"\nOK: {len(rows)} packages, on the allow-list or approved by the owner")


if __name__ == '__main__':
    main()
