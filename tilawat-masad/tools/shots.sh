#!/bin/bash
# لقطات فحص: shots.sh <out_dir> t1 t2 ...
O=$1; shift; cd "$(dirname "$0")/../film"; mkdir -p $O
[ -n "$SKIP" ] || npx remotion bundle --out-dir $O/bundle >/dev/null 2>&1
for t in "$@"; do echo $t; done | xargs -P 2 -I{} sh -c 'f=$(python3 -c "print(round({}*30))"); npx remotion still '$O'/bundle TilawatMasad '$O'/{}.png --frame=$f --scale=0.4 --browser-executable=/opt/pw-browsers/chromium 2>&1 | grep -iE "error" | head -3'
python3 - $O "$@" <<P
import sys
from PIL import Image
o,ts=sys.argv[1],sys.argv[2:]
im=[Image.open(f"{o}/{t}.png").convert("RGB") for t in ts]; w,h=im[0].size; n=min(6,len(im)); r=-(-len(im)//n)
s=Image.new("RGB",(w*n,h*r))
for i,m in enumerate(im): s.paste(m,((i%n)*w,(i//n)*h))
s.thumbnail((2000,2000)); s.save(o+"/sheet.jpg",quality=88)
P
