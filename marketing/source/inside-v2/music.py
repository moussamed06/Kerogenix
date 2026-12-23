# python3 music.py i out.wav : seven different 30-second tunes, one per film (version 2).
# Each film has its own tempo, key, chords, groove and instruments. Written from code, no samples, so there are no rights to clear.
# Shared cues: a soft hit at 0 s, the tune from about 2.4 s, an ending chord at 26 s, a fade over the last half second.
import sys, numpy as np, wave
SR = 48000; DUR = 30.0; N = int(SR * DUR); ENDT = 26.0
i = int(sys.argv[1]); out = sys.argv[2]
rng = np.random.default_rng(100 + i)
mix = np.zeros(N); t_all = np.arange(N) / SR
def f(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=0.01, r=0.3, rel=0.05):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4))
    if r: e = e * np.exp(-t / r)
    tail = np.minimum(1, (n / SR - t) / rel); return e * tail
def add(t0, sig, g=1.0, pan=0.0):
    s = int(t0 * SR); e = min(N, s + len(sig))
    if e > s: mix[s:e] += g * sig[:e - s]
def tt(d): n = int(d * SR); return n, np.arange(n) / SR
# ---- instruments ----
def pad(ms, d):
    n, t = tt(d); s = sum(sum(np.sin(2*np.pi*f(m)*det*h*t)/h**1.7 for h in range(1, 6)) for m in ms for det in (1, 1.004))
    return s * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5) * 0.25
def epiano(m, d):
    n, t = tt(d + 0.6); fr = f(m); idx = 1.6 * np.exp(-t / 0.3)
    return np.sin(2*np.pi*fr*t + idx*np.sin(2*np.pi*fr*t)) * env(n, 0.003, 0.9, 0.2)
def pluck(m, d, decay=0.5):
    n, t = tt(d + 0.5); fr = f(m)
    return sum(np.sin(2*np.pi*fr*h*t) * np.exp(-t * (1/decay) * (1 + 0.8*h)) / h for h in range(1, 7)) * np.minimum(1, t/0.002)
def glock(m, d):
    n, t = tt(1.4); fr = f(m); return (np.sin(2*np.pi*fr*t) + 0.4*np.sin(2*np.pi*fr*2.76*t)*np.exp(-t/0.1)) * env(n, 0.001, 0.55, 0.2)
def celesta(m, d):
    n, t = tt(1.2); fr = f(m); return (np.sin(2*np.pi*fr*t) + 0.25*np.sin(2*np.pi*fr*4*t)*np.exp(-t/0.05)) * env(n, 0.002, 0.4, 0.2)
def pizz(m, d): return pluck(m, 0.25, 0.12)
def square(m, d):
    n, t = tt(d); fr = f(m); return sum(np.sin(2*np.pi*fr*h*t)/h for h in (1, 3, 5, 7)) * env(n, 0.003, 0.12, 0.02) * 0.7
def brass(m, d):
    n, t = tt(d + 0.1); fr = f(m); vib = 0.004*np.sin(2*np.pi*5.5*t)*np.minimum(1, t/0.3)
    bright = np.minimum(1, t/0.08)
    return sum(np.sin(2*np.pi*fr*h*(1+vib)*t) * (bright if h > 2 else 1) / h**1.4 for h in range(1, 9)) * env(n, 0.04, 0, 0.12) * 0.55
def mute(m, d):
    n, t = tt(d + 0.08); fr = f(m); return sum(np.sin(2*np.pi*fr*h*t)/h**2.2 for h in range(1, 7)) * env(n, 0.02, 0.6, 0.06) * 0.8
def felt(m, d):
    n, t = tt(d + 1.2); fr = f(m); return (np.sin(2*np.pi*fr*t) + 0.3*np.sin(4*np.pi*fr*t)*np.exp(-t/0.3) + 0.1*np.sin(6*np.pi*fr*t)*np.exp(-t/0.15)) * env(n, 0.006, 1.1, 0.3)
def strings(ms, d):
    n, t = tt(d); vib = 0.003*np.sin(2*np.pi*5*t)
    s = sum(sum(np.sin(2*np.pi*f(m)*h*(1+vib)*t)/h**1.3 for h in range(1, 7)) for m in ms)
    return s * np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 0.6) * 0.18
def bass(m, d, kind='sine'):
    n, t = tt(d); fr = f(m)
    if kind == 'saw': s = sum(np.sin(2*np.pi*fr*h*t)/h for h in range(1, 6)) * 0.6
    else: s = np.sin(2*np.pi*fr*t) + 0.25*np.sin(4*np.pi*fr*t)
    return s * env(n, 0.004, d * 0.9, 0.03)
# ---- drums ----
def kick(): n, t = tt(0.35); ph = 2*np.pi*np.cumsum(45 + 80*np.exp(-t/0.04)) / SR; return np.sin(ph) * np.exp(-t/0.12)
def noise(d, dec): n, t = tt(d); z = rng.standard_normal(n); return z, t, np.exp(-t/dec)
def hat(): z, t, e = noise(0.06, 0.012); return np.diff(z, prepend=0) * e * 0.35
def shaker(): z, t, e = noise(0.09, 0.03); return np.diff(z, prepend=0) * e * np.minimum(1, t/0.01) * 0.25
def snap(): z, t, e = noise(0.15, 0.03); return (np.diff(z, prepend=0) * 0.5 + 0.4*np.sin(2*np.pi*190*t)) * e
def clap():
    s = np.zeros(int(0.2*SR))
    for k, dt in enumerate((0, 0.012, 0.024)): z, t, e = noise(0.15, 0.04 if k == 2 else 0.008); a = int(dt*SR); s[a:a+len(z)] += (np.diff(z, prepend=0)*e)[:len(s)-a]
    return s * 0.6
def tom(m=45): n, t = tt(0.4); return np.sin(2*np.pi*f(m)*(1+0.3*np.exp(-t/0.05))*t) * np.exp(-t/0.18)
def tamb(): z, t, e = noise(0.12, 0.05); return np.diff(np.diff(z, prepend=0), prepend=0) * e * 0.12

SONGS = [
  # 0 oil journey: an adventure on the road, C major, glockenspiel and plucked strings over a walking bass
  dict(bpm=112, root=60, prog=[[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], lead=glock, lead2=pluck, bassk='sine', walk=True,
       drums=dict(kick=[0, 2], snap=[1, 3], shaker='8'), padg=0.5),
  # 1 geology book: calm study groove, F major sevenths on electric piano
  dict(bpm=116, root=53, prog=[[0, 4, 7, 11], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]], lead=brass, chords=epiano, bassk='saw', pulse=True,
       drums=dict(kick=[0, 1, 2, 3], clap=[1, 3], hat='16', tom=[3.5, 3.75]), padg=0.25),
  # 2 calculators: quick sixteenth-note arpeggios, A minor, tight beat
  dict(bpm=128, root=57, prog=[[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]], arp=square, lead=square, bassk='saw',
       drums=dict(kick=[0, 1, 2, 3], hat='16', snap=[1, 3]), padg=0.3),
  # 3 flashcards: playful pizzicato and celesta, G major
  dict(bpm=104, root=55, prog=[[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [2, 6, 9]], lead=celesta, chords=pizz, bassk='sine',
       drums=dict(kick=[0, 2], tamb=[1, 3, 3.5]), padg=0.35),
  # 4 career quiz: a curious, bouncy E minor with muted brass and claps
  dict(bpm=108, root=52, prog=[[0, 3, 7], [5, 9, 12], [0, 3, 7], [-1, 3, 6]], lead=mute, chords=pizz, bassk='saw', stacc=True,
       drums=dict(kick=[0, 1.5, 2, 3], clap=[1, 3], hat='16', tom=[3.5]), padg=0.25),
  # 5 countries: steady D major with brass stabs and a pulsing bass
  dict(bpm=124, root=50, prog=[[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], lead=brass, stabs=brass, bassk='saw', pulse=True,
       drums=dict(kick=[0, 1, 2, 3], clap=[1, 3], hat='16', tom=[3.5, 3.75]), padg=0.35),
  # 6 CO2 storage: slow and warm, E-flat major, felt piano over strings
  dict(bpm=76, root=51, prog=[[0, 4, 7], [-3, 0, 3], [-7, -4, 0], [-2, 2, 5]], lead=felt, arp=felt, swell=True, bassk='sine',
       drums=dict(shaker='4'), padg=0.5),
]
S = SONGS[i]; BEAT = 60 / S['bpm']; BAR = 4 * BEAT
FLEX = i in (1, 2, 4, 5)
START = BAR if FLEX else 2.4  # flex films: the hook is one bar, the scene drops on bar 2
if FLEX: ENDT = round(26 / BAR) * BAR  # and the ending lands on a downbeat
nbars = int(np.ceil(DUR / BAR)) + 1
scale = [0, 2, 4, 5, 7, 9, 11] if S['root'] in (60, 53, 55, 50, 51) else [0, 2, 3, 5, 7, 8, 10]
def snapm(m):  # nearest note of the key
    r = (m - S['root']) % 12; best = min(scale, key=lambda s: min(abs(s - r), 12 - abs(s - r))); return m - r + best
# melody: a motif from chord tones and steps, varied every other bar, quiet in the opening and gone at the ending
rhythms = [[0, 1, 1.5, 2, 3], [0, 0.5, 1, 2, 2.5, 3], [0, 1.5, 2, 3.5], [0, 1, 2, 2.5, 3, 3.5]]
motif_r = rhythms[i % 4]; motif2_r = rhythms[(i + 1) % 4]
for b in range(nbars):
    t0 = b * BAR; ch = S['prog'][b % len(S['prog'])]; base = S['root'] + ch[0]
    if t0 > ENDT: break
    on = t0 >= START - 0.01
    # pads or strings
    ms = [S['root'] + c for c in ch]
    if S.get('swell'): add(t0, strings([m - 12 for m in ms] + [ms[0]], BAR + 0.6), 0.9 * S['padg'])
    else: add(t0, pad(ms, BAR + 0.3), 0.18 * S['padg'])
    # bass
    if S.get('walk'):
        for k, off in enumerate([0, 7, 12, 7]): add(t0 + k*BEAT, bass(base - 12 + off if off != 12 else base, BEAT*0.9), 0.32)
    elif S.get('pulse'):
        for k in range(8): add(t0 + k*BEAT/2, bass(base - 12, BEAT*0.42, 'saw'), 0.26)
    elif S.get('stacc'):
        for k in (0, 0.75, 1.5, 2.5, 3): add(t0 + k*BEAT, bass(base - 12 + (7 if k == 2.5 else 0), BEAT*0.3, 'saw'), 0.3)
    else:
        for k in (0, 2): add(t0 + k*BEAT, bass(base - 12, BEAT*1.8, S['bassk']), 0.3)
    if not on: continue
    # chords / arpeggios / stabs
    if 'chords' in S:
        for k in (0.5, 1.5, 2.5, 3.5) if S['chords'] is not epiano else (0, 1.5, 3):
            for m in ms: add(t0 + k*BEAT, S['chords'](m, BEAT*0.8), 0.09)
    if 'arp' in S:
        step = BEAT/4 if S['arp'] is square else BEAT/2
        seq = ms + [ms[0] + 12] + ms[::-1][1:]
        for k in range(int(BAR / step)): add(t0 + k*step, S['arp'](seq[k % len(seq)] + 12 if S['arp'] is square else seq[k % len(seq)], step*1.6), 0.10 if S['arp'] is square else 0.12)
    if 'stabs' in S:
        for k in (0, 2.5):
            for m in ms: add(t0 + k*BEAT, S['stabs'](m, BEAT*0.35), 0.07)
    # melody
    rr = motif_r if b % 2 == 0 else motif2_r
    if b % 4 != 3 or i == 6:
        for n_, k in enumerate(rr):
            tone = ch[(n_ + b) % len(ch)] + (12 if n_ == len(rr) - 1 and b % 2 else 0)
            m = snapm(S['root'] + 12 + tone + (2 if n_ % 3 == 1 else 0))
            d = (rr[n_ + 1] - k) if n_ + 1 < len(rr) else 4 - k
            add(t0 + k*BEAT, S['lead'](m, d*BEAT*0.95), 0.16)
            if 'lead2' in S: add(t0 + k*BEAT, S['lead2'](m - 12, d*BEAT), 0.06)
    # drums
    dr = S['drums']
    for k in dr.get('kick', []): add(t0 + k*BEAT, kick(), 0.42)
    for k in dr.get('snap', []): add(t0 + k*BEAT, snap(), 0.16)
    for k in dr.get('clap', []): add(t0 + k*BEAT, clap(), 0.2)
    for k in dr.get('tom', []): add(t0 + k*BEAT, tom(), 0.25)
    for k in dr.get('tamb', []): add(t0 + k*BEAT, tamb(), 0.5)
    if dr.get('hat') == '8':
        for k in range(8): add(t0 + k*BEAT/2, hat(), 0.5 if k % 2 else 0.3)
    if dr.get('hat') == '16':
        for k in range(16): add(t0 + k*BEAT/4, hat(), 0.4 if k % 4 == 2 else 0.22)
    if dr.get('shaker') == '8':
        for k in range(8): add(t0 + k*BEAT/2, shaker(), 0.6 if k % 2 else 0.35)
    if dr.get('shaker') == '4':
        for k in range(4): add(t0 + k*BEAT + BEAT/2, shaker(), 0.35)
# opening hit and ending chord in the film's own key
n, t = tt(2.4); add(0, sum(np.sin(2*np.pi*f(S['root'] - 12 + c)*t) for c in (0, 12, 19)) * env(n, 0.004, 0.7, 0.2), 0.14)
add(0, kick(), 0.3)
if FLEX:  # flex films: a noise riser into the drop on bar 2, crashes on the drop and on the ending
    n, t = tt(BAR * 0.9); z = rng.standard_normal(n); add(BAR * 0.1, np.diff(z, prepend=0) * (t / t[-1]) ** 3 * 0.25, 1.0)
    for tc in (BAR, ENDT): z, t, e = noise(1.5, 0.5); add(tc, np.diff(z, prepend=0) * e * 0.15, 1.0); add(tc, kick(), 0.3)
fin = [S['root'] - 12, S['root']] + [S['root'] + c for c in S['prog'][0]]
add(ENDT, pad(fin, 4.0), 0.30); add(ENDT, sum((S['lead'](m + 12, 2.5) for m in [S['root'] + c for c in S['prog'][0]])), 0.09)
mix *= np.minimum(1, (DUR - t_all) / 0.5)
mix /= np.max(np.abs(mix)) * 1.12
st = np.stack([mix, np.roll(mix, 300) * 0.97], 1)
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
