#!/bin/bash
# نسخة باسم متدرب: bash make.sh "آمنة" amna   → renders/final_amna.mp4 (يعيد رسم المشاهد اللي فيها الاسم فقط)
set -e; H=$(cd "$(dirname "$0")" && pwd); cd "$H"; M=$(ls -d /root/.claude/plugins/synced/*/albaker-video/video-ad-editor/motion | head -1)
mkdir -p vo renders; python3 - "$1" <<'PY'
import json,os,sys
p=json.load(open('project.json')); old=p.get('trainee'); p['trainee']=sys.argv[1]; json.dump(p,open('project.json','w'),ensure_ascii=False,indent=1)
if old!=sys.argv[1] and os.path.isdir('renders/frames'):
    for s in json.load(open('timeline.json'))['scenes']:
        if s['id'] in ('hello','done','reveal','end'):
            for i in range(int((s['start']-.6)*60),int((s['end']+.6)*60)+1):
                f=f'renders/frames/f_{i:06d}.jpg'
                if os.path.exists(f): os.remove(f)
PY
python3 build_voice.py >/dev/null; (cd "$M" && CHROME=/usr/bin/google-chrome node render.js "$H" all > "$H/renders/render.log" 2>&1); python3 score.py "$M" "$H/renders/final_$2.mp4"
