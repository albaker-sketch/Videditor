import JM from './lib.js';
export function chapter(id, line, num, title, range) {
  MOTION.scene({ id, transition: { type: 'wipe', dur: 0.5, dir: 'rtl', bar: true, color: '#A99C7A' },
    draw(t, lt, ctx) {
      const { X, P, at } = ctx;
      JM.bg(ctx, P.clay); JM.glow(ctx, 960, 540, 900, '#3E1520', 0.6);
      ctx.text(X, range, 960, 330, { family: 'num', weight: 900, size: 64, color: P.acc, dir: 'ltr', alpha: at(lt, 0.1, 0.5) });
      JM.vwords(ctx, t, num, line, 960, 470, { size: 60, color: P.hi });
      const L = ctx.text.layout(X, title, { family: 'display', weight: 900, size: 110 });
      const n0 = 1;
      ctx.text.drawLayout(X, L, 960, 640, { align: 'center', color: P.ink, perWord: (i) => { const w = ctx.wordTime(line, Math.min(n0 + i, ctx.wordsOf(line).length - 1)); const k = at(t, w.s - 0.08, w.s + 0.35, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 90 }; } });
      const b = at(lt, 0.3, 1.1, 'expoOut');
      JM.bar(X, 560, 1360, 740, b, P.acc, 4); JM.diamond(X, 960, 740, 12, P.hi, b);
      JM.diamond(X, 540, 740, 8, P.acc, b); JM.diamond(X, 1380, 740, 8, P.acc, b);
    } });
}
