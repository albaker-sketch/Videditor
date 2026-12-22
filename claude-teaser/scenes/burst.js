import JM from './lib.js';
// الرد يتدفق ثم ينفجر أشكالاً وتتجمع جملة «فيلم موشن جرافيك كامل»
MOTION.scene({ id: 'burst', transition: { type: 'cut' },
  setup(ctx) {
    const cols = [ctx.P.acc, ctx.P.paper, ctx.P.hi, ctx.P.clay];
    this.parts = ctx.particles2D({ count: 120, seed: 4, spawn: (i, r) => { const a = r() * 6.283, v = r.range(400, 1500);
      return { x: 540, y: 700, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: r.range(5, 13), color: cols[i % 4], delay: 0, life: r.range(0.8, 1.6), shape: i % 2 ? 'circle' : 'square' }; }, drag: 1.8 });
    const rr = ctx.rng('sh'); this.shapes = Array.from({ length: 14 }, (_, i) => ({ k: i % 3, s: rr.range(50, 120), a: rr() * 6.283, d: rr.range(330, 470), rot: rr.range(-2, 2), col: cols[i % 4], ph: rr() * 6 }));
  },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    const boom = ctx.wordTime('l2', 3).s - 0.05, kb = at(t, boom, boom + 0.5, 'expoOut');
    // الخلفية: داكنة ثم تدفى
    JM.bg(ctx, P.dark);
    X.save(); X.globalAlpha = at(t, boom, boom + 1.2, 'cubicOut'); JM.bg(ctx, '#2B1D17'); X.restore();
    JM.glow(ctx, 540, 900, 900, P.acc, 0.12 + 0.35 * kb * (1 - at(t, boom + 0.3, boom + 1.5)));
    // فقاعة الطلب تطلع فوق
    const up = at(lt, 0, 0.5, 'expoOut');
    const l2s = ctx.lineSpan('l2').s, fl = 1 - at(t, l2s - 0.15, l2s + 0.25);
    X.save(); X.globalAlpha = fl; X.fillStyle = '#2A2927'; X.beginPath(); X.roundRect(330, 300 + (1 - up) * 700, 660, 110, 40); X.fill();
    ctx.text(X, 'صمّم لي فيديو موشن جرافيك لورشتي', 960, 370 + (1 - up) * 700, { family: 'body', weight: 700, size: 36, color: P.paper, align: 'right' });
    // أسطر الرد تتدفق
    for (let i = 0; i < 9; i++) { const k = at(lt, 0.25 + i * 0.07, 0.5 + i * 0.07, 'expoOut'); const w = 280 + ((i * 137) % 480);
      X.fillStyle = i % 3 === 1 ? P.acc : 'rgba(240,238,230,.55)'; X.globalAlpha = fl * k; X.beginPath(); X.roundRect(990 - w * k, 480 + i * 52, w * k, 22, 11); X.fill(); }
    X.restore();
    if (t >= boom) this.parts.draw(X, t - boom, 1);
    // أشكال تدور حول الجملة
    this.shapes.forEach((s, i) => { const k = at(t, boom + i * 0.03, boom + 0.6 + i * 0.03, 'expoOut'); if (k <= 0) return;
      const a = s.a + lt * 0.25, d = (s.d + 140) * (0.4 + 0.6 * k); JM.shape(X, s.k, 540 + Math.cos(a) * d, 920 + Math.sin(a) * d * 0.9 + 12 * Math.sin(lt * 2 + s.ph), s.s * k, s.rot * lt, s.col, 0.7); });
    JM.vwords(ctx, t, 'فتتحوّل أمامك', 'l2', 540, 760, { family: 'display', weight: 800, size: 70, color: P.paper });
    JM.vwords(ctx, t, 'إلى فيلم موشن جرافيك', 'l2', 540, 950, { family: 'display', weight: 900, size: 76, color: P.paper, off: 2 });
    JM.vwords(ctx, t, 'كامل!', 'l2', 540, 1140, { family: 'display', weight: 900, size: 150, color: P.acc, off: 6 });
  } });
