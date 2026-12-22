import JM from './lib.js';
// معرض: جوال يعرض نماذج حيّة تتبدّل مع كل كلمة (صوت، حركة، ترجمة، مونتاج)
const CHIPS = ['صوت احترافي', 'حركة', 'ترجمة', 'مونتاج'], WI = [0, 2, 3, 4];
const SW = 500, SH = 980;
function sample(ctx, X, i, t, P) {
  X.fillStyle = '#1F1E1D'; X.fillRect(0, 0, SW, SH);
  if (i === 0) { // صوت: مايك + موجة
    JM.glow(ctx, 250, 330, 260, P.acc, 0.35);
    X.fillStyle = P.acc; X.beginPath(); X.roundRect(205, 200, 90, 170, 45); X.fill();
    X.strokeStyle = P.paper; X.lineWidth = 8; X.lineCap = 'round'; X.beginPath(); X.arc(250, 320, 80, 0.1, Math.PI - 0.1); X.stroke(); X.beginPath(); X.moveTo(250, 400); X.lineTo(250, 450); X.stroke();
    for (let k = 0; k < 21; k++) { const h = 30 + 120 * Math.abs(Math.sin(t * 7 + k * 0.6) * Math.sin(t * 3.1 + k * 0.33)); X.fillStyle = k % 4 === 0 ? P.acc : P.paper; X.beginPath(); X.roundRect(40 + k * 20.5, 650 - h / 2, 11, h, 6); X.fill(); }
  } else if (i === 1) { // حركة: أشكال تتنطط بمسارات
    for (let k = 0; k < 3; k++) { const ph = t * 1.6 + k * 2.1; const x = 250 + 150 * Math.sin(ph), y = 480 + 230 * Math.sin(ph * 1.7 + k);
      for (let j = 6; j >= 0; j--) { const pj = ph - j * 0.07; JM.shape(X, k, 250 + 150 * Math.sin(pj), 480 + 230 * Math.sin(pj * 1.7 + k), 110 - j * 8, pj * 1.5, [P.acc, P.paper, P.hi][k], j === 0 ? 1 : 0.12); } }
  } else if (i === 2) { // ترجمة: شخص + كابشن يضيء كلمة كلمة
    X.fillStyle = '#3A3835'; X.beginPath(); X.arc(250, 330, 90, 0, 6.2832); X.fill(); X.beginPath(); X.roundRect(120, 440, 260, 320, 90); X.fill();
    const ws = ['كل', 'كلمة', 'تضيء', 'وقتها'], cur = Math.floor(t * 2.5) % 4;
    X.fillStyle = 'rgba(0,0,0,.6)'; X.beginPath(); X.roundRect(40, 800, 420, 90, 45); X.fill();
    X.font = ctx.font('display', 800, 40); let xr = 430; ws.forEach((w, k) => { const ww = X.measureText(w).width; ctx.text(X, w, xr - ww / 2, 858, { family: 'display', weight: 800, size: 40, color: k === cur ? P.acc : P.paper }); xr -= ww + 16; });
  } else { // مونتاج: معاينة تتقطع + خط زمني
    const cols = [P.acc, P.clay, P.hi, '#5B5A56', P.paper], c = Math.floor(t * 3) % 5;
    X.fillStyle = cols[c]; X.beginPath(); X.roundRect(40, 120, 420, 520, 24); X.fill();
    JM.shape(X, c % 3, 250, 380, 160, t * 2, c === 4 ? P.acc : P.paper, 0.9);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { X.fillStyle = cols[(k + r * 2) % 5]; X.globalAlpha = 0.85; X.beginPath(); X.roundRect(40 + ((k * 90 - t * 120 + r * 40) % 540 + 540) % 540 - 60, 700 + r * 70, 80, 52, 10); X.fill(); }
    X.globalAlpha = 1; X.fillStyle = P.acc; X.fillRect(248, 680, 4, 230);
  }
}
MOTION.scene({ id: 'gallery', transition: { type: 'iris', dur: 0.6, at: [540, 950] },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.bg); JM.glow(ctx, 540, 820, 800, '#FFFFFF', 0.6);
    const ts = WI.map(w => ctx.wordTime('l3', w).s - 0.15), t5 = ctx.wordTime('l3', 5).s - 0.1;
    let cur = 0; ts.forEach((s, i) => { if (t >= s) cur = i; });
    const up = at(t, t5, t5 + 0.6, 'cubicInOut');
    // الجوال
    const pin = at(lt, 0, 0.7, 'expoOut'), py = 280 - 60 * up + (1 - pin) * 300, sc = 1 - 0.12 * up;
    X.save(); X.translate(540, py + 530); X.scale(sc, sc); X.rotate(0.03 * Math.sin(lt * 0.9)); X.translate(-540, -(py + 530));
    X.shadowColor = 'rgba(31,30,29,.35)'; X.shadowBlur = 60; X.shadowOffsetY = 30; X.fillStyle = '#1F1E1D'; X.beginPath(); X.roundRect(270, py, 540, 1060, 70); X.fill(); X.shadowColor = 'transparent';
    X.save(); X.beginPath(); X.roundRect(290, py + 40, SW, SH, 50); X.clip(); X.translate(290, py + 40);
    const sw = at(t, ts[cur], ts[cur] + 0.35, 'expoInOut');
    if (cur > 0 && sw < 1) { X.save(); X.translate(SW * sw, 0); sample(ctx, X, cur - 1, t, P); X.restore(); X.save(); X.translate(-SW * (1 - sw), 0); sample(ctx, X, cur, t, P); X.restore(); }
    else sample(ctx, X, cur, t, P);
    X.restore();
    X.fillStyle = '#1F1E1D'; X.beginPath(); X.roundRect(470, py + 52, 140, 30, 15); X.fill();
    X.restore();
    // الشرائح
    const f = ctx.font('display', 800, 40); X.font = f; const ws = CHIPS.map(c => X.measureText(c).width + 56), tot = ws.reduce((a, b) => a + b, 0) + 18 * 3; let xr = 540 + tot / 2;
    CHIPS.forEach((c, i) => { const w = ws[i], cx = xr - w / 2; xr -= w + 18; const k = at(t, ts[i], ts[i] + 0.3, 'expoOut') * (1 - up); if (k <= 0) return;
      X.save(); X.globalAlpha = k; X.translate(cx, 1440); const s = 0.9 + 0.1 * k; X.scale(s, s); const on = i === cur;
      X.fillStyle = on ? P.acc : 'rgba(31,30,29,.06)'; X.beginPath(); X.roundRect(-w / 2, -40, w, 80, 40); X.fill(); X.strokeStyle = on ? P.acc : 'rgba(31,30,29,.25)'; X.lineWidth = 2; X.stroke();
      ctx.text(X, c, 0, 14, { family: 'display', weight: 800, size: 40, color: on ? P.paper : P.ink }); X.restore(); });
    // بدون برامج معقدة
    const b = JM.vwords(ctx, t, 'بدون برامج تصميم معقّدة', 'l3', 540, 1450, { family: 'display', weight: 900, size: 72, color: P.ink, off: 5, hl: { 'معقّدة': P.clay } });
    const lw = b && b.find(x => x.text.includes('معقّدة'));
    if (lw) { const w8 = ctx.wordTime('l3', 8), k = at(t, w8.e, w8.e + 0.35, 'cubicOut'); if (k > 0) { X.fillStyle = P.acc; X.fillRect(lw.x + lw.w * (1 - k) - 6, lw.cy - 4, (lw.w + 12) * k, 9); } }
  } });
