import JM from './lib.js';
// صندوق طلب فارغ ينتظر فكرتك
MOTION.scene({ id: 'idea',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 1080, 700, P.acc, .16 + .06 * Math.sin(lt * 4));
    JM.vwords(ctx, t, 'والآن…', 'l5', 540, 560, { size: 76, color: P.mut });
    JM.vwords(ctx, t, 'ماذا عن', 'l5', 540, 720, { size: 104, color: P.paper, off: 1 });
    JM.vwords(ctx, t, 'فكرتك أنت؟', 'l5', 540, 890, { size: 136, color: P.acc, off: 3 });
    const k = at(lt, .1, .7, 'expoOut'), y = 1080 + (1 - k) * 160; X.save(); X.globalAlpha = k; X.shadowColor = 'rgba(217,119,87,.35)'; X.shadowBlur = 60; X.fillStyle = '#2A2927'; X.beginPath(); X.roundRect(110, y, 860, 190, 50); X.fill(); X.shadowColor = 'transparent'; X.strokeStyle = P.acc; X.lineWidth = 3; X.stroke();
    ctx.text(X, 'فكرتك هنا…', 890, y + 113, { family: 'body', weight: 400, size: 52, color: 'rgba(240,238,230,.45)', align: 'right' }); if (Math.floor(t * 2.5) % 2 === 0) { X.fillStyle = P.acc; X.fillRect(908, y + 62, 6, 66); }
    X.fillStyle = P.acc; X.beginPath(); X.arc(195, y + 95, 46, 0, 6.2832); X.fill(); X.strokeStyle = P.paper; X.lineWidth = 7; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(195, y + 115); X.lineTo(195, y + 77); X.moveTo(179, y + 92); X.lineTo(195, y + 75); X.lineTo(211, y + 92); X.stroke(); X.restore();
  } });
