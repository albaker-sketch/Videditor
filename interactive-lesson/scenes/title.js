import JM from './lib.js';
// العنوان على خلفية فاتحة + خط الرحلة يرتسم
MOTION.scene({ id: 'title', transition: { type: 'iris', dur: 0.6, at: [960, 410] },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.cream);
    JM.glow(ctx, 960, 420, 900, '#FFFFFF', 0.5);
    const L1 = ctx.text.layout(X, 'تصميم حصة تفاعلية', { family: 'display', weight: 900, size: 140 });
    ctx.text.drawLayout(X, L1, 960, 400, { align: 'center', color: P.navy, perWord: (i) => { const w = ctx.wordTime('t1', i); const k = at(t, w.s - 0.08, w.s + 0.35, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 120, color: i === 2 ? P.bur : undefined }; } });
    const L2 = ctx.text.layout(X, 'من التهيئة إلى التقويم', { family: 'display', weight: 800, size: 72 });
    ctx.text.drawLayout(X, L2, 960, 540, { align: 'center', color: P.navy2, perWord: (i, w) => { const wt = ctx.wordTime('t1', 3 + i); const k = at(t, wt.s - 0.08, wt.s + 0.35, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 70, color: (i === 1 || i === 3) ? P.bur : undefined }; } });
    // خط الرحلة بأربع محطات (من اليمين لليسار)
    const lk = at(t, ctx.wordTime('t1', 4).s, ctx.wordTime('t1', 6).e + 0.2, 'cubicInOut');
    JM.bar(X, 460, 1460, 700, lk, P.navy, 6);
    [1460, 1127, 793, 460].forEach((x, i) => { const k = at(lk, i / 3 - 0.02, i / 3 + 0.08); if (k > 0) { JM.diamond(X, x, 700, 16 * k, i === 0 || i === 3 ? P.bur : P.acc); } });
    const ck = at(lt, 0.8, 1.4);
    ctx.text(X, 'ورشة عمل', 960, 200, { family: 'body', weight: 700, size: 40, color: P.acc, alpha: ck });
    JM.bar(X, 870, 1050, 228, ck, P.acc, 3);
  } });
