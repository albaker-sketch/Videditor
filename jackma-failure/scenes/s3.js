import JM from './lib.js';
// القصة بصوت جاك ما (الصوت يبدأ عند 10.0 ث). صورته يمين، الرسوم يسار، الترجمة تحت.
const V = 10.0;                     // بداية الصوت بالفيلم
const SEG = { A: [10.0, 13.0], B: [13.0, 17.0], C: [17.0, 19.9], D: [19.9, 28.9], E: [28.9, 34.7], F: [34.7, 41.2] };
const SUBS = [
  { s: 10.0, e: 12.95, text: 'هل تعلم؟ رسبت في امتحان الجامعة 3 مرات', hl: ['3', 'مرات'] },
  { s: 13.0, e: 14.9, text: 'تقدّمت لـ 30 وظيفة…', hl: ['30', 'وظيفة'] },
  { s: 14.9, e: 16.95, text: '…ورُفضت', hl: ['ورُفضت'] },
  { s: 17.0, e: 19.85, text: 'عندما افتُتح مطعم KFC في مدينتي…', hl: ['KFC'] },
  { s: 19.9, e: 24.8, text: 'تقدّم 24 شخصاً للوظيفة', hl: ['24'] },
  { s: 24.8, e: 26.35, text: 'قُبل منهم 23', hl: ['23'] },
  { s: 26.35, e: 28.85, text: 'وأنا الوحيد الذي رُفض', hl: ['رُفض'] },
  { s: 28.9, e: 31.4, text: 'تقدّمنا للشرطة 5 أشخاص', hl: ['5', 'للشرطة'] },
  { s: 31.4, e: 34.65, text: 'قُبل 4… وأنا رُفضت', hl: ['4', 'رُفضت'] },
  { s: 34.7, e: 38.3, text: 'وبالمناسبة… تقدّمت لهارفارد 10 مرات', hl: ['10', 'لهارفارد'] },
  { s: 38.3, e: 40.95, text: 'ورُفضت أيضاً', hl: ['ورُفضت'] },
];
const CX = 600, CY = 450;            // مركز منطقة الرسوم

function win(ctx, t, [s, e]) {
  const kin = ctx.at(t, s, s + 0.45, 'expoOut'), kout = 1 - ctx.at(t, e - 0.3, e + 0.02, 'cubicIn');
  return { k: kin * kout, kin, kout, on: t >= s - 0.01 && t < e + 0.05 };
}
function bigNum(ctx, X, str, x, y, size, col, a = 1) {
  ctx.text(X, str, x, y, { family: 'num', weight: 900, size, color: col, dir: 'ltr', alpha: a });
}

// الرسائل (هارفارد) — نفس المواضع يستخدمها المشهد الجاي
const LET = Array.from({ length: 10 }, (_, i) => {
  const h = (a) => { const x = Math.sin((i + 1) * 12.9898 + a * 78.233) * 43758.5453; return x - Math.floor(x); };
  return { x: 330 + h(1) * 540, y: 330 + h(2) * 300, r: (h(3) - 0.5) * 0.5, s: 35.0 + i * 0.3 };
});
globalThis.JM_LETTERS = LET;
function letter(ctx, X, x, y, r, sc, a, seed) {
  const P = ctx.P, w = 300, h = 200;
  X.save(); X.translate(x, y); X.rotate(r); X.scale(sc, sc); X.globalAlpha *= a;
  X.shadowColor = 'rgba(0,0,0,.45)'; X.shadowBlur = 24; X.shadowOffsetY = 10;
  X.fillStyle = P.ink; X.fillRect(-w / 2, -h / 2, w, h); X.shadowColor = 'transparent';
  X.fillStyle = P.clay; X.fillRect(-w / 2, -h / 2, w, 10);
  ctx.text(X, 'نعتذر…', w / 2 - 70, -h / 2 + 50, { family: 'body', weight: 700, size: 28, color: P.clay });
  X.fillStyle = 'rgba(42,15,23,.25)';
  for (let j = 0; j < 4; j++) { const lw = 200 - 50 * ctx.hash01(j, seed); X.fillRect(w / 2 - 30 - lw, -h / 2 + 80 + j * 24, lw, 7); }
  X.strokeStyle = JM.REJ; X.lineWidth = 6; X.beginPath(); X.arc(-w / 2 + 62, h / 2 - 52, 30, 0, 6.2832); X.stroke();
  X.beginPath(); X.moveTo(-w / 2 + 48, h / 2 - 66); X.lineTo(-w / 2 + 76, h / 2 - 38); X.moveTo(-w / 2 + 76, h / 2 - 66); X.lineTo(-w / 2 + 48, h / 2 - 38); X.stroke();
  X.restore();
}
globalThis.JM_letter = letter;

MOTION.scene({ id: 's3', start: 10.0, end: 41.2, transition: { type: 'wipe', dur: 0.5, dir: 'rtl', bar: true, color: '#A99C7A' },
  setup(ctx) { this.talk = JM.recolorPurple(ctx, 'talk'); globalThis.JM_talk = this.talk; },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx);
    JM.glow(ctx, 1480, 470, 620, P.clay, 0.45);

    // ── الصورة ──
    const R = { x: 1180, y: 110, w: 600, h: 700 };
    const segStarts = [13.0, 17.0, 19.9, 28.9, 34.7];
    let punch = 0; for (const s of segStarts) { const d = t - s; if (d >= 0 && d < 1.2) punch += 0.035 * (1 - ctx.E.cubicOut(d / 1.2)); }
    const rejFlash = [15.0, 26.4, 32.4, 38.4].reduce((m, s) => Math.max(m, (t >= s && t < s + 0.9) ? 1 - (t - s) / 0.9 : 0), 0);
    JM.photo(ctx, this.talk, R, { zoom: 1.0 + 0.09 * at(t, 10, 41, 'linear') + punch, fx: 0.53, fy: 0.36, r: 6,
      filter: `contrast(1.05) saturate(${0.9 - 0.5 * rejFlash})` });
    const g = X.createLinearGradient(0, R.y + R.h - 160, 0, R.y + R.h); g.addColorStop(0, 'rgba(42,15,23,0)'); g.addColorStop(1, 'rgba(42,15,23,.75)');
    X.fillStyle = g; X.fillRect(R.x, R.y + R.h - 160, R.w, 160);
    JM.corners(X, R, 64, P.acc, at(t, 10.1, 10.7, 'expoOut'));
    ctx.text(X, 'جاك ما', R.x + R.w - 30, R.y + R.h - 34, { family: 'body', weight: 700, size: 34, color: P.ink, align: 'right' });
    JM.diamond(X, R.x + R.w - 150, R.y + R.h - 46, 7, P.acc);

    // ── الرسوم ──
    const hits = [15.05, 26.4, 32.4, 38.4];
    const [sx, sy] = JM.shake(ctx, t, hits, 14);
    X.save(); X.translate(sx, sy);

    // A — ورقة الامتحان + 3 علامات
    let w = win(ctx, t, SEG.A);
    if (w.on) {
      X.save(); X.globalAlpha = w.k; X.translate(0, (1 - w.kin) * 60);
      X.save(); X.translate(700, 450); X.rotate(-0.05);
      X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40; X.shadowOffsetY = 18;
      X.fillStyle = P.ink; X.fillRect(-210, -270, 420, 540); X.shadowColor = 'transparent';
      X.fillStyle = P.clay; X.fillRect(-210, -270, 420, 14);
      ctx.text(X, 'امتحان القبول', 170, -200, { family: 'body', weight: 700, size: 38, color: P.clay, align: 'right' });
      X.fillStyle = 'rgba(42,15,23,.18)';
      for (let j = 0; j < 9; j++) { const lw = 330 - 110 * ctx.hash01(j, 4); X.fillRect(170 - lw, -140 + j * 44, lw, 9); }
      const xs = [[-90, -60], [60, 40], [-40, 160]], tm = [10.9, 11.55, 12.2];
      xs.forEach(([x, y], i) => {
        const k1 = at(t, tm[i], tm[i] + 0.16, 'cubicOut'), k2 = at(t, tm[i] + 0.12, tm[i] + 0.28, 'cubicOut');
        ctx.drawPath(X, [[x + 55, y - 55], [x - 55, y + 55]], k1, { width: 16, color: JM.REJ, cap: 'round' });
        ctx.drawPath(X, [[x - 55, y - 55], [x + 55, y + 55]], k2, { width: 16, color: JM.REJ, cap: 'round' });
      });
      X.restore();
      const n = tm.filter(s => t >= s).length;
      if (n > 0) { const pk = at(t, tm[n - 1], tm[n - 1] + 0.3, 'expoOut');
        bigNum(ctx, X, String(n), 280, 470, 260 * (1.15 - 0.15 * pk), P.acc);
        ctx.text(X, n === 1 ? 'مرة' : 'مرات', 280, 580, { family: 'display', weight: 800, size: 64, color: P.ink }); }
      X.restore();
    }

    // B — 30 وظيفة
    w = win(ctx, t, SEG.B);
    if (w.on) {
      X.save(); X.globalAlpha = w.k; X.translate(0, (1 - w.kin) * 60);
      const c0 = 13.2, c1 = 14.75, cnt = Math.max(1, Math.round(30 * at(t, c0, c1, 'cubicOut')));
      bigNum(ctx, X, String(cnt).padStart(2, '0'), 600, 300, 200, P.acc);
      ctx.text(X, 'طلب وظيفة', 600, 390, { family: 'body', weight: 700, size: 42, color: P.mut });
      for (let i = 0; i < 30; i++) {
        const col = i % 10, row = Math.floor(i / 10), x = 1010 - col * 88 - 37, y = 470 + row * 78;
        const ai = at(t, c0 + i * 0.05, c0 + i * 0.05 + 0.25, 'expoOut'); if (ai <= 0) continue;
        const ri = at(t, 15.0 + i * 0.02, 15.0 + i * 0.02 + 0.15, 'cubicOut');
        X.save(); X.globalAlpha *= ai; X.translate(x, y + (1 - ai) * 24);
        X.fillStyle = ri > 0.5 ? JM.REJ : P.ink; X.beginPath(); X.roundRect(-36, -28, 72, 56, 8); X.fill();
        X.fillStyle = ri > 0.5 ? 'rgba(243,238,227,.5)' : 'rgba(42,15,23,.3)'; X.fillRect(-24, -14, 48, 6); X.fillRect(-24, 0, 32, 6);
        X.restore();
      }
      JM.stamp(ctx, 600, 550, ctx.prog(t, 15.05, 15.3), { size: 120, rot: -0.14, seed: 5 });
      X.restore();
    }

    // C — مطعم KFC يرتسم بالخطوط
    w = win(ctx, t, SEG.C);
    if (w.on) {
      X.save(); X.globalAlpha = w.k; X.translate(0, (1 - w.kin) * 60);
      const s = 17.1, L = { width: 6, color: P.ink, cap: 'round' };
      ctx.drawPath(X, [[330, 720], [330, 330], [870, 330], [870, 720]], at(t, s, s + 0.7, 'cubicInOut'), L);
      ctx.drawPath(X, [[260, 720], [940, 720]], at(t, s, s + 0.5, 'cubicOut'), L);
      const aw = []; for (let i = 0; i <= 12; i++) aw.push([300 + i * 50, i % 2 ? 420 : 380]);
      ctx.drawPath(X, [[300, 330], ...aw.slice(0, 1), ...aw], at(t, s + 0.35, s + 1.0, 'cubicInOut'), { width: 6, color: P.acc, cap: 'round' });
      ctx.drawPath(X, [[540, 720], [540, 520], [660, 520], [660, 720]], at(t, s + 0.6, s + 1.1, 'cubicOut'), L);
      ctx.drawPath(X, [[380, 500], [490, 500], [490, 620], [380, 620], [380, 500]], at(t, s + 0.7, s + 1.2), L);
      ctx.drawPath(X, [[710, 500], [820, 500], [820, 620], [710, 620], [710, 500]], at(t, s + 0.75, s + 1.25), L);
      const ks = at(t, s + 1.0, s + 1.4, 'expoOut');
      if (ks > 0) { X.save(); X.globalAlpha *= ks; X.fillStyle = P.clay; X.beginPath(); X.roundRect(470, 225, 260, 90, 12); X.fill();
        X.strokeStyle = P.acc; X.lineWidth = 3; X.stroke();
        ctx.text(X, 'KFC', 600, 290, { family: 'num', weight: 900, size: 64, color: P.ink, dir: 'ltr' }); X.restore(); }
      X.restore();
    }

    // D — 24 شخص، 23 قُبلوا، واحد رُفض
    w = win(ctx, t, SEG.D);
    if (w.on) {
      X.save(); X.globalAlpha = w.k; X.translate(0, (1 - w.kin) * 60);
      const acc0 = 24.9;
      const nAcc = Math.round(23 * at(t, acc0, acc0 + 1.3, 'linear'));
      const lab = t < acc0 ? '24' : String(nAcc);
      bigNum(ctx, X, lab, 760, 230, 150, P.acc);
      ctx.text(X, t < acc0 ? 'متقدّماً' : 'قُبلوا', 520, 220, { family: 'display', weight: 800, size: 64, color: P.ink });
      for (let i = 0; i < 24; i++) {
        const col = i % 8, row = Math.floor(i / 8), x = 1000 - col * 108 - 40, y = 380 + row * 130;
        const ai = at(t, 20.1 + i * 0.07, 20.1 + i * 0.07 + 0.3, 'expoOut'); if (ai <= 0) continue;
        const last = i === 23, gi = last ? 0 : at(t, acc0 + i * 0.055, acc0 + i * 0.055 + 0.15);
        const col1 = last && t > 26.3 ? JM.REJ : (gi > 0.5 ? P.acc : 'rgba(243,238,227,.35)');
        const pop = last ? at(t, 26.35, 26.6, 'expoOut') : 0;
        JM.person(X, x, y + (1 - ai) * 30, 92 * (1 + 0.25 * pop * (1 - at(t, 26.6, 27.2))), col1, ai);
      }
      const lp = at(t, 26.45, 27.0, 'expoOut');
      if (lp > 0) { const x = 1000 - 7 * 108 - 40, y = 640;
        X.save(); X.strokeStyle = JM.REJ; X.lineWidth = 5; X.setLineDash([12, 10]);
        X.beginPath(); X.arc(x, y, 76, -Math.PI / 2, -Math.PI / 2 + 6.2832 * lp); X.stroke(); X.restore();
        ctx.text(X, 'هو', x, y + 150, { family: 'display', weight: 900, size: 60, color: JM.REJ, alpha: lp }); }
      X.restore();
    }

    // E — الشرطة: شارة + 5 أشخاص
    w = win(ctx, t, SEG.E);
    if (w.on) {
      X.save(); X.globalAlpha = w.k; X.translate(0, (1 - w.kin) * 60);
      const s = 29.0, cx = 600, cy = 290;
      const shield = [[cx, cy - 130], [cx + 110, cy - 90], [cx + 100, cy + 40], [cx, cy + 130], [cx - 100, cy + 40], [cx - 110, cy - 90], [cx, cy - 130]];
      ctx.drawPath(X, shield, at(t, s, s + 0.9, 'cubicInOut'), { width: 8, color: P.acc, cap: 'round' });
      const sk = at(t, s + 0.7, s + 1.1, 'expoOut');
      if (sk > 0) { X.save(); X.translate(cx, cy); X.scale(sk, sk); X.fillStyle = P.acc; X.beginPath();
        for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 52, a = -Math.PI / 2 + i * Math.PI / 5; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        X.closePath(); X.fill(); X.restore(); }
      for (let i = 0; i < 5; i++) {
        const x = 900 - i * 150, y = 600, ai = at(t, 29.4 + i * 0.1, 29.7 + i * 0.1, 'expoOut'); if (ai <= 0) continue;
        const last = i === 4, gi = last ? 0 : at(t, 31.5 + i * 0.12, 31.65 + i * 0.12);
        const c = last && t > 32.35 ? JM.REJ : (gi > 0.5 ? P.acc : 'rgba(243,238,227,.35)');
        JM.person(X, x, y + (1 - ai) * 30, 120, c, ai);
      }
      JM.stamp(ctx, 900 - 4 * 150, 770, ctx.prog(t, 32.4, 32.62), { size: 50, rot: -0.12, seed: 8 });
      X.restore();
    }

    // F — هارفارد: 10 رسائل رفض تتطبع وتتكدس
    w = win(ctx, t, SEG.F);
    if (w.on) {
      X.save(); X.globalAlpha = w.kin; X.translate(0, (1 - w.kin) * 60);
      const n = LET.filter(l => t >= l.s).length;
      LET.forEach((l, i) => { const k = at(t, l.s, l.s + 0.28, 'expoOut'); if (k <= 0) return;
        letter(ctx, X, l.x, l.y - (1 - k) * 160, l.r * k, 1.25 - 0.25 * k, Math.min(1, k * 2), i + 1); });
      if (n > 0) { const pk = at(t, LET[n - 1].s, LET[n - 1].s + 0.25, 'expoOut');
        X.save(); X.fillStyle = 'rgba(42,15,23,.85)'; X.beginPath(); X.roundRect(118, 128, 250, 150, 16); X.fill(); X.restore();
        bigNum(ctx, X, '×' + n, 243, 225, 96 * (1.12 - 0.12 * pk), P.acc);
        ctx.text(X, 'رسالة رفض', 243, 262, { family: 'body', weight: 700, size: 28, color: P.ink }); }
      JM.stamp(ctx, 610, 470, ctx.prog(t, 38.4, 38.65), { size: 150, rot: -0.12, seed: 11 });
      X.restore();
    }
    X.restore();

    JM.subtitle(ctx, t, SUBS, { y: 955, size: 46 });
    JM.watermark(ctx, 0.45);
  } });
