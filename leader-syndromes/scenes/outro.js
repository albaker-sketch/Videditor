import JM from './lib.js';
import { SYN } from './data.js';
// الخلاصة: الملفات العشرة تنقلب من العنابي للذهبي
MOTION.scene({ id: 'outro', transition: { type: 'dip', dur: 0.6, color: '#120609' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx); JM.glow(ctx, 960, 400, 900, P.clay, 0.5);
    const o2 = ctx.lineSpan('o2').s;
    SYN.forEach((d, i) => {
      const col = i % 5, row = Math.floor(i / 5), x = 1640 - col * 320, y = 200 + row * 150;
      const k = at(lt, 0.1 + i * 0.07, 0.5 + i * 0.07, 'expoOut'); if (k <= 0) return;
      const f = at(t, o2 + 0.2 + i * 0.22, o2 + 0.55 + i * 0.22, 'cubicInOut');
      const sx = Math.abs(Math.cos(f * Math.PI)), gold = f > 0.5;
      X.save(); X.globalAlpha = k; X.translate(x, y); X.scale(Math.max(0.02, sx), 1);
      X.fillStyle = gold ? 'rgba(169,156,122,.9)' : 'rgba(106,37,55,.9)'; X.beginPath(); X.roundRect(-145, -55, 290, 110, 16); X.fill();
      X.strokeStyle = gold ? P.hi : JM.REJ; X.lineWidth = 2; X.stroke();
      ctx.text(X, d.name, 0, 14, { family: 'body', weight: 700, size: 32, color: gold ? P.bg : P.ink, maxWidth: 260 });
      X.restore();
    });
    JM.vwords(ctx, t, 'القائد المتزن… ليس بلا عيوب', 'o1', 960, 650, { size: 84 });
    JM.vwords(ctx, t, 'لكنه يعرف متلازمته… ويختار سلوكه البديل', 'o2', 960, 800, { size: 84, hl: { 'البديل': P.hi, 'سلوكه': P.hi } });
    JM.watermark(ctx, 0.5);
  } });
