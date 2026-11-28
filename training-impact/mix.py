#!/usr/bin/env python3
"""صوت الريل: كلام الحوار + مؤثرات هادئة تحت الكلام (بلا موسيقى ولا أجراس) → work/mix.wav"""
import sys, os, json, subprocess
import numpy as np
sys.path.insert(0, sys.argv[1]); import audio as A
P = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(P, 'work')
SR = A.SR; total = json.load(open(os.path.join(W, 'words.json')))['total']; DUR = total + 3.0; N = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(W, 'edit.mov'), '-vn', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
vo = np.zeros(N); v = np.frombuffer(raw, np.float32).astype(np.float64)[:N]; vo[:len(v)] = v
ref = A.rms_db(vo[np.abs(vo) > 0.01])
S = A.SFX(11); sfx = np.zeros((N + SR * 3, 2))
def put(kind, at, g, **kw):
    s, anc = S.make(kind, **kw); j = int(round((at - anc) * SR)); j0 = max(0, j); s = s[j0 - j:]; k = min(len(sfx), j0 + len(s))
    sfx[j0:k] += s[:k - j0] * g * A.db(ref - 6)
for tm in [13.4, 19.4, 35.3, 60.0, 69.75, 84.0, 92.6, 98.0, 111.55]: put('swoosh-pass', tm + 0.33, 0.45)
put('slide', 2.95, 0.4); put('whoosh', 3.6, 0.35)
for tm in [20.7, 30.6, 61.2, 90.95, 93.15]: put('whoosh', tm + 0.15, 0.25)
for tm in [9.43, 10.05, 11.75, 14.2, 16.93, 39.0, 40.95, 52.67, 53.49, 56.15, 56.91, 58.21, 59.43, 65.21, 66.63, 67.61, 68.87, 70.01,
           72.17, 73.65, 78.33, 79.71, 80.79, 81.83, 99.6, 104.3]: put('pop', tm, 0.3)
put('slide', 41.0, 0.3); put('whoosh', 89.5, 0.35); put('whoosh', 112.4, 0.3)
mix = A.st(vo) + sfx[:N]
pre = os.path.join(W, 'mix_pre.wav'); A.write_wav(pre, mix / np.max(np.abs(mix)) * 0.9)
A.loudnorm(pre, os.path.join(W, 'mix.wav'), I=-16.0, TP=-1.5)
print('✅ mix', A.measure(os.path.join(W, 'mix.wav')))
