import JM from './lib.js';
// أجزاء مشتركة + رسم كل مشهد كدالة، عشان مشهد «هذا الفيديو» يعيد عرضها مصغّرة
const DK = '#2A2927';
export const card = (X, x, y, w, h, r, col, sh = .22) => { X.save(); X.shadowColor = `rgba(31,30,29,${sh})`; X.shadowBlur = 50; X.shadowOffsetY = 20; X.fillStyle = col; X.beginPath(); X.roundRect(x, y, w, h, r); X.fill(); X.restore(); };
export const name = ctx => ctx.project.trainee;
export function cup(X, x, y, s, t, col, steam) { X.save(); X.translate(x, y); X.scale(s, s); X.lineCap = 'round';
  X.strokeStyle = col; X.lineWidth = 26; X.beginPath(); X.arc(118, 0, 48, -1.4, 1.5); X.stroke();
  X.fillStyle = col; X.beginPath(); X.moveTo(-120, -80); X.lineTo(120, -80); X.quadraticCurveTo(120, 100, 40, 112); X.lineTo(-40, 112); X.quadraticCurveTo(-120, 100, -120, -80); X.fill(); X.beginPath(); X.roundRect(-160, 128, 320, 22, 11); X.fill();
  X.strokeStyle = steam; X.lineWidth = 13; for (let i = -1; i <= 1; i++) { X.globalAlpha = .75; X.beginPath(); for (let k = 0; k <= 20; k++) { const yy = -115 - k * 6, xx = i * 58 + Math.sin(k * .42 + t * 3.2 + i) * 13; k ? X.lineTo(xx, yy) : X.moveTo(xx, yy); } X.stroke(); } X.restore(); }
// فيديو المتدرب (مثال توضيحي): draw 0..1 يرتسم، edit 0..1 يتعدّل
export function sample(ctx, x, y, w, h, t, draw = 1, edit = 1, r = 44) { const { X, P, lerp, E } = ctx;
  X.save(); X.beginPath(); X.roundRect(x, y, w, h, r); X.clip(); X.fillStyle = P.hi; X.fillRect(x, y, w, h);
  if (edit > 0) { X.fillStyle = P.dark; X.beginPath(); X.arc(x + w / 2, y + h * .45, edit * h * .75, 0, 6.2832); X.fill(); }
  const c = draw, cx = x + w / 2; X.fillStyle = P.acc; X.globalAlpha = c; X.beginPath(); X.arc(cx, y + h * .43, w * .33 * E.backOut(JM.cl(c * 1.4)), 0, 6.2832); X.fill(); X.globalAlpha = 1;
  if (c > .25) { const k = E.backOut(JM.cl((c - .25) * 2)); cup(X, cx, y + h * .46, w / 720 * k, t, P.paper, P.paper); }
  if (c > .6) ctx.text(X, 'قهوة الصباح', cx, y + h * .82, { family: 'display', weight: 900, size: w * lerp(.095, .135, edit), color: edit > .5 ? P.paper : P.ink, alpha: JM.cl((c - .6) * 3), maxWidth: w * .9 }); X.restore(); }
export const head = (ctx, t, a, b, l, off, o = {}) => { const { P } = ctx; JM.vwords(ctx, t, a, l, 540, o.y || 350, { size: o.s1 || 78, color: o.c1 || P.ink, off: o.o1 || 0, maxWidth: 980 }); if (b) JM.vwords(ctx, t, b, l, 540, (o.y || 350) + (o.gap || 145), { size: o.s2 || 104, color: o.c2 || P.clay, off, maxWidth: 980 }); };

export function hello(t, lt, ctx) { const { X, P, at } = ctx; JM.bg(ctx, P.bg); JM.glow(ctx, 540, 860, 800, P.hi, .35);
  const w = ctx.wordTime('l1', 0), k = at(t, .1, .55, 'backOut'), op = at(t, w.s - .25, w.s + .3, 'expoOut'); if (k <= 0) return;
  const W = 380 + 500 * op, H = 220 + 160 * op; X.save(); X.translate(540, 820 + 7 * Math.sin(t * 2)); X.scale(k, k); card(X, -W / 2, -H / 2, W, H, 90, P.acc, .28); X.fillStyle = P.acc; X.beginPath(); X.moveTo(W / 2 - 130, H / 2 - 8); X.lineTo(W / 2 - 50, H / 2 + 75); X.lineTo(W / 2 - 200, H / 2 - 8); X.fill();
  for (let i = 0; i < 3; i++) { X.globalAlpha = 1 - op; X.fillStyle = P.paper; X.beginPath(); X.arc((i - 1) * 70, -14 * Math.max(0, Math.sin(t * 9 - i * .9)), 19, 0, 6.2832); X.fill(); } X.globalAlpha = 1;
  if (op > .1) ctx.text(X, 'أهلًا ' + name(ctx), 0, 52, { family: 'display', weight: 900, size: 150, color: P.paper, alpha: op, maxWidth: 780 }); X.restore();
  JM.vwords(ctx, t, 'سعدنا بتواصلك', 'l1', 540, 1270, { size: 104, color: P.ink, off: 2 }); }

export function doubt(t, lt, ctx) { const { X, P, at } = ctx; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 960, 700, P.mut, .16);
  head(ctx, t, 'ربما يدور في البال', 'سؤال…', 'l2', 4, { y: 560, c1: P.mut, c2: P.paper });
  const a = ctx.wordTime('l2', 5), e = ctx.wordTime('l2', 7), s = 'هل أستطيع فعلًا؟', del = e.e + .3, typ = JM.cl((t - a.s + .05) / (e.e - a.s)), k = typ * (1 - JM.cl((t - del) / .5)), str = ctx.text.typeSub(s, k);
  const y = 880; card(X, 90, y, 900, 230, 60, DK, .5); X.strokeStyle = 'rgba(240,238,230,.16)'; X.lineWidth = 3; X.beginPath(); X.roundRect(90, y, 900, 230, 60); X.stroke();
  X.font = ctx.font('display', 800, 84); X.direction = 'rtl'; const w = k > 0 ? X.measureText(str).width : 0; if (k > 0) ctx.text(X, str, 925, y + 146, { family: 'display', weight: 800, size: 84, color: P.paper, align: 'right' });
  if (Math.floor(t * 2.6) % 2 === 0 || (k > 0 && k < 1)) { X.fillStyle = P.acc; X.fillRect(925 - w - 18, y + 62, 7, 108); } }

export function story(t, lt, ctx) { const { X, P, at } = ctx, w5 = ctx.wordTime('l3', 5), op = at(t, w5.s - .1, w5.s + .8, 'expoInOut'), pl = at(t, ctx.wordTime('l3', 9).s - .1, ctx.wordTime('l3', 9).s + .4, 'backOut');
  JM.bg(ctx, P.dark); if (op > 0) { X.fillStyle = P.bg; X.beginPath(); X.arc(540, 880, op * 1500, 0, 6.2832); X.fill(); } const st = ctx.wordTime('l3', 0).s;
  JM.quoteTag(ctx, t, 'من كلام إحدى المشاركات', 330, st - .1, 50);
  const k = at(t, st + .5, st + 1, 'backOut'), y = 420; if (k > 0) { X.save(); X.translate(540, y + 125); X.scale(k, k); card(X, -430, -95, 860, 190, 60, P.paper); ctx.text(X, '«كنت قبل متخوفة»', 0, 30, { family: 'display', weight: 800, size: 80, color: P.ink }); X.restore(); }
  // كرت يدور: علامة استفهام ← فيديو
  const rot = op * Math.PI, c = Math.cos(rot), f = c < 0, W = 440, H = 640, z = at(t, st + .2, st + .8, 'expoOut'); X.save(); X.translate(540, 1030 + 8 * Math.sin(t * 1.8) + (1 - z) * 200); X.globalAlpha = z; X.scale(Math.max(.02, Math.abs(c)), 1); card(X, -W / 2, -H / 2, W, H, 48, f ? P.acc : DK, .4);
  if (!f) ctx.text(X, '؟', 0, 105, { family: 'display', weight: 900, size: 300, color: P.mut });
  else { X.save(); X.beginPath(); X.roundRect(-W / 2, -H / 2, W, H, 48); X.clip(); for (let i = 0; i < 7; i++) JM.shape(X, i % 3, -170 + (i * 97) % 360, -260 + ((i * 163 + t * 40) % 560), 70 + 18 * (i % 3), t * .7 + i, [P.hi, P.clay, P.paper][i % 3], .55); X.restore();
    X.fillStyle = P.paper; X.beginPath(); X.arc(0, 0, 88 * Math.max(.01, pl), 0, 6.2832); X.fill(); X.fillStyle = P.acc; X.beginPath(); X.moveTo(-24 * pl, -40 * pl); X.lineTo(44 * pl, 0); X.lineTo(-24 * pl, 40 * pl); X.fill(); X.fillStyle = 'rgba(31,30,29,.25)'; X.beginPath(); X.roundRect(-170, 260, 340, 12, 6); X.fill(); X.fillStyle = P.paper; const q = 340 * JM.cl((t - w5.s - .8) / 2.6); if (q > 1) { X.beginPath(); X.roundRect(-170, 260, q, 12, 6); X.fill(); } } X.restore();
  JM.vwords(ctx, t, 'صمّمت فيديوها الأول', 'l3', 540, 1490, { size: 80, color: P.clay, off: 8 }); }

export function idea(t, lt, ctx) { const { X, P, at } = ctx, w5 = ctx.wordTime('l4', 5), w6 = ctx.wordTime('l4', 6), on = at(t, w6.s - .08, w6.s + .35, 'expoOut'); JM.bg(ctx, P.dark); JM.glow(ctx, 540, 930, 300 + 900 * on, P.acc, .08 + .5 * on);
  head(ctx, t, 'لا حاجة إلى', 'خبرة سابقة', 'l4', 3, { y: 350, c1: P.mut, c2: P.paper, s2: 118 });
  const st = at(t, ctx.wordTime('l4', 4).e - .1, ctx.wordTime('l4', 4).e + .3, 'expoInOut'); JM.bar(X, 190, 890, 460, st, P.acc, 14);
  const bx = 540, by = 910; X.save(); X.translate(bx, by); const z = at(lt, .1, .6, 'backOut') * (1 + .06 * on); X.scale(Math.max(.01, z) * 1.25, Math.max(.01, z) * 1.25); X.lineCap = X.lineJoin = 'round'; X.fillStyle = on > .02 ? `rgba(232,162,131,${.95 * on})` : 'rgba(0,0,0,0)'; X.strokeStyle = on > .5 ? P.paper : P.mut; X.lineWidth = 12; X.beginPath(); X.arc(0, -40, 140, Math.PI * .72, Math.PI * 2.28); X.quadraticCurveTo(64, 108, 60, 140); X.lineTo(-60, 140); X.quadraticCurveTo(-64, 108, -103, 55); X.closePath(); X.fill(); X.stroke();
  X.beginPath(); X.moveTo(-34, 135); X.lineTo(-40, -10); X.lineTo(-13, 22); X.lineTo(13, -10); X.lineTo(40, 22); X.lineTo(34, 135); X.lineWidth = 8; X.stroke(); X.lineWidth = 14; for (const q of [172, 202]) { X.beginPath(); X.moveTo(-48, q); X.lineTo(48, q); X.stroke(); }
  X.strokeStyle = P.hi; X.lineWidth = 11; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * .12) - .03, r1 = 185, r2 = 185 + 62 * on * (1 + .12 * Math.sin(t * 6 + i)); if (on > .05) { X.beginPath(); X.moveTo(Math.cos(a) * r1, -40 + Math.sin(a) * r1); X.lineTo(Math.cos(a) * r2, -40 + Math.sin(a) * r2); X.stroke(); } } X.restore();
  JM.vwords(ctx, t, 'تكفي فكرة', 'l4', 540, 1400, { size: 136, color: P.acc, off: 5 }); }

export function steps(t, lt, ctx) { const { X, P, at, lerp } = ctx, w = i => ctx.wordTime('l5', i).s; JM.bg(ctx, P.bg); JM.glow(ctx, 540, 900, 800, P.paper, .8);
  const s2 = at(t, w(2) - .1, w(2) + .4, 'expoOut'), go = at(t, w(3) + .25, w(3) + 1.5, 'linear'), ed = at(t, w(5), w(5) + .7, 'expoInOut'), pg = t < w(2) - .1 ? 0 : t < w(4) - .1 ? 1 : 2;
  ctx.text.slot(X, t, [[w(0) - .1, 'نبدأ بفكرتك'], [w(2) - .1, 'نكتبها لـ Claude'], [w(4) - .1, 'نعدّلها معًا']], { x: 540, y: 350, size: 100, family: 'display', weight: 900, color: P.ink });
  for (let i = 0; i < 3; i++) { const x = 760 - i * 220, k = i <= pg; if (i < 2) { X.fillStyle = i < pg ? P.acc : '#D9D4C7'; X.fillRect(x - 170, 451, 120, 8); } X.fillStyle = k ? P.acc : '#D9D4C7'; X.beginPath(); X.arc(x, 455, 42, 0, 6.2832); X.fill(); ctx.text(X, String(i + 1), x, 472, { family: 'num', weight: 700, size: 46, color: k ? P.paper : P.mut }); }
  // ورقة الفكرة تتحول لطلب
  const n = at(t, w(0), w(0) + .5, 'backOut'), y0 = lerp(900, 640, s2), sc = lerp(1.15, .92, s2); if (n > 0) { X.save(); X.translate(540, y0); X.rotate(-.05 * (1 - s2)); X.scale(n * sc, n * sc); card(X, -430, -100, 860, 200, 54, s2 > .5 ? DK : '#FFE9C9', .22); ctx.text(X, 'فيديو قصير لمشروع قهوتي', s2 > .5 ? 45 : 0, 24, { family: 'body', weight: 700, size: 58, color: s2 > .5 ? P.paper : P.ink });
    if (s2 > .5) { const pr = 1 - .18 * Math.sin(Math.PI * JM.cl((t - w(3) - .1) / .3)); X.fillStyle = P.acc; X.beginPath(); X.arc(-355, 0, 44 * pr, 0, 6.2832); X.fill(); X.strokeStyle = P.paper; X.lineWidth = 7; X.lineCap = X.lineJoin = 'round'; X.beginPath(); X.moveTo(-355, 18); X.lineTo(-355, -17); X.moveTo(-371, -2); X.lineTo(-355, -19); X.lineTo(-339, -2); X.stroke(); } X.restore(); }
  const v = at(t, w(3) + .1, w(3) + .6, 'backOut'); if (v > 0) { X.save(); X.translate(540, 1115); X.scale(v, v); card(X, -230, -345, 460, 690, 44, P.hi, .35); sample(ctx, -230, -345, 460, 690, t, go, ed); X.restore(); }
  // ملاحظات التعديل
  [['غيّر الخلفية', 5, 800, 890], ['كبّر العنوان', 7, 262, 1225]].forEach(([s, i, x, y]) => { const k = at(t, w(i) - .15, w(i) + .3, 'backOut'); if (k <= 0) return; X.save(); X.translate(x, y + 6 * Math.sin(t * 2.4 + i)); X.scale(k, k); card(X, -165, -52, 330, 104, 52, P.acc, .3); ctx.text(X, s, 0, 17, { family: 'display', weight: 800, size: 46, color: P.paper }); X.restore(); }); }

export function done(t, lt, ctx) { const { X, P, at } = ctx, s = ctx.wordTime('l6', 0).s; JM.bg(ctx, P.acc); JM.glow(ctx, 540, 960, 800, P.hi, .7);
  const f = ctx.wordTime('l6', 3).s; for (let i = 0; i < 46; i++) { const a = ctx.hash01(i, 3) * 6.283, v = 420 + 620 * ctx.hash01(i, 4), q = t - f; if (q < 0) break; const e = 1 - Math.exp(-q * 2.6); if (980 + Math.sin(a) * v * e < 620) continue; JM.shape(X, i % 3, 540 + Math.cos(a) * v * e * .8, 980 + Math.sin(a) * v * e + 120 * q * q * .3, 22 + 20 * ctx.hash01(i, 5), q * 2 + i, [P.paper, P.dark, '#FFE9C9'][i % 3], JM.cl(2.6 - q) * .9); }
  head(ctx, t, 'وفي جلسة واحدة', 'يكتمل فيديو كامل', 'l6', 3, { c1: P.dark, c2: P.paper, s1: 84, s2: 92 });
  const k = at(t, s - .2, s + .5, 'backOut'), sw = Math.sin((t - s) * 1.3) * .035; X.save(); X.translate(540, 1000); X.rotate(sw); X.scale(k * .98, k * .98); card(X, -277, -397, 554, 834, 60, P.dark, .5); sample(ctx, -257, -377, 514, 794, t, 1, 1, 46);
  const nk = at(t, ctx.wordTime('l6', 6).s - .1, ctx.wordTime('l6', 6).s + .4, 'backOut'); if (nk > 0) { X.save(); X.translate(0, 415); X.scale(nk, nk); card(X, -300, -62, 600, 124, 62, P.paper, .35); ctx.text(X, 'تصميم: ' + name(ctx), 0, 22, { family: 'display', weight: 900, size: 64, color: P.clay, maxWidth: 520 }); X.restore(); } X.restore(); }

export function needs(t, lt, ctx) { const { X, P, at } = ctx, w = i => ctx.wordTime('l7', i).s; JM.bg(ctx, P.bg); JM.glow(ctx, 540, 900, 800, P.paper, .8); JM.vwords(ctx, t, 'كل ما نحتاجه', 'l7', 540, 400, { size: 112, color: P.ink });
  const row = (y, at0, s, ic) => { const k = at(t, at0 - .15, at0 + .4, 'expoOut'); if (k <= 0) return; X.save(); X.globalAlpha = k; X.translate((1 - k) * 160, 0); card(X, 100, y, 880, 240, 56, P.paper); X.save(); X.translate(835, y + 120); ic(); X.restore(); ctx.text(X, s, 690, y + 145, { family: 'display', weight: 800, size: 58, color: P.ink, align: 'right', maxWidth: 430 }); const c = at(t, at0 + .35, at0 + .75, 'backOut'); if (c > 0) { X.fillStyle = P.acc; X.beginPath(); X.arc(195, y + 120, 48 * c, 0, 6.2832); X.fill(); ctx.drawPath(X, [[173, y + 121], [190, y + 139], [220, y + 103]], at(t, at0 + .5, at0 + .85), { width: 11, color: P.paper }); } X.restore(); };
  row(520, w(3), 'لابتوب شخصي', () => { X.strokeStyle = P.ink; X.lineWidth = 11; X.lineJoin = 'round'; X.beginPath(); X.roundRect(-72, -58, 144, 98, 12); X.stroke(); X.fillStyle = P.ink; X.beginPath(); X.roundRect(-98, 50, 196, 17, 8); X.fill(); X.fillStyle = P.acc; X.beginPath(); X.moveTo(-14, -30); X.lineTo(22, -9); X.lineTo(-14, 12); X.fill(); });
  row(800, w(5), 'اشتراك Claude Pro', () => { X.fillStyle = P.acc; X.beginPath(); X.roundRect(-78, -58, 156, 116, 34); X.fill(); X.beginPath(); X.moveTo(20, 50); X.lineTo(62, 88); X.lineTo(58, 40); X.fill(); ctx.text(X, 'Pro', 0, 19, { family: 'num', weight: 700, size: 54, color: P.paper, dir: 'ltr' }); });
  const k = at(t, ctx.wordTime('l7', 7).e + .05, ctx.wordTime('l7', 7).e + .5, 'expoOut'); if (k > 0) { X.save(); X.globalAlpha = k; X.translate(0, (1 - k) * 50); X.fillStyle = P.dark; X.beginPath(); X.roundRect(100, 1100, 880, 250, 56); X.fill(); ctx.text(X, 'المدة: من ساعتين ونصف إلى 3 ساعات', 540, 1200, { family: 'body', weight: 700, size: 50, color: P.paper, maxWidth: 800 }); ctx.text(X, 'حضوري أو أونلاين', 540, 1295, { family: 'display', weight: 800, size: 58, color: P.hi }); X.restore(); } }

export function support(t, lt, ctx) { const { X, P, at } = ctx, w = i => ctx.wordTime('l8', i).s; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 1000, 700, P.acc, .16);
  head(ctx, t, 'وبعد الجلسة…', 'نتابع معك، وندعمك', 'l8', 2, { c1: P.mut, c2: P.paper, s2: 88 });
  const bub = (y, right, col, tc, s, a, W) => { const k = at(t, a, a + .4, 'backOut'); if (k <= 0) return; const x = right ? 960 - W : 120; X.save(); X.translate(right ? 960 : 120, y + 170); X.scale(k, k); X.translate(right ? -960 : -120, -y - 170); card(X, x, y, W, 170, 60, col, .4); ctx.text(X, s, x + W / 2, y + 107, { family: 'body', weight: 700, size: 56, color: tc }); X.restore(); };
  bub(690, true, DK, P.paper, 'وقفت عند خطوة…', w(0) + .15, 600);
  const b = w(2) - .15; if (t > w(1) && t < b + .1) for (let i = 0; i < 3; i++) { X.fillStyle = P.acc; X.beginPath(); X.arc(170 + i * 50, 985 - 12 * Math.max(0, Math.sin(t * 9 - i)), 14, 0, 6.2832); X.fill(); }
  bub(910, false, P.acc, P.paper, 'لا بأس، نحلّها معًا', b, 640); bub(1130, true, DK, P.paper, 'اشتغلت!', w(4) + .15, 380); }
