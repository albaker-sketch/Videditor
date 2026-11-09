import JM from './lib.js';
// رسوم المتلازمات — كل رسم بمركز (0,0) داخل صندوق ~520×628
// ph: {t, a, b, c, sp} — a: السلوك يظهر · b: الخطر · c: البديل (0→1)
const N = 'rgba(243,238,227,.85)', DIM = 'rgba(243,238,227,.35)';
const mixc = (ctx, bad, good, c) => c > 0.5 ? good : bad;
const lerp = (a, b, k) => a + (b - a) * k;

function box(X, x, y, w, h, col, r = 0) { X.save(); X.translate(x, y); X.rotate(r); X.fillStyle = col; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 6); X.fill(); X.restore(); }

export const ICONS = [
  // 1 احتكار المسؤولية: الملفات كلها فوق راسه، ثم تتوزع على الفريق
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, a, b, c } = ph;
    const team = [[-170, 210], [0, 255], [170, 210]];
    team.forEach(([x, y], i) => JM.person(X, x, y, 100, c > 0.3 ? P.hi : DIM, 1));
    const lead = b > 0.5 && c < 0.5 ? JM.REJ : (c > 0.5 ? P.hi : N);
    JM.person(X, 0, -20, 140, lead, 1);
    const wob = 0.06 * b * (1 - c) * Math.sin(t * 7);
    for (let i = 0; i < 6; i++) {
      const ki = at(t, ph.sp[0].s + 0.3 + i * 0.35, ph.sp[0].s + 0.6 + i * 0.35, 'expoOut'); if (ki <= 0) continue;
      const sx = 0 + Math.sin(wob * (i + 1)) * i * 18, sy = -115 - i * 38;
      const m = team[i % 3], tx = m[0], ty = m[1] - 95 - Math.floor(i / 3) * 40;
      const ci = at(t, ph.sp[2].s + 0.2 + i * 0.12, ph.sp[2].s + 0.7 + i * 0.12, 'cubicInOut');
      const x = lerp(sx, tx, ci), y = lerp(sy, ty, ci) - Math.sin(Math.PI * ci) * 80;
      box(X, x, y - (1 - ki) * 80, 80, 32, ci > 0.5 ? P.acc : (b > 0.5 ? '#C7A98F' : '#D8CDB8'), wob * (i + 1) * (1 - ci));
    }
  },
  // 2 الهروب من القرار: صندوق «قرار» وهو يبتعد، والمشكلات تتراكم
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, a, b, c } = ph;
    const walk = at(t, ph.sp[0].s + 0.5, ph.sp[0].s + 3.0, 'sineInOut') * (1 - c);
    const lx = lerp(-40, -190, walk) + c * 60;
    JM.person(X, lx, 90, 140, c > 0.5 ? P.hi : N, 1);
    X.save(); X.translate(130, 60); const g = c > 0.5;
    X.fillStyle = g ? P.acc : 'rgba(243,238,227,.12)'; X.strokeStyle = g ? P.hi : N; X.lineWidth = 4;
    X.beginPath(); X.roundRect(-70, -70, 140, 140, 14); X.fill(); X.stroke();
    if (g) ctx.drawPath(X, [[-30, 0], [-8, 24], [34, -26]], at(t, ph.sp[2].s + 0.4, ph.sp[2].s + 0.8), { width: 10, color: P.bg, cap: 'round', smooth: false });
    else ctx.text(X, 'قرار', 0, 14, { family: 'display', weight: 900, size: 40, color: N });
    X.restore();
    for (let i = 0; i < 7; i++) {
      const k = at(t, ph.sp[1].s + i * 0.25, ph.sp[1].s + 0.3 + i * 0.25, 'expoOut') * (1 - ctx.at(t, ph.sp[2].s, ph.sp[2].s + 0.4)); if (k <= 0) continue;
      X.save(); X.globalAlpha *= Math.min(1, k * 1.5); box(X, 80 + (i % 3) * 50, 250 - Math.floor(i / 3) * 34 - (1 - k) * 60, 44, 28, JM.REJ, (i % 2 ? 0.1 : -0.12)); X.restore();
    }
  },
  // 3 انتظار التوجيه: ساعة رملية تنقلب، والعمل واقف
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    const flip = Math.floor(t / 1.6), fr = (t % 1.6) / 1.6, rot = (flip % 2) * Math.PI + (fr > 0.85 ? (fr - 0.85) / 0.15 * Math.PI : 0);
    X.save(); X.translate(120, -80); X.rotate(rot * (1 - c)); X.strokeStyle = c > 0.5 ? P.hi : N; X.lineWidth = 5;
    X.beginPath(); X.moveTo(-55, -80); X.lineTo(55, -80); X.lineTo(5, 0); X.lineTo(55, 80); X.lineTo(-55, 80); X.lineTo(-5, 0); X.closePath(); X.stroke();
    X.fillStyle = P.acc; const sand = c > 0.5 ? 0 : fr;
    X.beginPath(); X.moveTo(-45 * (1 - sand), -72 + 72 * sand * 0.9); X.lineTo(45 * (1 - sand), -72 + 72 * sand * 0.9); X.lineTo(0, -4); X.closePath(); X.fill();
    X.beginPath(); X.moveTo(-45 * sand, 72); X.lineTo(45 * sand, 72); X.lineTo(0, 72 - 60 * sand); X.closePath(); X.fill();
    X.restore();
    const mv = at(t, ph.sp[2].s + 0.3, ph.sp[2].s + 1.6, 'cubicInOut');
    JM.person(X, lerp(-130, 30, mv), 120, 140, c > 0.5 ? P.hi : N, 1);
    if (mv > 0) ctx.drawPath(X, [[-60, 30], [140, 30]], mv, { width: 6, color: P.hi, tip: { r: 8, color: P.hi } });
    const pw = 360, prog = c > 0.3 ? lerp(0.2, 1, at(t, ph.sp[2].s + 0.3, ph.sp[2].s + 1.8, 'cubicOut')) : 0.2 * ph.a;
    X.fillStyle = 'rgba(243,238,227,.12)'; X.beginPath(); X.roundRect(-pw / 2, 240, pw, 18, 9); X.fill();
    X.fillStyle = c > 0.3 ? P.hi : (b > 0.5 ? JM.REJ : P.acc); X.beginPath(); X.roundRect(pw / 2 - pw * prog, 240, pw * prog, 18, 9); X.fill();
  },
  // 4 الغموض القيادي: قرار ضبابي وعلامات استفهام، ثم يتضح
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    X.save(); X.fillStyle = '#EDE6D6'; X.beginPath(); X.roundRect(-130, -170, 260, 330, 14); X.fill();
    X.fillStyle = P.clay; X.fillRect(-130, -170, 260, 12);
    const blur = (1 - c) * 6;
    X.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    X.fillStyle = 'rgba(42,15,23,.55)'; for (let i = 0; i < 7; i++) X.fillRect(100 - (190 - 40 * ((i * 7) % 3)), -120 + i * 36, 190 - 40 * ((i * 7) % 3), 12);
    X.filter = 'none'; X.restore();
    for (let i = 0; i < 5; i++) {
      const k = at(t, ph.sp[0].s + 0.4 + i * 0.3, ph.sp[0].s + 0.8 + i * 0.3, 'expoOut') * (1 - c); if (k <= 0) continue;
      const ang = i * 1.3, r = 190 + 20 * Math.sin(t * 2 + i);
      ctx.text(X, '؟', Math.cos(ang) * r, Math.sin(ang) * r * 0.9 + 10 * Math.sin(t * 3 + i), { family: 'display', weight: 900, size: 70 + 20 * b, color: b > 0.5 ? JM.REJ : N, alpha: k });
    }
    if (c > 0) { X.save(); X.translate(100, 140); X.scale(c, c); X.fillStyle = P.acc; X.beginPath(); X.arc(0, 0, 44, 0, 6.2832); X.fill();
      ctx.drawPath(X, [[-18, 2], [-4, 16], [20, -14]], 1, { width: 8, color: P.bg, smooth: false }); X.restore();
      JM.person(X, -170, 230, 70, P.hi, c); JM.person(X, -90, 240, 70, P.hi, c); }
  },
  // 5 حب الإيذاء: كلام حاد يكسر الفريق، ثم احترام
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    JM.person(X, -140, 120, 170, c > 0.5 ? P.hi : N, 1);
    X.save(); X.translate(10, -90); X.fillStyle = c > 0.5 ? P.acc : JM.REJ; X.beginPath();
    const R = 70, spikes = 10;
    for (let i = 0; i <= spikes * 2; i++) { const an = i / (spikes * 2) * 6.2832, rr = i % 2 ? R * lerp(1.45, 1.0, c) : R; X.lineTo(Math.cos(an) * rr * 1.3, Math.sin(an) * rr * 0.8); }
    X.closePath(); X.fill();
    if (c > 0.5) { X.fillStyle = P.bg; X.fillRect(-6, -26, 12, 52); X.fillRect(-26, -6, 52, 12); }
    else ctx.text(X, '!!', 0, 18, { family: 'display', weight: 900, size: 54, color: P.ink });
    X.restore();
    const team = [[90, 150], [170, 120], [210, 210]];
    team.forEach(([x, y], i) => {
      const hit = at(t, ph.sp[0].s + 0.8 + i * 0.25, ph.sp[0].s + 1.1 + i * 0.25, 'expoOut');
      const leave = i === 2 ? at(t, ph.sp[1].s + 0.6, ph.sp[1].s + 2.0, 'cubicIn') * (1 - c) : 0;
      const s = lerp(1, 0.72, hit * (1 - c));
      JM.person(X, x + leave * 200, y + (1 - s) * 40, 110 * s, c > 0.5 ? P.hi : (b > 0.5 ? JM.REJ : DIM), 1 - leave);
    });
  },
  // 6 حب الظهور: الضوء عليه وحده، ثم يتسع للفريق
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    const w = lerp(90, 300, c), top = -300;
    const g = X.createLinearGradient(0, top, 0, 220); g.addColorStop(0, 'rgba(207,193,154,.55)'); g.addColorStop(1, 'rgba(207,193,154,.08)');
    X.fillStyle = g; X.beginPath(); X.moveTo(-26, top); X.lineTo(26, top); X.lineTo(w * 1.1, 230); X.lineTo(-w * 1.1, 230); X.closePath(); X.fill();
    JM.person(X, 0, 120, 160, c > 0.5 ? P.hi : P.ink, 1);
    if (c < 0.5) for (let i = 0; i < 3; i++) { const k = at(t, ph.sp[0].s + 0.6 + i * 0.2, ph.sp[0].s + 1 + i * 0.2); X.save(); X.globalAlpha *= k; X.translate(0, -30); X.rotate(-0.6 + i * 0.6); X.fillStyle = P.hi; X.fillRect(-3, -110, 6, 30); X.restore(); }
    [[-190, 170], [-110, 200], [110, 200], [190, 170]].forEach(([x, y]) => JM.person(X, x, y, 100, c > 0.4 ? P.hi : (b > 0.5 ? 'rgba(184,69,94,.45)' : 'rgba(243,238,227,.18)'), 1));
  },
  // 7 الانسحاب القيادي: كرسي القائد فاضي، ثم يرجع
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    X.strokeStyle = 'rgba(243,238,227,.5)'; X.lineWidth = 5; X.beginPath(); X.moveTo(-200, 190); X.lineTo(200, 190); X.stroke();
    X.save(); X.strokeStyle = c > 0.5 ? P.hi : N; X.lineWidth = 6; X.lineCap = 'round';
    X.beginPath(); X.moveTo(-40, -60); X.lineTo(-40, 60); X.lineTo(40, 60); X.moveTo(-40, 60); X.lineTo(-40, 140); X.moveTo(40, 60); X.lineTo(40, 140); X.stroke(); X.restore();
    const out = at(t, ph.sp[0].s + 0.6, ph.sp[0].s + 2.2, 'cubicIn'), back = at(t, ph.sp[2].s + 0.2, ph.sp[2].s + 1.4, 'cubicOut');
    const lx = lerp(lerp(0, 330, out), 0, back);
    JM.person(X, lx, 20, 140, c > 0.5 ? P.hi : N, 1 - 0.0);
    [[-170, 120], [170, 120], [-100, 260], [100, 260]].forEach(([x, y], i) => {
      const j = b * (1 - c) * 10 * Math.sin(t * 9 + i * 2);
      JM.person(X, x + j, y, 90, c > 0.5 ? P.hi : (b > 0.5 ? JM.REJ : DIM), 1);
    });
  },
  // 8 الحماية المفرطة: قبة زجاج فوق الفريق، ثم ترتفع
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, a, b, c } = ph;
    const lift = at(t, ph.sp[2].s + 0.2, ph.sp[2].s + 1.4, 'cubicInOut');
    const grow = lerp(0.7, 1.05, lift);
    [[-110, 200], [0, 210], [110, 200]].forEach(([x, y]) => JM.person(X, x * grow, y, 110 * grow, c > 0.5 ? P.hi : DIM, 1));
    JM.person(X, 0, -170 - 30 * lift, 120, c > 0.5 ? P.hi : N, 1);
    X.save(); X.translate(0, 265 - 340 * lift); X.globalAlpha *= (1 - lift) * a;
    X.fillStyle = 'rgba(207,193,154,.12)'; X.strokeStyle = 'rgba(243,238,227,.7)'; X.lineWidth = 5;
    X.beginPath(); X.arc(0, 0, 210, Math.PI, 0); X.closePath(); X.fill(); X.stroke();
    X.strokeStyle = 'rgba(255,255,255,.5)'; X.lineWidth = 6; X.beginPath(); X.arc(0, 0, 180, Math.PI * 1.15, Math.PI * 1.35); X.stroke();
    X.restore();
  },
  // 9 العلاقات السطحية: مجاملات والأداء ينزل، ثم توازن
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, b, c } = ph;
    JM.person(X, -150, -40, 130, c > 0.5 ? P.hi : N, 1); JM.person(X, 150, -40, 130, c > 0.5 ? P.hi : N, 1);
    for (let i = 0; i < 3; i++) { const k = at(t, ph.sp[0].s + 0.5 + i * 0.4, ph.sp[0].s + 0.9 + i * 0.4, 'expoOut') * (1 - c);
      ctx.text(X, '♥', (i - 1) * 60, -150 - 20 * Math.sin(t * 2 + i), { family: 'body', weight: 700, size: 48, color: '#E8A9B6', alpha: k }); }
    if (c > 0) ctx.drawPath(X, [[-90, -40], [90, -40]], at(t, ph.sp[2].s, ph.sp[2].s + 0.6), { width: 8, color: P.hi, cap: 'round' });
    const hs = [0.8, 0.65, 0.5, 0.35];
    hs.forEach((h0, i) => {
      const h = c > 0.3 ? lerp(h0 * 0.6, 0.45 + i * 0.15, at(t, ph.sp[2].s + 0.4 + i * 0.12, ph.sp[2].s + 1 + i * 0.12, 'cubicOut')) : lerp(0.6, h0, b);
      const x = 90 - i * 60, H = 150 * h;
      X.fillStyle = c > 0.3 ? P.hi : (b > 0.5 ? JM.REJ : P.acc); X.fillRect(x - 20, 260 - H, 40, H);
    });
    X.fillStyle = 'rgba(243,238,227,.4)'; X.fillRect(-150, 262, 270, 3);
  },
  // 10 هدم الجهود: برج يُبنى ثم يُهدم، ثم يُعاد بناؤه بخطة واضحة
  (ctx, X, ph) => {
    const { P, at } = ctx, { t, c } = ph;
    const fall = at(t, ph.sp[1].s - 0.4, ph.sp[1].s + 0.5, 'cubicIn');
    const rb = at(t, ph.sp[2].s + 0.1, ph.sp[2].s + 1.5, 'cubicInOut');
    if (c > 0) { X.save(); X.globalAlpha *= 0.25 * c; X.strokeStyle = P.hi; X.lineWidth = 1.5;
      for (let i = -4; i <= 4; i++) { X.beginPath(); X.moveTo(i * 50, -260); X.lineTo(i * 50, 260); X.stroke(); X.beginPath(); X.moveTo(-220, i * 55); X.lineTo(220, i * 55); X.stroke(); } X.restore(); }
    for (let i = 0; i < 6; i++) {
      const bi = at(t, ph.sp[0].s + 0.3 + i * 0.4, ph.sp[0].s + 0.6 + i * 0.4, 'expoOut');
      const ty = 230 - i * 62, tx = (i % 2 ? 12 : -12);
      const dir = i % 2 ? 1 : -1, fx = tx + dir * (90 + i * 30), fy = 250 - (i % 3) * 10, fr = dir * (0.8 + i * 0.3);
      let x = lerp(tx, fx, fall), y = lerp(ty, fy, Math.min(1, fall * 1.2)) - Math.sin(Math.PI * fall) * 40 * (6 - i) / 6, r = fr * fall;
      x = lerp(x, 0, rb); y = lerp(y, ty, rb); r = lerp(r, 0, rb);
      if (bi > 0) box(X, x, y - (1 - bi) * 100, 150, 52, rb > 0.5 ? P.acc : (fall > 0.3 ? JM.REJ : '#D8CDB8'), r);
    }
  },
];
