import JM from './lib.js';
// رحلة الحصة: لقطة مستمرة، الكاميرا تنتقل من محطة لمحطة (يمين ← يسار)
const ST = [
  { line: 's1', title: 'التهيئة', text: 'تبدأ بتهيئة تشعل الفضول، وتفتح باب السؤال' },
  { line: 's2', title: 'العرض', text: 'ثم عرض يبني الفكرة، خطوة بعد خطوة' },
  { line: 's3', title: 'النشاط التفاعلي', text: 'ونشاط تفاعلي… يصير فيه الطالب صانعاً للتعلم' },
  { line: 's4', title: 'التقويم', text: 'وتقويم يكشف أثر التعلم… في كل لحظة' },
];
const GAP = 1500, PY = 800;

function bulb(ctx, X, t, s, P) {
  const k = ctx.at(t, ctx.wordTime(s, 2).s, ctx.wordTime(s, 2).s + 0.4, 'expoOut');
  if (k > 0) { for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36, r0 = 120, r1 = 120 + 60 * k; X.strokeStyle = P.acc; X.lineWidth = 6; X.lineCap = 'round'; X.globalAlpha = k; X.beginPath(); X.moveTo(Math.cos(a) * r0, -20 + Math.sin(a) * r0); X.lineTo(Math.cos(a) * r1, -20 + Math.sin(a) * r1); X.stroke(); } X.globalAlpha = 1; }
  JM.glow(ctx, 0, -20, 220, P.hi, 0.9 * k);
  X.fillStyle = k > 0.5 ? P.hi : 'rgba(16,27,51,.15)'; X.strokeStyle = P.navy; X.lineWidth = 6;
  X.beginPath(); X.arc(0, -20, 90, Math.PI * 0.8, Math.PI * 2.2); X.lineTo(36, 110); X.lineTo(-36, 110); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = P.navy; X.fillRect(-38, 116, 76, 14); X.fillRect(-30, 136, 60, 12);
  for (let i = 0; i < 3; i++) { const w = ctx.wordTime(s, 5 + Math.min(i, 1)); const q = ctx.at(t, w.s + i * 0.2, w.s + 0.35 + i * 0.2, 'expoOut'); if (q > 0) ctx.text(X, '؟', [-190, 190, 160][i], [-90, -110, 80][i] - 10 * Math.sin(t * 3 + i), { family: 'display', weight: 900, size: 80, color: P.bur, alpha: q }); }
}
function blocks(ctx, X, t, s, P) {
  for (let i = 0; i < 4; i++) {
    const w = ctx.wordTime(s, Math.min(3 + i, 6)); const k = ctx.at(t, w.s - 0.05, w.s + 0.35, 'expoOut'); if (k <= 0) continue;
    const x = 135 - i * 90, h = 70 + i * 55;
    X.fillStyle = i % 2 ? P.bur : P.navy; X.beginPath(); X.roundRect(x - 40, 140 - h - (1 - k) * 120, 80, h, 8); X.globalAlpha = k; X.fill(); X.globalAlpha = 1;
  }
  const kk = ctx.at(t, ctx.wordTime(s, 6).e, ctx.wordTime(s, 6).e + 0.4, 'expoOut');
  if (kk > 0) { JM.diamond(X, 135 - 3 * 90, 140 - 235 - 40, 18 * kk, P.acc); }
  X.fillStyle = P.navy; X.fillRect(-200, 140, 400, 6);
}
function activity(ctx, X, t, s, P) {
  const k = ctx.at(t, ctx.lineSpan(s).s, ctx.lineSpan(s).s + 0.5, 'expoOut');
  const rot = t * 1.2;
  X.save(); X.rotate(rot); X.strokeStyle = P.acc; X.lineWidth = 6; X.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a0 = i * 2.094 + 0.3, a1 = a0 + 1.4; X.beginPath(); X.arc(0, 0, 150, a0, a1); X.stroke();
    const ax = Math.cos(a1) * 150, ay = Math.sin(a1) * 150; X.save(); X.translate(ax, ay); X.rotate(a1 + Math.PI / 2); X.fillStyle = P.acc; X.beginPath(); X.moveTo(0, 0); X.lineTo(-14, -10); X.lineTo(-14, 10); X.closePath(); X.fill(); X.restore(); }
  X.restore();
  const w = ctx.wordTime(s, 5), rz = ctx.at(t, w.s - 0.1, w.s + 0.3, 'expoOut');
  [[0, -150], [130, 75], [-130, 75]].forEach(([x, y], i) => JM.student(X, x, y + 40, 100, [P.navy, P.bur, P.navy2][i], rz, k));
  JM.diamond(X, 0, 10, 16 * rz, P.acc);
}
function assess(ctx, X, t, s, P) {
  const sp = ctx.lineSpan(s), k = ctx.at(t, sp.s + 0.2, sp.e, 'cubicInOut');
  X.lineWidth = 22; X.lineCap = 'round'; X.strokeStyle = 'rgba(16,27,51,.12)'; X.beginPath(); X.arc(0, 0, 130, 0, 6.2832); X.stroke();
  X.strokeStyle = P.bur; X.beginPath(); X.arc(0, 0, 130, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); X.stroke();
  const ck = ctx.at(t, sp.e - 0.3, sp.e + 0.1, 'expoOut'); if (ck > 0) ctx.drawPath(X, [[-45, 0], [-12, 34], [50, -34]], ck, { width: 16, color: P.bur, cap: 'round', smooth: false });
  [[-230, -40], [230, -40], [-200, 120], [200, 120]].forEach(([x, y], i) => { const w = ctx.wordTime(s, Math.min(3 + i, 6)); const c = ctx.at(t, w.s, w.s + 0.3, 'expoOut'); if (c <= 0) return;
    X.save(); X.translate(x, y); X.scale(c, c); X.fillStyle = P.acc; X.beginPath(); X.arc(0, 0, 30, 0, 6.2832); X.fill();
    X.strokeStyle = P.cream; X.lineWidth = 6; X.beginPath(); X.moveTo(-12, 0); X.lineTo(-3, 10); X.lineTo(13, -9); X.stroke(); X.restore(); });
}
const ILL = [bulb, blocks, activity, assess];

MOTION.scene({ id: 'journey', transition: { type: 'zoom', dur: 0.5 },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.cream);
    // موضع الكاميرا: كل محطة تتمركز قبل سطرها بشوي
    let cam = 0;
    ST.forEach((st, i) => { if (i === 0) return; const s = ctx.lineSpan(st.line).s; cam = ctx.lerp(cam, i * GAP, at(t, s - 0.75, s + 0.15, 'cubicInOut')); });
    X.save(); X.translate(cam, 0);
    // الطريق
    const x0 = 960 + 300, x1 = 960 - 3 * GAP - 300;
    JM.bar(X, x1, x0, PY, 1, 'rgba(16,27,51,.12)', 6);
    JM.bar(X, 960 - cam - 120, x0, PY, 1, P.navy, 6);
    ST.forEach((st, i) => {
      const cx = 960 - i * GAP, sp = ctx.lineSpan(st.line), on = at(t, sp.s - 0.4, sp.s + 0.2, 'expoOut');
      // العقدة والرقم
      X.save(); X.translate(cx, PY); const r = 34 + 6 * on;
      X.fillStyle = on > 0.5 ? P.bur : P.cream; X.strokeStyle = P.navy; X.lineWidth = 5; X.beginPath(); X.arc(0, 0, r, 0, 6.2832); X.fill(); X.stroke();
      ctx.text(X, String(i + 1).padStart(2, '0'), 0, 13, { family: 'num', weight: 900, size: 34, color: on > 0.5 ? P.cream : P.navy, dir: 'ltr' });
      X.restore();
      // الرسم
      X.save(); X.translate(cx, 300); X.globalAlpha = 0.35 + 0.65 * on; ILL[i](ctx, X, t, st.line, P); X.restore();
      // العنوان + الجملة
      const tk = at(t, sp.s - 0.3, sp.s + 0.25, 'expoOut');
      ctx.text(X, st.title, cx, 600, { family: 'display', weight: 900, size: 104, color: P.navy, alpha: 0.25 + 0.75 * tk });
      JM.vwords(ctx, t, st.text, st.line, cx, 700, { family: 'body', weight: 700, size: 50, color: P.bur });
    });
    // المسافر الذهبي
    JM.diamond(X, 960 - cam - 120, PY, 14, P.acc);
    X.restore();
    // شريط تقدم المراحل
    ST.forEach((st, i) => { const x = 1060 - i * 66, cur = Math.round(cam / GAP) === i; JM.diamond(X, x, 960, cur ? 11 : 7, cur ? P.bur : 'rgba(16,27,51,.3)'); });
  } });
