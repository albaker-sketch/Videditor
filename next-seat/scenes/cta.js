import JM from './lib.js';
// «أرسل كلمة: مقعدي» كرسالة تنرسل
MOTION.scene({ id: 'cta',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.acc); JM.glow(ctx, 540, 900, 800, P.hi, .6);
    JM.vwords(ctx, t, 'أرسل كلمة', 'l7', 540, 640, { size: 120, color: P.paper });
    const w = ctx.wordTime('l7', 2), k = at(t, w.s - .1, w.s + .32, 'backOut'), up = at(t, w.e + .05, w.e + .35, 'cubicOut');
    if (k > 0) { X.save(); X.translate(540, 940 - 14 * up); X.scale(k, k); X.shadowColor = 'rgba(31,30,29,.3)'; X.shadowBlur = 60; X.shadowOffsetY = 24; X.fillStyle = P.dark; X.beginPath(); X.roundRect(-390, -150, 780, 290, 80); X.fill(); X.beginPath(); X.moveTo(-300, 120); X.lineTo(-370, 205); X.lineTo(-215, 130); X.closePath(); X.fill(); X.shadowColor = 'transparent';
      ctx.text(X, 'مقعدي', 0, 48, { family: 'display', weight: 900, size: 170, color: P.paper }); X.restore();
      X.save(); X.globalAlpha = up; X.strokeStyle = P.paper; X.lineWidth = 10; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(230, 1190); X.lineTo(254, 1216); X.lineTo(304, 1158); X.moveTo(272, 1204); X.lineTo(284, 1216); X.lineTo(334, 1158); X.stroke(); X.restore(); }
  } });
