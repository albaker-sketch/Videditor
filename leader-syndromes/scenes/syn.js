import JM from './lib.js';
import { SYN } from './data.js';
import { ICONS } from './icons.js';

// خانة الشرائح (chips) — تلف من اليمين لليسار
function chipLayout(ctx, X, items, maxW, size) {
  X.save(); X.font = ctx.font('body', 700, size);
  const pad = size * 0.6, gap = 12, lines = [[]]; let w = 0;
  for (const it of items) {
    const cw = X.measureText(it).width + pad * 2;
    if (w > 0 && w + gap + cw > maxW) { lines.push([]); w = 0; }
    lines[lines.length - 1].push({ it, cw }); w += (w > 0 ? gap : 0) + cw;
  }
  X.restore(); return { lines, pad, gap, size };
}

const ROWS = [
  { key: 'show', label: 'السلوك الظاهر', col: P => P.ink },
  { key: 'risk', label: 'الخطر القيادي', col: () => JM.REJ },
  { key: 'alt', label: 'السلوك البديل', col: P => P.hi },
];

function rowIcon(X, k, x, y, col) {
  X.save(); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = 3.5; X.lineCap = 'round'; X.lineJoin = 'round';
  if (k === 0) { X.beginPath(); X.ellipse(x, y, 15, 9, 0, 0, 6.2832); X.stroke(); X.beginPath(); X.arc(x, y, 4.5, 0, 6.2832); X.fill(); }
  if (k === 1) { X.beginPath(); X.moveTo(x, y - 13); X.lineTo(x + 14, y + 11); X.lineTo(x - 14, y + 11); X.closePath(); X.stroke(); X.fillRect(x - 1.5, y - 5, 3, 8); X.fillRect(x - 1.5, y + 5, 3, 3); }
  if (k === 2) { X.beginPath(); X.moveTo(x - 11, y + 1); X.lineTo(x - 3, y + 9); X.lineTo(x + 12, y - 8); X.stroke(); }
  X.restore();
}

export function synScene(n) {
  const d = SYN[n - 1], id = 'sy' + n, L = ['l' + n + 'a', 'l' + n + 'b', 'l' + n + 'c'];
  MOTION.scene({ id, transition: { type: 'push', dur: 0.55, dir: 'rtl', ease: 'expoInOut' },
    draw(t, lt, ctx) {
      const { X, P, at } = ctx;
      JM.bg(ctx);
      const sp = L.map(l => ctx.lineSpan(l));
      const ph = { t, lt, a: at(t, sp[0].s, sp[0].s + 0.7, 'cubicOut'), b: at(t, sp[1].s, sp[1].s + 0.7, 'cubicOut'), c: at(t, sp[2].s, sp[2].s + 0.8, 'cubicInOut'), sp };
      JM.glow(ctx, 380, 560, 520, ph.c > 0.5 ? P.acc : P.clay, 0.35 + 0.15 * ph.c);

      // ── الرأس: الرقم + الاسم ──
      const hk = at(lt, 0.15, 0.7, 'expoOut');
      ctx.text(X, String(n).padStart(2, '0'), 1800, 190, { family: 'num', weight: 900, size: 88, color: P.acc, dir: 'ltr', align: 'right', alpha: hk });
      const nameL = ctx.text.layout(X, 'متلازمة ' + d.name, { family: 'display', weight: 900, size: 70 });
      ctx.text.drawLayout(X, nameL, 1650, 182, { align: 'right', color: P.ink,
        perWord: (i) => { const k = at(lt, 0.25 + i * 0.08, 0.7 + i * 0.08, 'expoOut'); return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 60, color: i === 0 ? P.mut : undefined }; } });
      JM.bar(X, 700, 1800, 232, at(lt, 0.3, 1.0, 'expoOut'), P.acc, 3, 0.6);
      JM.diamond(X, 690, 232, 8, P.acc, at(lt, 0.9, 1.1));

      // ── الخانات الثلاث ──
      const RX = 700, RW = 1100, RH = 196, ys = [262, 478, 694];
      ROWS.forEach((r, k) => {
        const s = sp[k].s - 0.12, kin = at(t, s, s + 0.5, 'expoOut'); if (kin <= 0) return;
        const active = (t >= s && (k === 2 || t < sp[k + 1].s - 0.12)), y = ys[k], col = r.col(P);
        const dim = active ? 1 : 0.62;
        X.save(); X.globalAlpha = kin * dim; X.translate((1 - kin) * -40, 0);
        X.fillStyle = k === 2 ? 'rgba(169,156,122,.12)' : 'rgba(243,238,227,.05)';
        X.beginPath(); X.roundRect(RX, y, RW, RH, 18); X.fill();
        X.fillStyle = col; X.beginPath(); X.roundRect(RX + RW - 8, y, 8, RH, [0, 18, 18, 0]); X.fill();
        rowIcon(X, k, RX + RW - 44, y + 40, col);
        ctx.text(X, r.label, RX + RW - 72, y + 51, { family: 'body', weight: 700, size: 30, color: col, align: 'right' });
        if (k === 0) {
          const TL = ctx.text.layout(X, d.show, { family: 'body', weight: 500, size: 38, maxWidth: RW - 90, lineHeight: 1.5 });
          ctx.text.drawLayout(X, TL, RX + RW - 40, y + 112 + (TL.lines.length === 1 ? 14 : 0), { align: 'right', color: P.ink,
            perWord: (i) => { const kw = at(t, s + 0.15 + i * 0.05, s + 0.5 + i * 0.05, 'cubicOut'); return { alpha: kw, dy: (1 - kw) * 14 }; } });
        } else {
          const items = d[r.key].split('+').map(x => x.trim());
          let CL = chipLayout(ctx, X, items, RW - 90, 32); if (CL.lines.length > 2) CL = chipLayout(ctx, X, items, RW - 90, 27);
          const lh = CL.size * 1.8, y0 = y + (CL.lines.length === 1 ? 128 : 108);
          let idx = 0;
          CL.lines.forEach((line, li) => {
            let xr = RX + RW - 40;
            line.forEach(({ it, cw }) => {
              const kc = at(t, s + 0.2 + idx * 0.18, s + 0.6 + idx * 0.18, 'expoOut'); idx++;
              const cy = y0 + li * lh;
              if (kc > 0) {
                X.save(); X.globalAlpha *= kc; X.translate(xr - cw / 2, cy); X.scale(0.94 + 0.06 * kc, 0.94 + 0.06 * kc);
                X.fillStyle = k === 1 ? 'rgba(184,69,94,.22)' : 'rgba(207,193,154,.22)';
                X.beginPath(); X.roundRect(-cw / 2, -CL.size * 0.82, cw, CL.size * 1.55, CL.size * 0.78); X.fill();
                ctx.text(X, it, 0, CL.size * 0.18, { family: 'body', weight: 700, size: CL.size, color: k === 1 ? '#E8A9B6' : P.hi });
                X.restore();
              }
              xr -= cw + CL.gap;
            });
          });
        }
        X.restore();
      });

      // ── الرسم التوضيحي ──
      const B = { x: 120, y: 262, w: 520, h: 628 };
      const fk = at(lt, 0.1, 0.6, 'expoOut');
      X.save(); X.globalAlpha = fk;
      X.fillStyle = 'rgba(243,238,227,.035)'; X.beginPath(); X.roundRect(B.x, B.y, B.w, B.h, 22); X.fill();
      X.strokeStyle = ph.c > 0.5 ? P.acc : 'rgba(169,156,122,.35)'; X.lineWidth = 2; X.stroke();
      X.save(); X.beginPath(); X.roundRect(B.x, B.y, B.w, B.h, 22); X.clip();
      X.translate(B.x + B.w / 2, B.y + B.h / 2 + 10);
      ICONS[n - 1](ctx, X, ph);
      X.restore();
      // شقوق مع الخطر، تختفي مع البديل
      const crk = ph.b * (1 - ph.c);
      if (crk > 0) {
        const paths = [[[B.x + 6, B.y + 90], [B.x + 80, B.y + 140], [B.x + 120, B.y + 230], [B.x + 210, B.y + 260]],
                       [[B.x + B.w - 6, B.y + B.h - 140], [B.x + B.w - 90, B.y + B.h - 170], [B.x + B.w - 130, B.y + B.h - 260]],
                       [[B.x + 120, B.y + 230], [B.x + 100, B.y + 330]]];
        X.save(); X.globalAlpha = fk * crk;
        paths.forEach((p, i) => ctx.drawPath(X, p, at(t, sp[1].s + i * 0.12, sp[1].s + 0.4 + i * 0.12), { width: 4, color: JM.REJ, smooth: false }));
        X.restore();
      }
      X.restore();
      if (ph.c > 0) JM.corners(X, B, 50, P.hi, ph.c, 4);

      // تقدّم: 10 معيّنات
      for (let i = 0; i < 10; i++) {
        const x = B.x + B.w / 2 + (4.5 - i) * 40, y = 950, cur = i === n - 1;
        JM.diamond(X, x, y, cur ? 10 : 6, i < n - 1 ? P.acc : (cur ? P.hi : 'rgba(243,238,227,.25)'), fk);
      }
      JM.watermark(ctx, 0.5 * fk);
    } });
}
