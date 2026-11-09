import JM from './lib.js';
import { GRID } from './grid.js';
// الختام: الطلاب كلهم مضيئون، والوعد
MOTION.scene({ id: 'close', transition: { type: 'push', dur: 0.6, dir: 'up', ease: 'expoInOut' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.bur); JM.glow(ctx, 960, 760, 900, '#3E1520', 0.7); JM.glow(ctx, 960, 300, 700, P.hi, 0.12);
    GRID.forEach((g, i) => { const k = at(lt, 0.1 + i * 0.03, 0.5 + i * 0.03, 'expoOut');
      const wave = Math.max(0, Math.sin(t * 3 - g.c * 0.6)) * 0.4;
      JM.student(X, g.x, g.y + 40, 96, [P.hi, P.cream, P.acc][i % 3], 0.6 + wave, k); });
    const b = JM.vwords(ctx, t, 'ورشة عملية… تنقل حصتك من التلقين إلى التفاعل', 'c1', 960, 220, { size: 66, hl: { 'التفاعل': P.hi, 'التلقين': 'rgba(243,238,227,.55)' } });
    const tw = b.find(x => x.text.includes('التلقين'));
    if (tw) { const w = ctx.wordTime('c1', 5); const k = at(t, w.e, w.e + 0.4, 'cubicOut'); if (k > 0) { X.fillStyle = P.hi; X.fillRect(tw.x + tw.w * (1 - k), tw.cy, tw.w * k, 5); } }
    JM.vwords(ctx, t, 'معاً… نصمم حصة لا تُنسى', 'c2', 960, 420, { size: 120, hl: { 'تُنسى': P.hi, 'لا': P.hi } });
  } });
