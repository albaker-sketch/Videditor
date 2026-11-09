import JM from './lib.js';
import { GRID } from './grid.js';
// الجرس: الساعة تدق والطلاب ينطفئون واحداً واحداً، ثم السؤال
MOTION.scene({ id: 'hook',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.navy);
    JM.glow(ctx, 960, 760, 900, P.navy2, 0.9);
    // موجات الجرس
    for (let i = 0; i < 3; i++) { const k = ctx.prog(t, 0.15 + i * 0.22, 1.6 + i * 0.22); if (k <= 0 || k >= 1) continue;
      X.save(); X.globalAlpha = (1 - k) * 0.7; X.strokeStyle = P.hi; X.lineWidth = 4; X.beginPath(); X.arc(960, 300, 60 + 420 * ctx.E.cubicOut(k), 0, 6.2832); X.stroke(); X.restore(); }
    // الساعة: بالوسط ثم تنتقل يمين عند السؤال
    const q1 = ctx.lineSpan('q1').s, mv = at(t, q1 - 0.5, q1 + 0.3, 'cubicInOut');
    const cx = ctx.lerp(960, 1620, mv), cy = ctx.lerp(300, 240, mv), R = ctx.lerp(150, 100, mv);
    const ck = at(t, 0.1, 0.6, 'expoOut');
    X.save(); X.globalAlpha = ck; X.translate(cx, cy);
    X.fillStyle = 'rgba(243,238,227,.06)'; X.beginPath(); X.arc(0, 0, R, 0, 6.2832); X.fill();
    X.strokeStyle = P.acc; X.lineWidth = 6; X.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; X.fillStyle = P.ink; X.fillRect(Math.cos(a) * R * 0.82 - 3, Math.sin(a) * R * 0.82 - 3, 6, 6); }
    const tick = Math.floor(Math.max(0, t - 1.0) / 0.5), frz = ctx.lineSpan('q2').e;
    const T = Math.min(t, frz);
    const sec = (Math.floor(Math.max(0, T - 1.0) / 0.5) % 60) / 60 * 6.2832 - Math.PI / 2;
    const min = (Math.max(0, T - 1.0) / 10) * 6.2832 * 0.75 - Math.PI / 2;
    X.strokeStyle = P.ink; X.lineCap = 'round'; X.lineWidth = 8; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.cos(min) * R * 0.55, Math.sin(min) * R * 0.55); X.stroke();
    X.strokeStyle = '#E07A93'; X.lineWidth = 3.5; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.cos(sec) * R * 0.78, Math.sin(sec) * R * 0.78); X.stroke();
    JM.diamond(X, 0, 0, 9, P.hi);
    X.restore();
    // الطلاب: يظهرون حيّين، ثم ينطفئون مع الدقات
    GRID.forEach((g, i) => {
      const k = at(t, 0.3 + i * 0.04, 0.7 + i * 0.04, 'expoOut');
      const order = [7, 2, 15, 10, 0, 13, 5, 16, 8, 3, 11, 17, 1, 6, 14, 9, 4, 12][i];
      const off = at(t, 1.6 + order * 0.5, 2.0 + order * 0.5, 'cubicOut');
      const col = off > 0.5 ? 'rgba(141,147,166,.35)' : (i % 3 === 0 ? P.hi : (i % 3 === 1 ? '#E8A9B6' : P.ink));
      const slump = off * 14;
      X.fillStyle = 'rgba(243,238,227,.08)'; X.fillRect(g.x - 62, g.y + 50, 124, 10);
      JM.student(X, g.x, g.y + slump, 100, col, 0, k);
    });
    // النص
    const w0 = ctx.wordTime('q1', 0), w2 = ctx.wordTime('q1', 2), out = ctx.lineSpan('q2').e + 0.1;
    const k45 = at(t, w0.s - 0.1, w0.s + 0.35, 'expoOut') * (1 - at(t, out, out + 0.3));
    if (k45 > 0) { ctx.text(X, '45', 1150, 250, { family: 'num', weight: 900, size: 170, color: P.hi, dir: 'ltr', alpha: k45, align: 'center' }); }
    const kd = at(t, w2.s - 0.1, w2.s + 0.35, 'expoOut') * (1 - at(t, out, out + 0.3));
    if (kd > 0) ctx.text(X, 'دقيقة…', 830, 240, { family: 'display', weight: 900, size: 110, color: P.ink, alpha: kd });
    JM.vwords(ctx, t, 'كم دقيقة منها… يعيشها طلابك فعلاً؟', 'q2', 900, 420, { size: 74, out, hl: { 'فعلاً': P.hi } });
  } });
