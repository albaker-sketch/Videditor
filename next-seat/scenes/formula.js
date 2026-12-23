import JM from './lib.js';
// النوافذ المعقدة تطيح، وتبقى: فكرة + Claude
MOTION.scene({ id: 'formula',
  setup(ctx) { const r = ctx.rng('w'); this.w = Array.from({ length: 9 }, (_, i) => ({ x: 190 + (i % 3) * 350 + r.range(-50, 50), y: 420 + Math.floor(i / 3) * 270 + r.range(-40, 40), w: r.range(300, 400), h: r.range(210, 290), rot: r.range(-.12, .12), vx: r.range(-260, 260), sp: r.range(-3, 3), k: i % 3, d: r.range(0, .22) })); },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.dark);
    const drop = ctx.wordTime('l3', 2).s + .32, wf = ctx.wordTime('l3', 4).s, wc = ctx.wordTime('l3', 5).s;
    this.w.forEach((o, i) => { const k = at(lt, .02 + i * .035, .32 + i * .035, 'backOut'); if (k <= 0) return; const q = Math.max(0, t - drop - o.d), y = o.y + 2600 * q * q - 260 * q; if (y > 2300) return;
      X.save(); X.translate(o.x + o.vx * q, y); X.rotate(o.rot + o.sp * q); X.scale(k, k); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 30; X.fillStyle = '#34322F'; X.beginPath(); X.roundRect(-o.w / 2, -o.h / 2, o.w, o.h, 16); X.fill(); X.shadowColor = 'transparent';
      X.fillStyle = '#4A4743'; X.fillRect(-o.w / 2, -o.h / 2 + 14, o.w, 26); for (let j = 0; j < 5; j++) { const yy = -o.h / 2 + 66 + j * 32; X.fillStyle = '#6A665F'; X.fillRect(-o.w / 2 + 20, yy, o.w - 40, 6); X.fillStyle = j % 2 ? P.mut : P.hi; if (o.k === 0) { X.beginPath(); X.arc(-o.w / 2 + 40 + ((j * 97 + i * 41) % (o.w - 80)), yy + 3, 10, 0, 6.2832); X.fill(); } else X.fillRect(-o.w / 2 + 20, yy - 6, 40 + ((j * 71 + i * 53) % (o.w - 110)), 18); } X.restore(); });
    JM.vwords(ctx, t, 'لا برامج معقّدة', 'l3', 540, 1400, { size: 92, color: P.paper, out: ctx.wordTime('l3', 3).s - .12 });
    JM.vwords(ctx, t, 'فقط', 'l3', 540, 520, { size: 84, color: P.mut, off: 3 });
    const box = (s, x, tm, fill, col, fam) => { const k = at(t, tm - .08, tm + .34, 'backOut'); if (k <= 0) return; X.save(); X.translate(x, 860); X.scale(k, k); X.fillStyle = fill; X.beginPath(); X.roundRect(-205, -125, 410, 250, 60); X.fill(); ctx.text(X, s, 0, 28, { family: fam, weight: fam === 'num' ? 700 : 900, size: 92, color: col, dir: fam === 'num' ? 'ltr' : undefined }); X.restore(); };
    box('فكرة', 785, wf, P.paper, P.ink, 'display'); box('Claude', 295, wc, P.acc, P.paper, 'num');
    const p = at(t, wc - .1, wc + .25, 'backOut'); if (p > 0) { X.save(); X.translate(540, 860); X.scale(p, p); X.fillStyle = P.dark; X.beginPath(); X.arc(0, 0, 58, 0, 6.2832); X.fill(); X.fillStyle = P.hi; X.fillRect(-28, -6, 56, 12); X.fillRect(-6, -28, 12, 56); X.restore(); }
    const e = at(t, wc + .45, wc + .85, 'backOut'); if (e > 0) { X.save(); X.translate(540, 1230); X.scale(e, e); X.fillStyle = 'rgba(217,119,87,.22)'; X.beginPath(); X.arc(0, 0, 150 + 14 * Math.sin(t * 7), 0, 6.2832); X.fill(); X.fillStyle = P.acc; X.beginPath(); X.arc(0, 0, 108, 0, 6.2832); X.fill(); X.fillStyle = P.paper; X.beginPath(); X.moveTo(-30, -48); X.lineTo(54, 0); X.lineTo(-30, 48); X.closePath(); X.fill(); X.restore(); }
  } });
