#!/usr/bin/env python3
"""يقص الحوار حسب الخطة ويطلع:
   work/edit.mp4 (1920x1080 @30, صوت) · work/words.json (كلمات مصححة بتوقيت الفيديو المقصوص) · work/shots.json
   python3 make_edit.py <source.mp4> <whisper tr.json>"""
import sys, os, json, subprocess
SRC, TR = sys.argv[1], sys.argv[2]
P = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(P, 'work'); os.makedirs(W, exist_ok=True)

# مقاطع المصدر بالترتيب: الافتتاح (جملة «التدريب لا يكفي») ثم الحوار بدون التكرار والوقفة وكلمة «صحيح»
SEGS = [(27.25, 30.60), (0.00, 41.95), (43.15, 55.40), (57.28, 111.32)]
# لقطات المصدر: النوع + موضع الوجه (x بإحداثيات 1920)
SHOTS = [(0, 10.68, 'face', 1125), (10.68, 14.00, 'two', 0), (14.00, 40.72, 'face', 1140), (40.72, 58.48, 'wide', 0),
         (58.48, 70.12, 'face', 1140), (70.12, 72.64, 'two', 0), (72.64, 88.80, 'face', 1130), (88.80, 91.80, 'host', 886),
         (91.80, 98.36, 'face', 1130), (98.36, 101.56, 'two', 0), (101.56, 106.08, 'face', 1130), (106.08, 110.08, 'two', 0),
         (110.08, 112.1, 'face', 1095)]
# تصحيح التفريغ (حسب وقت بداية الكلمة بالمصدر)
FIX = {2.20: 'التدريب', 25.10: 'أهدافك', 25.94: 'واحد،', 26.14: 'اثنين،', 26.44: 'ثلاثة', 27.34: 'فالتدريب', 29.86: 'يكفي',
       41.76: 'وبتمكّن', 43.24: 'على', 43.50: 'أساس', 44.24: 'تتفرّغ', 49.66: 'العقل', 50.06: 'اللاواعي', 50.78: 'تفكّر',
       51.34: 'طاقة', 51.72: 'اللي', 52.82: 'تفكّر', 54.76: 'احتياجاته', 57.94: 'غير', 58.22: 'المتمكّن', 69.74: 'أصغر',
       75.80: 'الحضور', 91.76: 'تطوّر', 94.16: 'يستقلّ', 50.52: 'فأنت', 64.94: 'قائد', 66.36: 'معلم', 67.34: 'إداري',
       41.26: 'سلس', 11.36: 'تطبّق', 16.22: 'حريص', 98.66: 'مهاراتكم', 101.40: 'أخوي', 103.34: 'غيّر'}
DROP = {53.56}   # «في» مكررة قبل «مشاعره» نخليها — (فاضي: لا شي)
DROP = set()

r = json.load(open(TR, encoding='utf-8'))
words = [w for s in r['segments'] for w in s['words']]

def src2ed(t):
    off = 0.0
    for a, b in SEGS:
        if a - 1e-6 <= t <= b + 1e-6: return off + (t - a)
        off += b - a
    return None

out, off = [], 0.0
for si, (a, b) in enumerate(SEGS):
    for w in words:
        s, e = w['start'], w['end']
        if s >= a - 0.02 and s < b - 0.05:
            txt = FIX.get(round(s, 2), w['word'].strip())
            out.append({'w': txt, 's': round(off + max(0, s - a), 3), 'e': round(off + min(b, e) - a, 3), 'seg': si, 'src': round(s, 2)})
    off += b - a
total = round(off, 3)

shots, off = [], 0.0
for a, b in SEGS:
    for s0, s1, kind, fx in SHOTS:
        lo, hi = max(a, s0), min(b, s1)
        if hi - lo > 0.01: shots.append({'s': round(off + lo - a, 3), 'e': round(off + hi - a, 3), 'kind': kind, 'fx': fx})
    off += b - a

json.dump({'total': total, 'segs': SEGS, 'words': out}, open(os.path.join(W, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(shots, open(os.path.join(W, 'shots.json'), 'w'), indent=0)

# الفيديو: trim + concat مع تلاشي صوتي قصير جداً عند الوصلات
fc, n = [], len(SEGS)
for i, (a, b) in enumerate(SEGS):
    d = b - a
    fc.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,fps=30[v{i}]")
    fc.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={d-0.015:.3f}:d=0.015[a{i}]")
fc.append(''.join(f'[v{i}][a{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=1[v][a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-c:a', 'pcm_s16le', '-ar', '48000', os.path.join(W, 'edit.mov')], check=True)
print('total', total, 'words', len(out), 'shots', len(shots))
