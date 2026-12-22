"""يحرّك حدود المشاهد لأول كلمة منطوقة بكل مشهد (الوقفة تبقى بآخر المشهد السابق)"""
import json
t = json.load(open('timeline.json', encoding='utf-8')); V = {v['id']: v for v in t['vo']}
sc = t['scenes']
for i in range(1, len(sc)):
    if sc[i]['lines']: s = V[sc[i]['lines'][0]]['words'][0]['s'] - 0.12
    else: s = V[sc[i - 1]['lines'][-1]]['words'][-1]['e'] + 0.45
    sc[i]['start'] = round(s, 3); sc[i - 1]['end'] = round(s, 3)
sc[-1]['end'] = round(sc[-1]['start'] + 3.0, 3); t['duration'] = sc[-1]['end']
for x in sc: print(f"{x['id']:8s} {x['start']:6.2f} → {x['end']:6.2f}")
json.dump(t, open('timeline.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
