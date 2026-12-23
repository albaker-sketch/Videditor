import JM from './lib.js';
// جدار فيديوهات: «خرج كل مشارك بفيديو من تصميمه»
const WORDS = ['إعلان', 'درس', 'قصة', 'منتج', 'شرح', 'عرض', 'فكرة', 'مشروع'];
export function face(X, w, h, i, ctx) {
  const P = ctx.P, B = [P.acc, P.dark, P.paper, P.clay, '#2B2926', P.hi][i % 6], F = [P.paper, P.acc, P.ink, P.paper, P.hi, P.dark][i % 6];
  X.fillStyle = B; X.beginPath(); X.roundRect(0, 0, w, h, w * .07); X.fill(); X.save(); X.beginPath(); X.roundRect(0, 0, w, h, w * .07); X.clip();
  const r = ctx.seeded(i * 7 + 3), k = i % 5;
  if (k === 0) for (let j = 0; j < 9; j++) JM.shape(X, j % 3, r() * w, h * .1 + r() * h * .5, w * (.1 + r() * .18), r() * 6, F, .3 + r() * .7);
  if (k === 1) for (let j = 0; j < 17; j++) { const b = h * (.05 + .27 * Math.abs(Math.sin(j * .9 + i))); X.fillStyle = F; X.beginPath(); X.roundRect(w * (.1 + j * .047), h * .36 - b / 2, w * .026, b, 9); X.fill(); }
  if (k === 2) for (let j = 0; j < 5; j++) { const b = h * (.1 + .08 * j); X.fillStyle = F; X.globalAlpha = .4 + j * .15; X.beginPath(); X.roundRect(w * (.75 - j * .155), h * .6 - b, w * .11, b, 8); X.fill(); }
  if (k === 3) for (let j = 0; j < 5; j++) { X.strokeStyle = F; X.globalAlpha = 1 - j * .17; X.lineWidth = w * .03; X.beginPath(); X.arc(w / 2, h * .36, w * (.08 + j * .085), j, j + 4.4); X.stroke(); }
  if (k === 4) { X.strokeStyle = F; X.lineWidth = w * .035; X.lineCap = 'round'; X.beginPath(); for (let a = 0; a <= 40; a++) X.lineTo(w * (.1 + a * .02), h * (.36 - .13 * Math.sin(a * .32 + i))); X.stroke(); }
  X.globalAlpha = 1; ctx.text(X, WORDS[i % 8], w / 2, h * .78, { family: 'display', weight: 900, size: w * .17, color: F, maxWidth: w * .8 });
  X.fillStyle = F; X.globalAlpha = .3; X.fillRect(w * .1, h * .9, w * .8, h * .009); X.globalAlpha = 1; X.fillRect(w * .1, h * .9, w * (.2 + r() * .5), h * .009); X.restore();
}
MOTION.scene({ id: 'wall', blur: [[.5, 2.9]],
  setup(ctx) { this.wall = ctx.slideWall({ cols: 7, rows: 5, hero: 17, win: { x: 215, y: 235, w: 650, h: 1000, r: 46 }, texW: 520, slab: '#D8D3C6',
      times: { pop: [-.4, .7], fly: [0, 2.7], land: [2.5, 3.7] }, from: { cam: [-10, 7, 17], look: [1.5, -1.5, 0], roll: -.22 }, via: { cam: [6, -3.5, 15], look: [-2.4, 1.1, 0], roll: .1 },
      card: (X, w, h, i) => face(X, w, h, i, ctx) }); },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.bg); this.wall.draw(X, lt);
    const w2 = ctx.wordTime('l2', 2).s, s = at(t, w2 - .6, w2 - .1), gy = ctx.lerp(1080, 1242, at(lt, 2.6, 3.7)), g = X.createLinearGradient(0, gy, 0, gy + 300); g.addColorStop(0, 'rgba(240,238,230,0)'); g.addColorStop(.55, 'rgba(240,238,230,.96)'); g.addColorStop(1, P.bg); X.save(); X.globalAlpha = s; X.fillStyle = g; X.fillRect(0, gy, 1080, 1920 - gy); X.restore();
    // زر تشغيل على البطل
    const k = at(lt, 3.75, 4.15, 'backOut'); if (k > 0) { X.save(); X.translate(540, 700); X.scale(k, k); X.fillStyle = P.paper; X.shadowColor = 'rgba(0,0,0,.3)'; X.shadowBlur = 40; X.beginPath(); X.arc(0, 0, 88, 0, 6.2832); X.fill(); X.shadowColor = 'transparent'; X.fillStyle = P.acc; X.beginPath(); X.moveTo(-24, -40); X.lineTo(44, 0); X.lineTo(-24, 40); X.closePath(); X.fill(); X.restore(); }
    JM.vwords(ctx, t, 'خرج كل مشارك', 'l2', 540, 1420, { size: 88, color: P.ink, off: 2 });
    JM.vwords(ctx, t, 'بفيديو من تصميمه', 'l2', 540, 1555, { size: 88, color: P.clay, off: 5 });
  } });
