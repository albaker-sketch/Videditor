import JM from './lib.js';
// كيف نقرأ المتلازمة: ثلاث خانات
const CARDS = [
  { w: 2, label: 'السلوك الظاهر', sub: 'ما يراه الفريق', col: P => P.ink, ic: 0 },
  { w: 4, label: 'الخطر القيادي', sub: 'ما يختبئ خلفه', col: () => JM.REJ, ic: 1 },
  { w: 6, label: 'السلوك البديل', sub: 'ما يعيد التوازن', col: P => P.hi, ic: 2 },
];
function icon(X, k, col) {
  X.save(); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = 9; X.lineCap = 'round'; X.lineJoin = 'round';
  if (k === 0) { X.beginPath(); X.ellipse(0, 0, 70, 42, 0, 0, 6.2832); X.stroke(); X.beginPath(); X.arc(0, 0, 20, 0, 6.2832); X.fill(); }
  if (k === 1) { X.beginPath(); X.moveTo(0, -62); X.lineTo(66, 52); X.lineTo(-66, 52); X.closePath(); X.stroke(); X.fillRect(-5, -22, 10, 40); X.fillRect(-5, 28, 10, 10); }
  if (k === 2) { X.beginPath(); X.moveTo(-50, 4); X.lineTo(-14, 40); X.lineTo(56, -38); X.stroke(); }
  X.restore();
}
MOTION.scene({ id: 'key', transition: { type: 'push', dur: 0.55, dir: 'rtl', ease: 'expoInOut' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx);
    ctx.text(X, 'كيف نقرأ المتلازمة؟', 960, 190, { family: 'display', weight: 900, size: 74, color: P.ink, alpha: at(lt, 0.1, 0.5) });
    JM.bar(X, 760, 1160, 240, at(lt, 0.3, 0.9, 'expoOut'), P.acc, 3, 0.6);
    const xs = [1440, 960, 480];
    CARDS.forEach((c, i) => {
      const s = ctx.wordTime('k1', c.w).s - 0.1, k = at(t, s, s + 0.5, 'expoOut'); if (k <= 0) return;
      const x = xs[i], y = 590, col = c.col(P);
      X.save(); X.globalAlpha = k; X.translate(x, y + (1 - k) * 60);
      X.fillStyle = i === 2 ? 'rgba(169,156,122,.14)' : 'rgba(243,238,227,.05)'; X.beginPath(); X.roundRect(-190, -210, 380, 420, 24); X.fill();
      X.fillStyle = col; X.fillRect(-190, -210, 380, 8);
      X.save(); X.translate(0, -60); icon(X, c.ic, col); X.restore();
      ctx.text(X, c.label, 0, 90, { family: 'display', weight: 900, size: 46, color: col });
      ctx.text(X, c.sub, 0, 150, { family: 'body', weight: 500, size: 32, color: P.mut });
      X.restore();
      if (i > 0) { const ka = at(t, s - 0.2, s + 0.3, 'cubicOut'); ctx.drawPath(X, [[xs[i - 1] - 205, 590], [x + 205, 590]], ka, { width: 5, color: P.acc, tip: { r: 7, color: P.acc } }); }
    });
    JM.watermark(ctx, 0.5);
  } });
