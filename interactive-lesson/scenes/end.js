import JM from './lib.js';
// كرت النهاية: اسم الورشة ومقدمتها
MOTION.scene({ id: 'end', transition: { type: 'dip', dur: 0.6, color: '#0A1224' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.navy); JM.glow(ctx, 960, 400, 900, P.navy2, 0.9);
    JM.rise(ctx, t, 'تصميم حصة تفاعلية', 960, 300, ctx.scene.start + 0.2, { size: 104, weight: 900 });
    JM.rise(ctx, t, 'من التهيئة إلى التقويم', 960, 410, ctx.scene.start + 0.6, { size: 56, weight: 800, color: P.hi });
    const b = at(lt, 1.0, 1.8, 'expoOut');
    JM.bar(X, 610, 1310, 500, b, P.acc, 3); JM.diamond(X, 960, 500, 11, P.bur, b); JM.diamond(X, 960, 500, 6, P.hi, b);
    ctx.text(X, 'تقديم', 960, 600, { family: 'body', weight: 500, size: 36, color: P.mut, alpha: at(lt, 1.5, 1.9) });
    JM.rise(ctx, t, 'مها النعيمي', 960, 720, ctx.scene.start + 1.8, { size: 92, weight: 900, color: P.hi });
    JM.rise(ctx, t, 'نائب المدير للشؤون الأكاديمية', 960, 810, ctx.scene.start + 2.3, { family: 'body', size: 44, weight: 700 });
  } });
