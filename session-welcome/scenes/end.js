import JM from './lib.js'; import { name } from './parts.js';
MOTION.scene({ id: 'end', draw(t, lt, ctx) { const { X, P, at } = ctx, S = ctx.scene.start; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 900, 700, P.acc, .22 + .05 * Math.sin(lt * 3));
  JM.rise(ctx, t, 'بانتظارك يا ' + name(ctx), 540, 640, S + .1, { size: 110, color: P.hi, maxWidth: 940 });
  JM.rise(ctx, t, 'تصميم الموشن جرافيك', 540, 850, S + .35, { size: 74, weight: 900, color: P.paper }); JM.withClaude(ctx, 'باستخدام', 540, 970, 66, P.paper, P.acc, at(lt, .6, 1.1));
  ctx.text(X, 'مع عبدالرحمن الباكر', 540, 1085, { family: 'body', weight: 700, size: 48, color: P.hi, alpha: at(lt, .8, 1.3) });
  const h = at(lt, 1.1, 1.6, 'expoOut'); if (h > 0) { const id = '@aj_albaker', sz = 64; X.font = ctx.font('num', 700, sz); const w = X.measureText(id).width, x0 = 540 - (w + 86) / 2, y = 1270 + (1 - h) * 40;
    X.save(); X.globalAlpha = h; X.strokeStyle = P.hi; X.lineWidth = 6; X.beginPath(); X.roundRect(x0, y - 52, 60, 60, 17); X.stroke(); X.beginPath(); X.arc(x0 + 30, y - 22, 14, 0, 6.2832); X.stroke(); X.fillStyle = P.hi; X.beginPath(); X.arc(x0 + 46, y - 38, 4, 0, 6.2832); X.fill(); X.restore();
    ctx.text(X, id, x0 + 86, y, { family: 'num', weight: 700, size: sz, color: P.paper, dir: 'ltr', align: 'left', alpha: h }); } } });
