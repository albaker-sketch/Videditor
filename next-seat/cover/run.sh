M=$(ls -d /root/.claude/plugins/synced/*/albaker-video/video-ad-editor/motion | head -1); H=$(cd "$(dirname "$0")" && pwd)
cd $M && CHROME=/usr/bin/google-chrome node render.js $H preview 0.5 1.5 | grep -iE "error|❌"
cd $H && ffmpeg -v error -y -i renders/preview/t0000.500.png -q:v 2 cover_1.jpg && ffmpeg -v error -y -i renders/preview/t0001.500.png -q:v 2 cover_2.jpg
