#!/usr/bin/env python3
"""موسيقى متفائلة مركّبة (بلا حقوق) متزامنة مع الفيلم + مؤثرات + مكس → renders/final.mp4 · python3 score.py <motion-dir>"""
import sys, os, json, math, subprocess, numpy as np
from scipy import signal
sys.path.insert(0, sys.argv[1]); import audio as A
P = os.path.dirname(os.path.abspath(__file__)); SR = A.SR
tl = json.load(open(f'{P}/timeline.json')); D = tl['duration']; N = int(D * SR); S = {s['id']: s['start'] for s in tl['scenes']}; V = {v['id']: v['words'] for v in tl['vo']}
w = lambda l, i: V[l][i]['s']; rng = np.random.RandomState(5); hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def filt(x, f, kind='low', o=2): return signal.sosfilt(signal.butter(o, f, kind, fs=SR, output='sos'), x)
B = {k: np.zeros((N, 2)) for k in ('pad', 'keys', 'bass', 'drum', 'fx')}
def put(b, x, t, g=1, pan=0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    j = min(N, i + len(x)); x = x[:j - i] * g
    if x.ndim == 1: x = np.stack([x * math.sqrt((1 - pan) / 2) * 1.41, x * math.sqrt((1 + pan) / 2) * 1.41], 1)
    B[b][i:j] += x
def key(n, d=1.6, soft=1.0):                      # بيانو لبّاد ناعم
    t = np.arange(int(d * SR)) / SR; f = hz(n); x = sum(a * np.sin(2 * np.pi * f * m * t * (1 + 2e-4 * m * m)) * np.exp(-t * (2.0 + m * 1.5)) for m, a in ((1, 1), (2, .42 * soft), (3, .16 * soft), (4, .07 * soft)))
    return filt(x * np.minimum(1, t / .006), 3600) * np.minimum(1, (d - t) / .1)
def pad(ns, d, cut):
    n = int(d * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for c, s in ((0, -1), (1, 1)): o[:, c] = filt(sum(A.polyblep_saw(hz(m) * (1 + s * k * .0035), n, (k * .37 + m * .11) % 1) for m in ns for k in (0, 1, 2)) / (3 * len(ns)), cut)
    return o * (np.minimum(1, t / .45) * np.minimum(1, (d - t) / .5))[:, None]
def kick(): t = np.arange(int(.4 * SR)) / SR; return np.sin(2 * np.pi * (50 * t + 3.2 * (1 - np.exp(-t / .03)))) * np.exp(-t / .15)
def clap(): t = np.arange(int(.25 * SR)) / SR; return filt(rng.randn(len(t)), [900, 5000], 'band') * np.exp(-t / .06)
def hat(): t = np.arange(int(.07 * SR)) / SR; return filt(rng.randn(len(t)), 7500, 'high') * np.exp(-t / .016)
def rise(d): t = np.arange(int(d * SR)) / SR; return A.sweep(rng.randn(len(t)), 'lowpass', lambda s: 300 + 7500 * (s / d) ** 2, 512) * (t / d) ** 2.4
def hit(): t = np.arange(int(1.8 * SR)) / SR; return np.sin(2 * np.pi * (42 * t + 2.4 * (1 - np.exp(-t / .05)))) * np.exp(-t / .5) + .16 * filt(rng.randn(len(t)), 1800) * np.exp(-t / .22)
bt = 60 / 96; bar = 4 * bt; CH = [(50, [62, 66, 69]), (45, [61, 64, 69]), (47, [62, 66, 71]), (43, [62, 67, 71])]   # D A Bm G
# مقدمة: نوتات متفرقة مترددة على Bm
for i, (n, g) in enumerate([(71, .5), (74, .45), (69, .5), (66, .45), (71, .5)]): put('keys', key(n, 2.4, .6), .3 + i * .82, g, (-1) ** i * .25)
put('pad', pad([47, 54, 59, 62], S['wall'] + .5, 650), 0, .55)
def groove(a, b, lvl):
    k, t = 0, a
    while t < b - .05:
        root, tri = CH[k % 4]; d = min(bar, b - t); put('pad', pad([root] + tri, d + .5, 1300 + 700 * lvl), t, .55 + .2 * lvl)
        for s in range(8):
            tt = t + s * bt / 2
            if tt >= b: break
            put('keys', key(([*tri, tri[0] + 12, tri[2], tri[1], tri[0] + 12, tri[1]])[s], 1.1), tt, .34 + .1 * lvl, .35 * math.sin(s * 1.7))
            if lvl > .25: put('drum', hat(), tt + bt / 4, .16 * lvl)
        for q in range(4):
            tt = t + q * bt
            if tt >= b: break
            x = np.arange(int(bt * .9 * SR)) / SR; put('bass', filt(np.sin(2 * np.pi * hz(root - 12) * x) + .3 * np.sin(4 * np.pi * hz(root - 12) * x), 500) * np.exp(-x / .35) * np.minimum(1, x / .005), tt, .5 * min(1, .4 + lvl))
            if lvl > .5: put('drum', kick(), tt, .75)
            if lvl > .5 and q % 2: put('drum', clap(), tt, .22)
        t += bar; k += 1
groove(S['wall'], S['quotes'], .9); groove(S['quotes'], S['idea'], .3)
put('pad', pad([43, 55, 59, 62], S['seat'] - S['idea'] + .4, 1000), S['idea'], .7)
for i, n in enumerate([67, 71, 74]): put('keys', key(n, 2.2), S['idea'] + .1 + i * .7, .5)
groove(S['seat'], S['end'], 1.0)
put('pad', pad([38, 50, 57, 62, 66], D - S['end'], 1700), S['end'], .9); [put('keys', key(n, 3.2), S['end'] + i * .11, .5) for i, n in enumerate((62, 66, 69, 74, 78))]
for t, g in ((S['wall'], .8), (w('l3', 5), .6), (S['seat'], .7), (w('l7', 3), .8), (S['end'], .7)): put('fx', hit(), t, g)
for e, d in ((S['wall'], 1.5), (S['seat'], 1.6)): put('fx', rise(d), e - d, .3)
mus = sum(B[k] * g for k, g in dict(pad=.9, keys=.05, bass=0, drum=0, fx=0).items())   # أجواء فقط: بلا إيقاع ولا لحن; mus = np.tanh(A.reverb(mus, 1.7, .2)[:N] * .9)
mus *= np.clip((D - np.arange(N) / SR) / 1.6, 0, 1)[:, None]
vo = A.read_wav(f'{P}/vo/vo_full.wav')[:N]; vo = np.pad(vo, (0, N - len(vo))); ref = A.rms_db(vo[np.abs(vo) > .01]); duck = 1 - .35 * np.clip(A.vo_envelope(vo), 0, 1)
mus = mus / np.sqrt(np.mean(mus ** 2)) * A.db(ref - 27) * duck[:, None]
tt_ = np.arange(N) / SR; mus *= np.interp(tt_, [S['cta'] - .3, S['cta'], w('l7', 3) - .1, w('l7', 3) + .02], [1, .45, .45, 1])[:, None]   # نفسح لجملة «أرسل كلمة»
fx = np.zeros((N + 3 * SR, 2)); G = A.SFX(7)
q = [w('l4', i) - .22 for i in (0, 2, 4)]
C = [('pop', .15, .3), ('pop', .7, .35), ('swoosh-pass', S['wall'] + 1.2, .4), ('whoosh', S['wall'] + 3.0, .4), ('pop', S['wall'] + 3.8, .45), ('typing', S['formula'], .2), ('slide', w('l3', 2) + .4, .5), ('whoosh', w('l3', 2) + .55, .45), ('pop', w('l3', 4), .5), ('pop', w('l3', 5), .55), ('pop', w('l3', 5) + .5, .4)]
C += [('swoosh-pass', x + .15, .42) for x in q] + [('scratch', x + 1.1, .22) for x in q] + [('whoosh', S['idea'], .35), ('swoosh-pass', S['cta'] - .1, .2), ('pop', w('l7', 3), .6), ('pop', S['end'] + 1.0, .4)]
for k, t, g in C:
    s, an = G.make(k, **({'dur': .5} if k == 'typing' else {})); i = max(0, int((t - an) * SR)); j = min(len(fx), i + len(s)); fx[i:j] += s[:j - i] * g * A.db(ref - 7)
mus = mus * 0                                     # بلا موسيقى نهائياً (طلب المدرب)
m = A.st(vo) + fx[:N]; R = f'{P}/renders'; A.write_wav(f'{R}/pre.wav', m / np.max(np.abs(m)) * .9); A.write_wav(f'{R}/music.wav', mus)
A.loudnorm(f'{R}/pre.wav', f'{R}/mix.wav', I=-14, TP=-1.5)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{R}/video.mp4', '-i', f'{R}/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', f'{R}/final.mp4'], check=True)
print('OK', A.measure(f'{R}/mix.wav'), 'vo ref', round(ref, 1), 'peak', float(np.max(np.abs(mus))))
