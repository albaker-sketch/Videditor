#!/usr/bin/env python3
"""مكس الفيلم: صوت جاك ما (بدون موسيقى تحته) + موسيقى في البداية والنهاية + مؤثرات.
يستخدم مولّد الموسيقى والمؤثرات من محرّك السكل (audio.py) — كل الأصوات مركّبة رياضياً، بلا حقوق.
python3 mix.py <motion-dir>  →  renders/mix.wav"""
import sys, os, json, math, subprocess
import numpy as np
sys.path.insert(0, sys.argv[1]); import audio as A

P = os.path.dirname(os.path.abspath(__file__))
SR, DUR, VO_AT = A.SR, 72.0, 10.0
N = int(DUR * SR)

# ── الصوت ──
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(P, 'assets/jackma_voice_clean.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
vo1 = np.frombuffer(raw, np.float32).astype(np.float64)
vo = np.zeros(N); i = int(VO_AT * SR); vo[i:i + len(vo1)] = vo1[:N - i]
vo_ref = A.rms_db(vo[np.abs(vo) > 0.01])

# ── الموسيقى ──
tl = {'bpm': 90, 'beatsPerBar': 4, 'beatOffset': 0,
      'sections': [{'name': 'intro', 'start': 0, 'end': 41.2}, {'name': 'build', 'start': 41.2, 'end': 50.0},
                   {'name': 'break', 'start': 50.0, 'end': 63.0}, {'name': 'outro', 'start': 63.0, 'end': 72.0}]}
music = {'key': 'D', 'scale': 'minor', 'progression': [0, 5, 2, 6], 'top': {'hat': 12, 'pluck': 2}}
bed = A.build_bed(tl, music, DUR)[:N]
t = np.arange(N) / SR
env = np.ones(N)
env[(t >= 9.3) & (t < 10.2)] = np.cos((t[(t >= 9.3) & (t < 10.2)] - 9.3) / 0.9 * np.pi / 2) ** 2
env[(t >= 10.2) & (t < 40.7)] = 0
m = (t >= 40.7) & (t < 41.25); env[m] = ((t[m] - 40.7) / 0.55) ** 2
env[t >= 70.2] = np.clip((72.0 - t[t >= 70.2]) / 1.8, 0, 1) ** 1.5
bed = bed * env[:, None]
bed_rms = A.rms_db(bed[env > 0.99])
bed = bed * A.db(vo_ref - 3.5 - bed_rms)
bed[t < 10.2] *= A.db(4)                          # المقدمة أهدى، نرفعها شوي            # الموسيقى بمستوى قريب من الصوت (ما يتداخلون)

# ── المؤثرات ──
S = A.SFX(7)
cues = [('impact', 0.22, 1.0), ('boom', 0.22, 0.5), ('impact', 0.82, 0.7), ('impact', 1.22, 0.8),
        ('whoosh', 2.0, 0.35), ('whoosh', 2.8, 0.35), ('swoosh-pass', 4.2, 0.6), ('shimmer', 5.2, 0.45),
        ('swoosh-pass', 10.0, 0.35),
        ('scratch', 10.9, 0.5), ('scratch', 11.55, 0.5), ('scratch', 12.2, 0.5),
        ('typing', 13.2, 0.22), ('impact', 15.05, 0.45), ('slide', 17.1, 0.35),
        ('typing', 20.1, 0.18), ('typing', 24.9, 0.18), ('impact', 26.4, 0.4),
        ('slide', 29.0, 0.35), ('impact', 32.4, 0.4)] + \
       [('pop', 35.0 + 0.3 * k, 0.28) for k in range(10)] + \
       [('impact', 38.4, 0.5), ('riser', 41.2, 0.4), ('boom', 41.2, 0.9), ('glitch', 41.2, 0.3)] + \
       [('tick', 44.6 + 0.32 * k, 0.6) for k in range(7)] + \
       [('swoosh-pass', 50.0, 0.6), ('pop', 50.5, 0.5), ('pop', 53.0, 0.5), ('typing', 53.4, 0.25), ('pop', 55.6, 0.5),
        ('shimmer', 58.7, 0.7), ('swoosh-pass', 63.0, 0.45), ('boom', 64.7, 0.45), ('shimmer', 65.8, 0.5), ('shimmer', 68.2, 0.75)]
sfx = np.zeros((N + SR * 3, 2))
for kind, at, g in cues:
    kw = {'dur': 1.5} if kind == 'typing' else {}
    if kind == 'tick': kw['pitch'] = 1.0 + 0.08 * round((at - 44.6) / 0.32)
    s, anc = S.make(kind, **kw)
    j = int(round((at - anc) * SR)); j0 = max(0, j); s = s[j0 - j:]
    k = min(len(sfx), j0 + len(s)); sfx[j0:k] += s[:k - j0] * g * A.db(vo_ref + 2)
sfx = sfx[:N]

mix = A.st(vo) + bed + sfx
out = os.path.join(P, 'renders'); os.makedirs(out, exist_ok=True)
pre = os.path.join(out, 'mix_pre.wav'); A.write_wav(pre, mix / max(1e-9, np.max(np.abs(mix))) * 0.9)
A.loudnorm(pre, os.path.join(out, 'mix.wav'), I=-16.0, TP=-1.5)
print('✅', os.path.join(out, 'mix.wav'), A.measure(os.path.join(out, 'mix.wav')))
