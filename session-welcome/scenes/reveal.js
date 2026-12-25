import JM from './lib.js'; import * as F from './parts.js';
// المشهد السابق نفسه يصغر داخل نافذة Claude، ويظهر الطلب وشريط مشاهد هذا الفيديو وهي تشتغل
const L = ['hello', 'doubt', 'story', 'idea', 'steps', 'done', 'needs', 'support'];
MOTION.scene({ id: 'reveal', draw(t, lt, ctx) { const { X, P, at, lerp } = ctx, sc = ctx.timeline.scenes, S = id => sc.find(s => s.id === id), w = i => ctx.wordTime('l9', i).s;
  const mini = (id, tt, x, y, z, r) => { X.save(); X.beginPath(); X.roundRect(x, y, 1080 * z, 1920 * z, r); X.clip(); X.translate(x, y); X.scale(z, z); F[id](tt, tt - S(id).start, ctx); X.restore(); };
  JM.bg(ctx, P.bg); const k = at(lt, 0, .62, 'expoInOut'), z = lerp(1, .335, k), x = lerp(0, 540 - 540 * .335, k), y = lerp(0, 700, k), en = S('support').end;
  if (k > .3) { X.save(); X.globalAlpha = JM.cl((k - .3) * 2); F.card(X, 70, 560, 940, 830, 48, P.paper, .25); ['#E5735F', '#E9B44C', '#7DB38A'].forEach((c, i) => { X.fillStyle = c; X.beginPath(); X.arc(125 + i * 42, 620, 13, 0, 6.2832); X.fill(); }); ctx.text(X, 'Claude', 540, 640, { family: 'num', weight: 700, size: 52, color: P.acc, dir: 'ltr' }); X.restore(); }
  // المشاهد الأخرى يمين ويسار تشتغل
  const n = at(t, w(2), w(2) + .8, 'expoOut'); if (n > 0) [['hello', .5, 1.6, 745], ['steps', 2.2, 1.6, 745], ['done', .9, 1.8, 105], ['story', 3.2, 1.6, 105]].forEach(([id, a, d, xx], i) => { X.save(); X.globalAlpha = n; mini(id, S(id).start + a + JM.cl((t - w(2)) / 4) * d, xx + (xx > 540 ? 1 : -1) * (1 - n) * 120, 700 + (i % 2) * 328, .163, 22); X.restore(); });
  mini('support', en - .02, x, y, z, 46 * k);
  JM.rise(ctx, t, 'هذا الفيديو', 540, 330, S('reveal').start + .42, { size: 116, weight: 900, color: P.clay }); JM.vwords(ctx, t, 'صُمّم بالطريقة نفسها', 'l9', 540, 475, { size: 82, color: P.ink, off: 2 });
  const q = at(t, w(5) - .1, w(5) + .4, 'backOut'); if (q > 0) { X.save(); X.translate(540, 1480); X.scale(q, q); F.card(X, -400, -70, 800, 140, 70, P.acc, .3); X.restore(); JM.vwords(ctx, t, 'التي سنتعلمها معًا', 'l9', 540, 1502, { size: 66, color: P.paper, off: 5 }); } } });
