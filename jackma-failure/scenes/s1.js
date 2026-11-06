import JM from './lib.js';
// الهوك: ثلاث أختام «مرفوض» تنزل بقوة، ثم السؤال
MOTION.scene({ id: 's1', start: 0, end: 4.2,
  draw(t, lt, ctx) {
    const { X, P } = ctx;
    JM.bg(ctx);
    const hits = [0.22, 0.82, 1.22];
    const [dx, dy] = JM.shake(ctx, t, hits, 18);
    X.save(); X.translate(dx, dy);
    // خطوط الشعار بالخلفية
    JM.bar(X, 120, 760, 210, ctx.at(t, 0.05, 0.9, 'expoOut'), P.acc, 4, 0.35);
    JM.bar(X, 1160, 1800, 880, ctx.at(t, 0.3, 1.1, 'expoOut'), P.acc, 4, 0.35);
    JM.diamond(X, 1100, 880, 12, P.acc, 0.5 * ctx.at(t, 0.9, 1.2));
    JM.diamond(X, 820, 210, 12, P.acc, 0.5 * ctx.at(t, 0.6, 0.9));
    const dim = 1 - 0.78 * ctx.at(t, 1.75, 2.3, 'cubicInOut');
    const drift = ctx.at(t, 1.75, 4.2, 'sineInOut');
    JM.glow(ctx, 960, 520, 700, JM.REJ, 0.18 * ctx.at(t, 0.2, 0.5) * dim);
    JM.stamp(ctx, 560 - 30 * drift, 330, ctx.prog(t, hits[1], hits[1] + 0.22), { size: 82, rot: 0.14, seed: 2, alpha: dim });
    JM.stamp(ctx, 1400 + 30 * drift, 700, ctx.prog(t, hits[2], hits[2] + 0.22), { size: 92, rot: -0.24, seed: 3, alpha: dim });
    JM.stamp(ctx, 960, 500 - 20 * drift, ctx.prog(t, hits[0], hits[0] + 0.25), { size: 150, rot: -0.12, seed: 1, alpha: dim, scale: 1 + 0.08 * drift });
    // السؤال
    const out = 3.85;
    JM.rise(ctx, t, 'ماذا لو رُفضت…', 960, 520, 1.95, { size: 118, weight: 900, out });
    JM.rise(ctx, t, 'في كل مكان؟', 960, 690, 2.75, { size: 118, weight: 900, color: P.acc, out });
    X.restore();
  } });
