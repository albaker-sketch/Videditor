import JM from './lib.js';
MOTION.scene({ id: 'end',
  draw(t, lt, ctx) {
    const { X, P, at } = ctx, S = ctx.scene.start; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 900, 700, P.acc, .2 + .05 * Math.sin(lt * 3));
    JM.rise(ctx, t, 'تعلّم تصميم الموشن جرافيك', 540, 760, S + .1, { size: 66, weight: 900, color: P.paper }); JM.withClaude(ctx, 'باستخدام', 540, 885, 66, P.paper, P.acc, at(lt, .4, .9));
    ctx.text(X, 'مع عبدالرحمن الباكر', 540, 1010, { family: 'body', weight: 700, size: 48, color: P.hi, alpha: at(lt, .7, 1.2) });
    const k = at(lt, .9, 1.4, 'backOut'); if (k > 0) { X.save(); X.translate(540, 1190); const z = k * (1 + .025 * Math.sin(lt * 5)); X.scale(z, z); X.fillStyle = P.acc; X.beginPath(); X.roundRect(-400, -72, 800, 144, 72); X.fill(); ctx.text(X, 'راسلني، ونحدّد موعدك', 0, 22, { family: 'display', weight: 900, size: 60, color: P.paper }); X.restore(); }
  } });
