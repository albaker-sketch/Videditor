import JM from './lib.js';
// الافتتاح: صندوق محادثة، جملة تنكتب، وزر الإرسال
const PROMPT = ['صمّم', 'لي', 'فيديو', 'موشن', 'جرافيك', 'لورشتي'];
MOTION.scene({ id: 'hook',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.dark);
    JM.glow(ctx, 540, 1100, 900, '#3B2A22', 0.9);
    JM.glow(ctx, 540, 1100, 420, P.acc, 0.10 + 0.05 * Math.sin(lt * 2));
    const ka = at(lt, 0.0, 0.6, 'expoOut');
    JM.wordmark(ctx, 540, 880, 64, P.paper, ka);
    X.save(); X.fillStyle = P.acc; X.beginPath(); X.arc(540 + 150, 862, 9, 0, 6.2832); X.globalAlpha = ka; X.fill(); X.restore();
    // كتابة الطلب كلمة كلمة
    const sp = ctx.lineSpan('l1'), t0 = sp.s + 0.1, per = Math.max(0.28, (sp.e - sp.s - 0.4) / PROMPT.length);
    const n = Math.max(0, Math.min(PROMPT.length, Math.floor((t - t0) / per) + 1));
    const txt = t >= t0 ? PROMPT.slice(0, n).join(' ') : '';
    X.font = ctx.font('body', 700, 46); const tw = X.measureText(txt).width;
    const sendAt = Math.min(sp.e + 0.1, ctx.scene.end - 0.45), press = ctx.prog(t, sendAt, sendAt + 0.25);
    const rise = at(lt, 0, 0.8, 'expoOut');
    JM.chatBox(ctx, t, { y: 1020 + (1 - rise) * 120, a: rise, text: txt || null, cursor: t < sendAt ? (90 + 900 - 50 - tw - 14) : null, sendOn: n >= PROMPT.length, press });
    // موجة الإرسال
    const r = ctx.prog(t, sendAt, sendAt + 0.7);
    if (r > 0 && r < 1) { X.save(); X.strokeStyle = P.acc; X.globalAlpha = 1 - r; X.lineWidth = 6; X.beginPath(); X.arc(160, 1105, 40 + 200 * r, 0, 6.2832); X.stroke(); X.restore(); }
    // ترجمة الصوت
    JM.vwords(ctx, t, 'تخيّل… أن تكتب جملة واحدة فقط…', 'l1', 540, 1420, { family: 'display', weight: 800, size: 60, color: P.paper, hl: { 'جملة': P.acc, 'واحدة': P.acc } });
  } });
