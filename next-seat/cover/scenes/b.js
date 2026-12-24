import JM from './lib.js';
import { chair, shadow, lights } from './chairs.js';
// كفر 2: كرسي برتقالي وحيد تحت الضوء، خلفية فاتحة
MOTION.scene({ id: 'b', start: 1, end: 2,
  setup(ctx) { this.st = ctx.stage3D({ fov: 30, camera: [0, 3, 12], tone: 'neutral', env: 'room' }); lights(ctx, this.st, .55); const c = chair(ctx, ctx.P.acc); c.rotation.y = -.5; this.st.add(c); this.st.add(shadow(ctx, 1.9, .4)); },
  draw(t, lt, ctx) { const { X, P } = ctx; JM.bg(ctx, P.bg); X.fillStyle = 'rgba(217,119,87,.16)'; X.beginPath(); X.arc(540, 1060, 300, 0, 6.2832); X.fill();
    this.st.orbit(0, .2, 17.5, [0, 1.72, 0]); this.st.draw(X);
    const o = { family: 'display', weight: 900, maxWidth: 940 }; ctx.text(X, 'فيديوك الأول', 540, 570, { ...o, size: 146, color: P.ink }); ctx.text(X, 'يبدأ من هنا', 540, 740, { ...o, size: 128, color: P.clay });
    X.fillStyle = P.dark; X.beginPath(); X.roundRect(130, 1380, 820, 106, 53); X.fill(); JM.withClaude(ctx, 'تصميم موشن جرافيك باستخدام', 540, 1446, 37, P.paper, P.acc); } });
