import JM from './lib.js';
// الختام: «نراكم غداً»
MOTION.scene({ id: 'end', transition: { type: 'dip', dur: 0.5, color: '#191817' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.dark); JM.glow(ctx, 540, 860, 700, P.acc, 0.18 + 0.06 * Math.sin(lt * 3));
    JM.rise(ctx, t, 'نراكم غداً', 540, 880, ctx.scene.start + 0.15, { family: 'display', weight: 900, size: 120, color: P.paper, hl: ['غداً'], hlColor: P.acc });
    const k = at(lt, 0.7, 1.2, 'expoOut');
    ctx.text(X, 'الأربعاء  •  مكتبة قطر الوطنية', 540, 1010, { family: 'body', weight: 700, size: 44, color: P.hi, alpha: k });
    X.save(); X.globalAlpha = at(lt, 1.1, 1.6); JM.withClaude(ctx, 'ورشة تصميم موشن جرافيك باستخدام', 540, 1120, 36, 'rgba(240,238,230,.75)', P.acc, 1, 'body'); X.restore();
  } });
