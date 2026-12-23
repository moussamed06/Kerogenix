"""Small copies of the landing pictures, for phones and tablets. python3 landing-source/small.py   (needs Pillow)

A picture costs width x height x 4 bytes once it is on screen, whatever the size of its file.
  name-p.webp    1200 x 2400  11.5 MB  ->  name-ps.webp   720 x 1440  4.1 MB   (a cheap phone's screen is 720 wide)
  name-2048.webp 2048 x 1152   9.4 MB  ->  name-ls.webp  1280 x 720   3.7 MB   (the same phone on its side)
  name-1.webp    parts of the drawing  ->  name-s.webp   half as wide and half as high, a quarter of the memory
Run it again after changing a picture in assets/home."""
import glob, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'home'))
def small(p):
    i = Image.open(p)
    if p.endswith('-p.webp'): size, out = (720, 1440), p[:-7] + '-ps.webp'
    elif p.endswith('-2048.webp'): size, out = (1280, 720), p[:-10] + '-ls.webp'
    else: size, out = (i.width // 2, i.height // 2), p[:-7] + '-s.webp'
    i.resize(size, Image.LANCZOS).save(out, quality=82, method=5)
    return os.path.getsize(out)
todo = [p for e in ('-p.webp', '-2048.webp', '-1.webp') for p in glob.glob('*' + e)]
with ThreadPoolExecutor(4) as t: print(len(todo), 'pictures,', sum(t.map(small, todo)) // 1024, 'KB')
