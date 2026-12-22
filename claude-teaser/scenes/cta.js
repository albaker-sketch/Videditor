import JM from './lib.js';
// الدعوة الأخيرة على البرتقالي
MOTION.scene({ id: 'cta', transition: { type: 'wipe', dur: 0.5, dir: 'up', bar: true, color: '#1F1E1D' },
  setup(ctx) { const r = ctx.rng('c'); this.sh = Array.from({ length: 18 }, (_, i) => ({ k: i % 3, x: r.range(60, 1020), y: r.range(200, 1750), s: r.range(30, 80), sp: r.range(0.3, 1.2), ph: r() * 6 })); },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.acc); JM.glow(ctx, 540, 900, 900, P.hi, 0.5);
    this.sh.forEach((s, i) => JM.shape(X, s.k, s.x + 20 * Math.sin(lt * s.sp + s.ph), s.y - lt * 40 * s.sp, s.s, lt * s.sp + s.ph, i % 2 ? P.paper : P.clay, 0.28 * at(lt, 0.1 + i * 0.02, 0.5 + i * 0.02)));
    JM.vwords(ctx, t, 'تعال…', 'l7', 540, 760, { family: 'display', weight: 900, size: 150, color: P.paper });
    JM.vwords(ctx, t, 'واصنع فيديوك الأول', 'l7', 540, 960, { family: 'display', weight: 900, size: 92, color: P.paper, off: 1 });
    JM.vwords(ctx, t, 'بنفسك', 'l7', 540, 1150, { family: 'display', weight: 900, size: 130, color: P.ink, off: 4 });
  } });
