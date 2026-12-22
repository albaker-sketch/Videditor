#!/usr/bin/env python3
"""موسيقى تشويقية سينمائية مركّبة رياضياً (بلا عينات = بلا حقوق) ومتزامنة مع لحظات الفيلم،
ثم المكس النهائي: الصوت + الموسيقى (تنخفض تحت الكلام) + مؤثرات → renders/final.mp4
python3 score.py <motion-dir>"""
import sys, os, json, math, subprocess
import numpy as np
from scipy import signal
sys.path.insert(0, sys.argv[1]); import audio as A
P = os.path.dirname(os.path.abspath(__file__))
SR = A.SR
tl = json.load(open(os.path.join(P, 'timeline.json'), encoding='utf-8'))
DUR = float(tl['duration']); N = int(math.ceil((DUR + 1.5) * SR))
sc = {s['id']: s for s in tl['scenes']}
W = {v['id']: v for v in tl['vo']}
def wt(line, i): return W[line]['words'][i]['s']
rng = np.random.RandomState(3)
def T(d): return np.arange(int(d * SR)) / SR
def note(n): return 440.0 * 2 ** ((n - 69) / 12)          # MIDI → Hz
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def lp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return signal.sosfilt(signal.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi): return signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def saw(f, n, det=0.0):
    return A.polyblep_saw(f * (1 + det), n)
def supersaw(f, d, voices=5, spread=0.012):
    n = int(d * SR); return sum(saw(f, n, (k - voices // 2) * spread / voices) for k in range(voices)) / voices

S = {k: np.zeros(N) for k in ('drone', 'pad', 'ost', 'drum', 'hit', 'fx')}
key = 62  # D

t_burst, t_boom = sc['burst']['start'], wt('l2', 3)
t_gal, t_rev, t_inv, t_cta, t_end = sc['gallery']['start'], sc['reveal']['start'], sc['invite']['start'], sc['cta']['start'], sc['end']['start']
t_claude = wt('l4', 7)

# ── 1) درون منخفض طوال الفيلم (يفتح ويقفل) ──
d = T(DUR + 1); dr = 0.55 * np.sin(2 * np.pi * note(key - 36) * d) + 0.35 * lp(supersaw(note(key - 24), DUR + 1, 3, 0.006), 220)
env = np.interp(d, [0, 1.5, t_boom, t_boom + 0.2, t_rev, t_rev + 0.5, t_claude, t_inv, t_end, DUR + 1], [0, .7, .9, .5, .5, 1.0, 1.0, .55, .6, 0])
S['drone'][:len(dr)] += dr * env

# ── 2) باد وتريات: موتر بالبداية، ثم تقدّم ملحمي i–VI–III–VII ──
def chord_pad(notes, at, d, g=1.0, cut=1800, att=0.6):
    n = int(d * SR); x = sum(supersaw(note(m), d, 5, 0.018) for m in notes) / len(notes)
    e = np.minimum(1, np.arange(n) / (att * SR)) * np.minimum(1, (n - np.arange(n)) / (0.5 * SR))
    put(S['pad'], lp(x, cut) * e, at, g)
put_pad = chord_pad
put_pad([key - 12, key - 9, key - 5, key + 3], 0.2, t_boom - 0.2, 0.55, 1200, 2.5)          # Dm(add9) قلق
prog = [[key - 12, key - 9, key - 5], [key - 16, key - 12, key - 9], [key - 19, key - 15, key - 12], [key - 14, key - 10, key - 7]]  # Dm Bb F C
bar = 60 / 100 * 4
def run_prog(a, b, g, cut):
    t = a; i = 0
    while t < b - 0.3:
        dd = min(bar, b - t); put_pad(prog[i % 4] + [prog[i % 4][0] + 12], t, dd + 0.4, g, cut, 0.25); t += bar; i += 1
run_prog(t_boom, t_rev, 0.5, 2400)
run_prog(t_inv, t_end + 2.5, 0.6, 3400)

# ── 3) أوستيناتو (نبض ستاكاتو 16th) يبني الحماس ──
step = 60 / 100 / 4
pat = [0, 0, 12, 0, 3, 0, 10, 0, 0, 0, 12, 0, 7, 0, 5, 3]
def ostinato(a, b, g, root_seq=None):
    t, k = a, 0
    while t < b:
        bi = int((t - a) / bar); root = (root_seq or [0])[bi % len(root_seq or [0])]
        f = note(key - 12 + root + pat[k % 16]); n = int(0.16 * SR)
        x = (saw(f, n) * 0.6 + saw(f * 2.0, n, 0.003) * 0.3) * np.exp(-np.arange(n) / (0.045 * SR))
        put(S['ost'], lp(x, 2600 + 1500 * ((t - a) / max(1, b - a))), t, g); t += step; k += 1
ostinato(t_boom + 0.4, t_rev - 0.05, 0.5, [0, -4, -7, -2])
ostinato(t_inv + 0.2, t_end, 0.55, [0, -4, -7, -2])

# ── 4) طبول: نبضة قلب بالبداية، ثم كيك وتوم سينمائي ──
def kick(g=1.0, f0=55, dec=0.35):
    n = int(0.6 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (f0 * tt + 90 * 0.03 * (1 - np.exp(-tt / 0.03)))) * np.exp(-tt / dec) * g
def tom(f=90): n = int(0.5 * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * f * tt * (1 - 0.3 * tt)) * np.exp(-tt / 0.18) + 0.25 * bp(rng.randn(n), 200, 2000) * np.exp(-tt / 0.06))
def hat(): n = int(0.08 * SR); return hp(rng.randn(n), 7000) * np.exp(-np.arange(n) / (0.015 * SR))
t = 0.8
while t < t_boom - 0.2: put(S['drum'], kick(0.55, 48, 0.25), t); put(S['drum'], kick(0.35, 48, 0.2), t + 0.22); t += 0.95   # نبضة قلب
beat = 60 / 100
def drums(a, b, g, toms=True):
    t, i = a, 0
    while t < b - 0.05:
        if i % 2 == 0: put(S['drum'], kick(0.9), t, g)
        if toms and i % 4 == 3: put(S['drum'], tom(80), t + beat / 2, 0.7 * g)
        put(S['drum'], hat(), t + beat / 2, 0.25 * g); t += beat; i += 1
drums(t_boom, t_rev - 0.05, 1.0)
t = t_rev + 0.9
while t < t_claude - 0.3: put(S['drum'], kick(0.6, 46, 0.3), t); put(S['drum'], kick(0.4, 46, 0.25), t + 0.24); t += 0.85
drums(t_inv, t_end, 1.0)

# ── 5) ضربات «براام» + رايزرات + تيار عكسي ──
def braam(d=2.6, g=1.0):
    n = int(d * SR); tt = np.arange(n) / SR
    x = sum(supersaw(note(m), d, 7, 0.02) for m in (key - 36, key - 24, key - 17, key - 12)) / 4
    out = A.sweep(x, 'lowpass', lambda s: 160 + 2400 * math.exp(-s / 0.35), 256)
    sub = np.sin(2 * np.pi * note(key - 36) * tt) * np.exp(-tt / 1.2)
    return (np.tanh(out * 2.4) * 0.8 + sub * 0.7) * np.exp(-tt / 1.1) * np.minimum(1, tt / 0.01) * g
def riser(d=2.0):
    n = int(d * SR); tt = np.arange(n) / SR; k = tt / d
    nz = A.sweep(rng.randn(n) * 0.5, 'lowpass', lambda s: 400 + 9000 * (s / d) ** 2, 512)
    tone = sum(np.sin(2 * np.pi * note(key + 12) * (1 + 0.5 * k ** 2) * tt * (1 + j * 0.003)) for j in range(3)) / 3
    return (nz * 0.7 + tone * 0.25) * k ** 2.2
for at, g in [(t_boom, 1.0), (t_claude, 1.0), (t_inv, 0.6), (t_end, 1.0)]:
    put(S['hit'], braam(3.2 if at == t_end else 2.4, g), at)
    put(S['hit'], A.reverb(np.stack([braam(1.0, 0.3)] * 2, 1), 2.8, 0.6)[:, 0][:int(3 * SR)], at)
for end, d in [(t_boom, 2.2), (t_rev, 1.6), (t_claude, 1.8), (t_end, 1.4)]:
    put(S['fx'], riser(d), end - d, 0.8)
# صمت درامي قبل «وهذا الفيديو…»: نطفي الطبقات المتحركة لحظة الكشف
gate = np.ones(N); tt = np.arange(N) / SR
for a, b in [(t_rev - 0.05, t_rev + 0.85)]:
    m = (tt >= a) & (tt < b); gate[m] = 0.0
for k in ('ost', 'drum', 'pad'): S[k] *= gate

# ── المكس ──
lv = {'drone': 0.55, 'pad': 0.42, 'ost': 0.34, 'drum': 0.62, 'hit': 0.7, 'fx': 0.38}
mus = sum(S[k] * lv[k] for k in S)
mus = hp(mus, 30); mus = np.tanh(mus * 1.1) / 1.1
st = np.stack([mus, mus], 1)
st[:, 0] += 0.06 * np.roll(S['ost'], int(0.012 * SR)); st[:, 1] += 0.06 * np.roll(S['ost'], int(0.019 * SR))
st = A.reverb(st, 1.6, 0.18)[:N]
env_out = np.clip((DUR + 1.0 - tt) / 1.6, 0, 1)[:, None]; st *= env_out

vo = A.read_wav(os.path.join(P, 'vo', 'vo_full.wav')); vo = np.concatenate([vo, np.zeros(max(0, N - len(vo)))])[:N]
ref = A.rms_db(vo[np.abs(vo) > 0.01])
ve = A.vo_envelope(vo)
duck = 1 - 0.55 * np.clip(ve, 0, 1)
st = st / (np.sqrt(np.mean(st ** 2)) + 1e-9) * A.db(ref - 7) * duck[:, None]

sfx = np.zeros((N + 3 * SR, 2)); S2 = A.SFX(7)
cues = json.load(open(os.path.join(P, 'sfx.json'), encoding='utf-8'))
for c in cues:
    if c['type'] in ('riser', 'boom'): continue       # الموسيقى فيها رايزر وبراام
    s, anc = S2.make(c['type'], dur=c.get('dur'), cps=c.get('cps'))
    at = A.resolve_at(c['at'], tl) - anc; i = max(0, int(at * SR)); j = min(len(sfx), i + len(s))
    sfx[i:j] += s[:j - i] * float(c.get('gain', 1)) * 0.6 * A.db(ref + 2)
mix = A.st(vo) + st + sfx[:N]
R = os.path.join(P, 'renders'); pre = os.path.join(R, 'mix_pre.wav'); out = os.path.join(R, 'mix.wav')
A.write_wav(pre, mix / np.max(np.abs(mix)) * 0.9)
A.write_wav(os.path.join(R, 'music_only.wav'), st / np.max(np.abs(st)) * 0.9)
A.loudnorm(pre, out, I=-14.0, TP=-1.5)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(R, 'video.mp4'), '-i', out, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', os.path.join(R, 'final.mp4')], check=True)
print('✅ final', A.measure(out))
