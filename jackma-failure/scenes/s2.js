import JM from './lib.js';
// التعريف: جاك ما شاباً + الاسم بالقلم
MOTION.scene({ id: 's2', start: 4.2, end: 10.0, transition: { type: 'dip', dur: 0.5, color: '#120609' },
  draw(t, lt, ctx) {
    const { X, P } = ctx;
    JM.bg(ctx);
    const R = { x: 1060, y: 100, w: 680, h: 880 };
    const kin = ctx.at(lt, 0.0, 1.2, 'cubicOut'), z = 1.14 - 0.12 * ctx.at(lt, 0, 5.8, 'sineOut');
    const out = 1 - ctx.at(lt, 5.35, 5.8, 'cubicIn');
    JM.glow(ctx, R.x + R.w / 2, R.y + R.h / 2, 760, P.clay, 0.55 * kin);
    X.save(); X.globalAlpha = out;
    JM.photo(ctx, 'young', R, { zoom: z, fx: 0.52, fy: 0.42, r: 6, alpha: kin, filter: `grayscale(${0.75 - 0.35 * kin}) contrast(1.08) brightness(${0.55 + 0.45 * kin})`, tint: P.clay, tintA: 0.22 });
    // تدرج يدمج طرف الصورة
    const g = X.createLinearGradient(R.x, 0, R.x + 160, 0); g.addColorStop(0, P.bg); g.addColorStop(1, 'rgba(42,15,23,0)');
    X.fillStyle = g; X.fillRect(R.x - 2, R.y, 162, R.h);
    JM.corners(X, R, 70, P.acc, ctx.at(lt, 0.7, 1.3, 'expoOut'));
    // الاسم يرتسم بالقلم (مسحة من اليمين)
    const L = ctx.text.layout(X, 'جاك ما', { family: 'display', weight: 900, size: 200 });
    const s0 = 1.0;
    const boxes = ctx.text.drawLayout(X, L, 560, 500, { align: 'center', color: P.acc,
      perWord: (i) => ({ reveal: ctx.at(lt, s0 + i * 0.45, s0 + i * 0.45 + 0.55, 'cubicInOut') }) });
    // سن القلم يمشي مع المسحة
    const total = ctx.at(lt, s0, s0 + 1.0, 'cubicInOut');
    if (total > 0 && total < 1) { const xR = 560 + L.width / 2 + 10, xp = xR - (L.width + 20) * total; JM.diamond(X, xp, 430, 10, P.hi); }
    JM.bar(X, 260, 860, 570, ctx.at(lt, 1.9, 2.6, 'expoOut'), P.acc, 5);
    JM.diamond(X, 236, 570, 11, P.acc, ctx.at(lt, 2.5, 2.7));
    JM.diamond(X, 884, 570, 11, P.acc, ctx.at(lt, 1.9, 2.1));
    JM.rise(ctx, t, 'مدرّس إنجليزي بسيط من الصين', 560, 680, ctx.scene.start + 2.3, { family: 'body', weight: 700, size: 56, gap: 0.08 });
    JM.rise(ctx, t, 'قبل أن يعرفه أحد…', 560, 775, ctx.scene.start + 3.3, { family: 'body', weight: 400, size: 46, color: P.mut, gap: 0.1 });
    X.restore();
    JM.watermark(ctx, 0.45 * kin * out);
  } });
