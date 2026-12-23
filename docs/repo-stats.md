# Kerogenix repository statistics

Counted on 2026-12-23 at commit `4cadd7b` (199 commits), from the files tracked in git.

| Measure | Count |
|---|---|
| Files | 2,482 |
| Hand-maintained code, without HTML | 34,469 lines |
| All code files, with HTML and built files | 419,753 lines |
| Coding languages | 6 |
| Site languages | 5 |
| npm packages installed | 145 (24 direct, 121 indirect) |
| Python packages installed | 15 (7 direct, 8 indirect) |

## Files

715 files are code, including 335 HTML pages. The other 1,767 are data, media, fonts and documents.

| Type | Files |
|---|---|
| Compressed data (`.gz`) | 732 |
| Images (`.webp`, `.png`, `.jpg`) | 520 |
| JSON | 244 |
| Fonts (`.woff2`, `.ttf`) | 87 |
| Markdown | 81 |
| Other (CSV, text, video, well logs, PDF, configuration and similar) | 103 |
| **Total** | **1,767** |

This file is not included in the counts.

## Lines of code

Blank lines are excluded. Comments are included.

| Language | Files | Lines |
|---|---|---|
| TypeScript (`.ts`, `.tsx`) | 141 | 12,860 |
| Python | 85 | 10,662 |
| JavaScript (`.js`, `.mjs`) | 79 | 7,469 |
| CSS | 29 | 3,421 |
| Shell | 6 | 57 |
| **Code subtotal** | **340** | **34,469** |
| HTML source pages | 240 | 174,629 |
| Built, duplicated or bundled library files | 135 | 210,655 |
| **Total** | **715** | **419,753** |

The HTML is mostly page and book text, including translations. Source and built files were separated by folder, so that split is a close estimate.

## Languages

- **Coding:** TypeScript, JavaScript, Python, HTML, CSS, Shell
- **Site:** English, Arabic, French, Spanish, German

## Libraries

The packages listed first are the ones the project asks for. The ones they bring in are counted under [Indirect packages](#indirect-packages).

### npm: 24 direct packages

| Use | Packages |
|---|---|
| Interface and 3D | `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei` |
| Build and test | `typescript`, `vite`, `vitest`, `@vitejs/plugin-react` |
| Types | `@types/node`, `@types/react`, `@types/react-dom`, `@types/three` |
| Book | `mathjax-full`, `geist`, `@fontsource/cormorant-garamond`, `@fontsource/ibm-plex-mono`, `@fontsource/inter`, `@fontsource/noto-sans`, `@fontsource/source-serif-4` |
| Physics prototype only | `@dimforge/rapier3d-compat`, `@dimforge/rapier3d-deterministic-compat`, `@dimforge/rapier3d-simd-compat`, `cannon-es` |

### Python: 9 pinned packages

From `field-lab-source/pipeline/requirements.txt`.

| Use | Packages |
|---|---|
| Used directly | `numpy`, `pandas`, `scipy`, `pyproj`, `lasio`, `openpyxl`, `pytest` |
| Supporting | `certifi`, `et-xmlfile` |

### Indirect packages

These are installed automatically because another package needs them. Each package is counted once in the totals, even when several projects use it.

| | Direct | Indirect | Total installed |
|---|---|---|---|
| npm | 24 | 121 | 145 |
| Python | 7 | 8 | 15 |
| **Total** | **31** | **129** | **160** |

npm packages by project. The rows overlap, so they add up to more than the total.

| Project | Direct | Indirect | Total installed |
|---|---|---|---|
| `field-lab-source` | 13 | 93 | 106 |
| `journey-source` | 6 | 43 | 49 |
| `engineering-source` | 9 | 39 | 48 |
| `book-source/tools` | 7 | 37 | 44 |
| `field-lab-source/prototypes/physics` | 5 | 16 | 21 |

- The npm numbers come from installing each project from its lockfile on 64-bit Linux. The lockfiles name 225 packages in all (201 indirect), because they also list versions for other systems such as Windows and macOS.
- The indirect Python packages are `certifi`, `et-xmlfile`, `iniconfig`, `packaging`, `pluggy`, `pygments`, `python-dateutil` and `tzdata`. The first two are pinned in the requirements file. The other six are not, so their versions can change.
- The tools in the next section are not included, because the repository has no lockfile or pinned list for them.

### Used outside those lists

- **Marketing videos:** GSAP, HyperFrames
- **Browser tests:** Playwright
- **Individual Python scripts:** include Pillow, Beautiful Soup, pypdf, pikepdf, qrcode, CoolProp, pyGPlates
