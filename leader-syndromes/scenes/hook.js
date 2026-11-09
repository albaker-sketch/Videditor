import JM from './lib.js';
// الهوك: تخطيط قلب مستقر يضطرب مع كلمة «متلازمة»
MOTION.scene({ id: 'hook',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx);
    const T1 = ctx.wordTime('h2', 3).s;            // «متلازمة»
    const x0 = 80, x1 = 1840, y0 = 640, dur = ctx.scene.dur;
    const cur = x0 + (x1 - x0) * Math.min(1, lt / (dur - 0.3));
    const xT = x0 + (x1 - x0) * Math.min(1, (T1 - ctx.scene.start) / (dur - 0.3));
    const f = x => {
      if (x < xT) { const p = ((x - x0) % 300) / 300; if (p > 0.42 && p < 0.58) { const q = (p - 0.42) / 0.16; return q < 0.25 ? -30 * q / 0.25 : q < 0.5 ? -30 + 170 * (q - 0.25) / 0.25 : q < 0.75 ? 140 - 230 * (q - 0.5) / 0.25 : -90 + 90 * (q - 0.75) / 0.25; } return 0; }
      const u = x - xT; return Math.sin(u * 0.09) * 60 * Math.sin(u * 0.013) + Math.sin(u * 0.31) * 25 + (ctx.hash01(Math.floor(u / 14), 3) - 0.5) * 120;
    };
    X.save(); X.lineWidth = 5; X.lineJoin = 'round';
    X.strokeStyle = P.acc; X.beginPath();
    for (let x = x0; x <= Math.min(cur, xT); x += 3) X.lineTo(x, y0 - f(x)); X.stroke();
    if (cur > xT) { X.strokeStyle = JM.REJ; X.beginPath(); for (let x = xT; x <= cur; x += 3) X.lineTo(x, y0 - f(x)); X.stroke(); }
    X.restore();
    JM.glow(ctx, cur, y0 - f(cur), 120, cur > xT ? JM.REJ : P.hi, 0.8);
    JM.diamond(X, cur, y0 - f(cur), 9, P.ink);
    const out1 = ctx.lineSpan('h2').s - 0.3;
    JM.vwords(ctx, t, 'قد يكون مديرك مجتهداً… مخلصاً…', 'h1', 960, 330, { size: 92, out: out1, hl: { 'مجتهداً': P.hi, 'مخلصاً': P.hi } });
    JM.vwords(ctx, t, 'لكنه يعاني من متلازمة…', 'h2', 960, 300, { size: 92, hl: { 'متلازمة': '#E07A93' } });
    // السطر الثاني يستخدم بقية كلمات h2 (4..6)
    const L = ctx.text.layout(X, 'لا يعرف اسمها', { family: 'display', weight: 900, size: 92 });
    ctx.text.drawLayout(X, L, 960, 440, { align: 'center', color: P.ink, perWord: (i) => { const w = ctx.wordTime('h2', 4 + i); const k = at(t, w.s - 0.08, w.s + 0.32, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 80 }; } });
    JM.watermark(ctx, 0.5);
  } });
