import JM from './lib.js';
// الدعوة: تذكرة الورشة تنبني قطعة قطعة مع الصوت
function icon(X, k, x, y, col) {
  X.save(); X.translate(x, y); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = 5; X.lineCap = 'round'; X.lineJoin = 'round';
  if (k === 0) { X.beginPath(); X.roundRect(-26, -22, 52, 48, 8); X.stroke(); X.fillRect(-26, -22, 52, 12); X.fillRect(-14, -32, 5, 14); X.fillRect(9, -32, 5, 14); }
  if (k === 1) { X.beginPath(); X.moveTo(0, 30); X.bezierCurveTo(-34, -4, -26, -34, 0, -34); X.bezierCurveTo(26, -34, 34, -4, 0, 30); X.stroke(); X.beginPath(); X.arc(0, -12, 9, 0, 6.2832); X.fill(); }
  if (k === 2) { X.beginPath(); X.arc(0, -12, 13, 0, 6.2832); X.fill(); X.beginPath(); X.moveTo(-24, 28); X.quadraticCurveTo(-24, 4, 0, 4); X.quadraticCurveTo(24, 4, 24, 28); X.closePath(); X.fill(); }
  X.restore();
}
MOTION.scene({ id: 'invite', transition: { type: 'push', dur: 0.55, dir: 'up', ease: 'expoInOut' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.bg); JM.glow(ctx, 540, 900, 900, '#FFFFFF', 0.7);
    // «باكر!»
    const w0 = ctx.wordTime('l5', 0), kb = at(t, w0.s - 0.08, w0.s + 0.35, 'expoOut');
    if (kb > 0) { X.save(); X.translate(540, 300); X.rotate(-0.06); const z = 1.4 - 0.4 * kb; X.scale(z, z); X.globalAlpha = kb;
      X.fillStyle = P.acc; X.beginPath(); X.roundRect(-190, -95, 380, 150, 75); X.fill(); ctx.text(X, 'باكر!', 0, 22, { family: 'display', weight: 900, size: 96, color: P.paper }); X.restore(); }
    // التذكرة
    const kc = at(lt, 0.15, 0.8, 'expoOut'), cy = 470 + (1 - kc) * 400;
    X.save(); X.globalAlpha = kc; X.shadowColor = 'rgba(31,30,29,.18)'; X.shadowBlur = 60; X.shadowOffsetY = 24;
    X.fillStyle = P.paper; X.beginPath(); X.roundRect(80, cy, 920, 1080, 44); X.fill(); X.shadowColor = 'transparent';
    X.fillStyle = P.acc; X.beginPath(); X.roundRect(80, cy, 920, 14, [44, 44, 0, 0]); X.fill();
    // العنوان (مع «ورشة»)
    const w6 = ctx.wordTime('l6', 0), kt = at(t, w6.s - 0.1, w6.s + 0.4, 'expoOut');
    X.globalAlpha = kc;
    ctx.text(X, 'ورشة', 540, cy + 120, { family: 'body', weight: 700, size: 40, color: P.acc, alpha: kt });
    ctx.text(X, 'تصميم موشن جرافيك', 540, cy + 230, { family: 'display', weight: 900, size: 72, color: P.ink, alpha: kt });
    X.save(); X.globalAlpha = kc * kt; JM.withClaude(ctx, 'باستخدام', 540, cy + 350, 64, P.ink, P.acc); X.restore();
    // فاصل متقطع
    X.strokeStyle = 'rgba(31,30,29,.2)'; X.lineWidth = 3; X.setLineDash([14, 12]); X.beginPath(); X.moveTo(140, cy + 430); X.lineTo(940, cy + 430); X.stroke(); X.setLineDash([]);
    X.fillStyle = P.bg; X.beginPath(); X.arc(80, cy + 430, 30, 0, 6.2832); X.arc(1000, cy + 430, 30, 0, 6.2832); X.fill();
    // الصفوف
    const rows = [[0, 'الأربعاء  23 / 12 / 2026', ctx.wordTime('l5', 1).s], [1, 'مكتبة قطر الوطنية', ctx.wordTime('l5', 3).s], [2, 'المدرب: عبدالرحمن الباكر', ctx.wordTime('l6', 7).s]];
    rows.forEach(([k, s, ts], i) => { const kr = at(t, ts - 0.1, ts + 0.35, 'expoOut'); if (kr <= 0) return; const y = cy + 560 + i * 150;
      X.save(); X.globalAlpha = kc * kr; X.translate((1 - kr) * -60, 0);
      X.fillStyle = 'rgba(217,119,87,.12)'; X.beginPath(); X.arc(880, y - 16, 48, 0, 6.2832); X.fill(); icon(X, k, 880, y - 14, P.acc);
      ctx.text(X, s, 800, y, { family: 'display', weight: 800, size: 50, color: P.ink, align: 'right' }); X.restore(); });
    X.restore();
  } });
