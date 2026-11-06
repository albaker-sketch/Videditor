import JM from './lib.js';
// نقطة التحول: الرسائل تتطاير ثم تتجمع درجات سلّم، والخلفية تدفى من العنابي الداكن للعنابي
const STEPS = 7;
MOTION.scene({ id: 's4', start: 41.2, end: 50.0,
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    // الخلفية تتحول
    const warm = at(lt, 2.0, 6.0, 'sineInOut');
    JM.bg(ctx, P.bg);
    X.save(); X.globalAlpha = warm; JM.bg(ctx, P.clay); X.restore();
    JM.glow(ctx, 960, 900, 900, P.acc, 0.12 + 0.18 * warm);

    const LET = globalThis.JM_LETTERS, letter = globalThis.JM_letter;
    // مواضع الدرجات (من اليسار تحت إلى اليمين فوق — الصعود باتجاه القراءة العربية؟ لا: نصعد لليمين نحو المستقبل)
    const sw = 200, sh = 74, x0 = 250, y0 = 930;
    const stepPos = i => ({ x: x0 + i * sw + sw / 2, y: y0 - i * sh - sh / 2 });

    // 1) الرسائل: من الكومة → تتطاير → تصير درجات
    const ex = at(lt, 0.15, 1.1, 'expoOut');           // انفجار
    const form = at(lt, 1.3, 2.6, 'cubicInOut');        // تجمّع
    LET.forEach((l, i) => {
      const a = (i * 2.399) % 6.283, fly = 520 + 260 * ((i * 0.37) % 1);
      const ex1 = { x: l.x + Math.cos(a) * fly * ex, y: l.y + Math.sin(a) * fly * 0.7 * ex, r: l.r + ex * (i % 2 ? 1.4 : -1.2) };
      const si = i % STEPS, sp = stepPos(si);
      const tx = sp.x, ty = sp.y - (i >= STEPS ? 0 : 0);
      const fi = at(lt, 1.3 + si * 0.08, 2.4 + si * 0.08, 'cubicInOut');
      const x = ctx.lerp(ex1.x, tx, fi), y = ctx.lerp(ex1.y, ty, fi), r = ctx.lerp(ex1.r, 0, fi);
      const sc = ctx.lerp(1, 0.7, fi), alpha = 1 - at(lt, 2.2 + si * 0.08, 2.6 + si * 0.08);
      if (alpha > 0) letter(ctx, X, x, y, r, sc, alpha, i + 1);
    });
    // 2) الدرجات الصلبة تظهر مكان الرسائل
    for (let i = 0; i < STEPS; i++) {
      const k = at(lt, 2.1 + i * 0.08, 2.6 + i * 0.08, 'expoOut'); if (k <= 0) continue;
      const sp = stepPos(i), lit = at(lt, 3.4 + i * 0.32, 3.7 + i * 0.32, 'cubicOut');
      X.save(); X.globalAlpha = k;
      X.fillStyle = 'rgba(243,238,227,.10)'; X.fillRect(sp.x - sw / 2, sp.y - sh / 2, sw - 6, y0 - (sp.y - sh / 2));
      X.fillStyle = lit > 0.5 ? P.acc : 'rgba(243,238,227,.55)';
      X.fillRect(sp.x - sw / 2, sp.y - sh / 2, (sw - 6), 10);
      // آثار الرفض باهتة على وجه الدرجة
      ctx.text(X, 'مرفوض', sp.x, sp.y + 26, { family: 'display', weight: 800, size: 30, color: JM.REJ, alpha: 0.5 * (1 - lit) });
      ctx.text(X, String(i + 1), sp.x, sp.y + 30, { family: 'num', weight: 800, size: 34, color: P.acc, dir: 'ltr', alpha: lit });
      X.restore();
    }
    // 3) معيّن ذهبي يصعد الدرجات (هو)
    const climb = (lt - 3.4) / 0.32;
    if (climb > -0.5) {
      const c = Math.max(0, Math.min(STEPS - 1, climb)), i = Math.floor(c), f = c - i;
      const a = stepPos(i), b = stepPos(Math.min(STEPS - 1, i + 1));
      const hop = Math.sin(Math.PI * f) * 40;
      const x = ctx.lerp(a.x, b.x, f), y = ctx.lerp(a.y, b.y, f) - sh / 2 - 30 - hop;
      const ap = at(lt, 3.1, 3.4);
      JM.glow(ctx, x, y, 110, P.hi, 0.6 * ap);
      JM.diamond(X, x, y, 20, P.hi, ap);
    }
    // 4) الجملة
    const out = 8.45;
    JM.rise(ctx, t, 'كل رفض…', 640, 250, ctx.scene.start + 3.0, { size: 96, weight: 900, out: ctx.scene.start + out, align: 'center' });
    JM.rise(ctx, t, 'كان درجة في السلّم', 640, 390, ctx.scene.start + 4.3, { size: 96, weight: 900, hl: ['درجة'], hlColor: P.hi, out: ctx.scene.start + out, align: 'center' });
    JM.watermark(ctx, 0.45);
  } });
