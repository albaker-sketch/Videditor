import JM from './lib.js';
// «فيديوك الأول… يبدأ برسالة»: فقاعة رسالة فارغة ومؤشر ينتظره يكتب
MOTION.scene({ id: 'cta',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.acc); JM.glow(ctx, 540, 1000, 800, P.hi, .6);
    JM.vwords(ctx, t, 'فيديوك الأول…', 'l7', 540, 600, { size: 116, color: P.paper });
    JM.vwords(ctx, t, 'يبدأ برسالة', 'l7', 540, 780, { size: 116, color: P.dark, off: 2 });
    const w = ctx.wordTime('l7', 3), k = at(t, w.s - .1, w.s + .35, 'backOut');
    if (k > 0) { X.save(); X.translate(540, 1090 + 8 * Math.sin(lt * 3)); X.scale(k, k); X.shadowColor = 'rgba(31,30,29,.3)'; X.shadowBlur = 60; X.shadowOffsetY = 24; X.fillStyle = P.paper; X.beginPath(); X.roundRect(-390, -120, 780, 240, 80); X.fill(); X.beginPath(); X.moveTo(290, 100); X.lineTo(365, 185); X.lineTo(205, 110); X.closePath(); X.fill(); X.shadowColor = 'transparent';
      if (Math.floor((t - w.s) * 2.4) % 2 === 0) { X.fillStyle = P.acc; X.beginPath(); X.roundRect(300, -52, 9, 104, 4); X.fill(); }
      X.fillStyle = P.acc; X.beginPath(); X.arc(-285, 0, 58, 0, 6.2832); X.fill(); X.strokeStyle = P.paper; X.lineWidth = 9; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(-285, 25); X.lineTo(-285, -23); X.moveTo(-306, -4); X.lineTo(-285, -26); X.lineTo(-264, -4); X.stroke(); X.restore(); }
  } });
