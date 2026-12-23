import JM from './lib.js';
// ثلاثة آراء حقيقية (حرفياً) تتكدس، والقلم يظلل أهم كلمة
const Q = [
  { w: 0, big: 'شرح واضح', n: 2, tx: ['«الشرح واضح', 'وسهل المتابعة»'], hl: 'واضح', sz: 88 },
  { w: 2, big: 'وتطبيق عملي', n: 2, tx: ['«بطبق ما تعلمته في', 'مشروعي التجاري', 'وعملي في المدرسة»'], hl: 'مشروعي التجاري', sz: 71 },
  { w: 4, big: 'ومهارات تبقى معك', n: 3, tx: ['«اكتسبت مهارات جديدة', 'أقدر أوظفها', 'في مجال عملي»'], hl: 'مهارات جديدة', sz: 65 }];
MOTION.scene({ id: 'quotes',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.bg); JM.glow(ctx, 540, 850, 800, '#FFFFFF', .7);
    ctx.text(X, 'من آراء المشاركين', 540, 255, { family: 'body', weight: 700, size: 44, color: P.mut, alpha: at(lt, .1, .5) });
    const T = Q.map(q => ctx.wordTime('l4', q.w).s - .22);
    Q.forEach((q, i) => { const s = T[i], k = at(t, s, s + .6, 'expoOut'); if (k <= 0) return; let back = 0; for (let j = i + 1; j < 3; j++) back += at(t, T[j], T[j] + .6, 'expoOut');
      X.save(); X.translate(540, 830 + (1 - k) * 1300 - back * 74); X.rotate((1 - k) * .16 + [-.018, .02, -.012][i]); const z = 1 - back * .07; X.scale(z, z);
      X.shadowColor = 'rgba(31,30,29,.22)'; X.shadowBlur = 60; X.shadowOffsetY = 26; X.fillStyle = [P.paper, P.dark, P.acc][i]; X.beginPath(); X.roundRect(-440, -370, 880, 740, 56); X.fill(); X.shadowColor = 'transparent';
      const fg = i === 0 ? P.ink : P.paper, ac = i === 2 ? P.clay : P.acc; X.globalAlpha = 1 - Math.min(1, back) * .75;
      const lh = q.sz * 1.62, y0 = 40 - (q.tx.length - 1) * lh / 2 + 30;
      q.tx.forEach((ln, j) => { const kl = at(t, s + .3 + j * .16, s + .75 + j * .16, 'cubicOut'), y = y0 + j * lh, o = { family: 'display', weight: 800, size: q.sz };
        if (ln.includes(q.hl)) { X.font = ctx.font('display', 800, q.sz); X.direction = 'rtl'; const full = X.measureText(ln).width, pre = X.measureText(ln.slice(0, ln.indexOf(q.hl))).width, hw = X.measureText(q.hl).width, kh = at(t, s + 1.0, s + 1.55, 'cubicInOut'); X.fillStyle = i === 0 ? 'rgba(217,119,87,.38)' : ac; X.beginPath(); if (kh > 0) { const r = full / 2 - pre + 10; X.roundRect(r - (hw + 20) * kh, y - q.sz * .82, (hw + 20) * kh, q.sz * 1.22, 14); X.fill(); } }
        ctx.text(X, ln, 0, y + (1 - kl) * 34, { ...o, color: fg, alpha: kl }); });
      X.restore();
      JM.vwords(ctx, t, q.big, 'l4', 540, 1440, { size: 84, color: P.clay, off: q.w, out: i < 2 ? T[i + 1] - .2 : undefined }); });
  } });
