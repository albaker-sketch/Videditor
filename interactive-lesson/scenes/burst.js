import JM from './lib.js';
import { GRID } from './grid.js';
// الانفجار: الطلاب يضيئون ويرفعون أيديهم
MOTION.scene({ id: 'burst', transition: { type: 'flash', dur: 0.3 },
  setup(ctx) {
    const cols = [ctx.P.hi, ctx.P.acc, '#E8A9B6', ctx.P.ink, '#B8455E'];
    this.parts = ctx.particles2D({ count: 140, seed: 9, spawn: (i, r) => { const a = r() * 6.283, v = r.range(300, 1300);
      return { x: 960, y: 560, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, r: r.range(4, 11), color: cols[i % cols.length], delay: r.range(0, 0.15), life: r.range(1.0, 1.9), shape: i % 3 ? 'circle' : 'square' }; }, drag: 1.6 });
  },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.navy);
    JM.glow(ctx, 960, 600, 1000 * at(lt, 0, 0.8, 'expoOut'), P.bur, 0.85);
    JM.glow(ctx, 960, 600, 500, P.hi, 0.35 * (1 - at(lt, 0.2, 2.0)));
    this.parts.draw(X, lt, 1);
    GRID.forEach((g, i) => {
      const d = Math.hypot(g.c - 2.5, g.r - 1), k = at(lt, 0.15 + d * 0.12, 0.5 + d * 0.12, 'expoOut');
      const col = [P.hi, '#E8A9B6', P.ink][i % 3], raise = at(lt, 0.5 + d * 0.15, 0.85 + d * 0.15, 'expoOut') * (i % 4 === 3 ? 0 : 1);
      const hop = Math.sin(Math.PI * at(lt, 0.15 + d * 0.12, 0.6 + d * 0.12)) * 18;
      X.fillStyle = 'rgba(243,238,227,.10)'; X.fillRect(g.x - 62, g.y + 50, 124, 10);
      JM.student(X, g.x, g.y - hop, 100, k > 0.5 ? col : 'rgba(141,147,166,.35)', raise, 1);
    });
    JM.vwords(ctx, t, 'الحصة التفاعلية لا تحدث صدفة…', 'a1', 960, 230, { size: 80 });
    const L = ctx.text.layout(X, 'بل تُصمَّم', { family: 'display', weight: 900, size: 140 });
    ctx.text.drawLayout(X, L, 960, 410, { align: 'center', color: P.hi, perWord: (i) => { const w = ctx.wordTime('a1', 5 + i); const k = at(t, w.s - 0.08, w.s + 0.35, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 120, color: i === 0 ? P.ink : P.hi }; } });
  } });
