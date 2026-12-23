import JM from './lib.js';
import { chair, shadow, lights } from './chairs.js';
// كرسي واحد تحت الضوء + جملة حقيقية من أحد المشاركين
MOTION.scene({ id: 'hook',
  setup(ctx) { this.st = ctx.stage3D({ fov: 30, camera: [0, 3, 12], tone: 'neutral', env: 'room' }); lights(ctx, this.st, .8);
    this.c = chair(ctx, '#8A847A'); this.st.add(this.c); this.st.add(shadow(ctx, 1.7, .6)); },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.dark);
    const on = at(lt, 0, .5) * (.92 + .08 * Math.sin(lt * 9) * (lt < 1 ? 1 : 0));
    X.save(); X.globalAlpha = on; const g = X.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, 'rgba(232,162,131,.30)'); g.addColorStop(1, 'rgba(232,162,131,.03)');
    X.fillStyle = g; X.beginPath(); X.moveTo(470, 0); X.lineTo(610, 0); X.lineTo(880, 1235); X.lineTo(200, 1235); X.closePath(); X.fill();
    X.fillStyle = 'rgba(232,162,131,.13)'; X.beginPath(); X.ellipse(540, 1232, 345, 84, 0, 0, 6.2832); X.fill(); X.restore();
    this.c.rotation.y = -.5 + lt * .1; this.st.orbit(0, .16, 15 - lt * .4, [0, 1.12, 0]); this.st.draw(X, { alpha: on });
    // فقاعة الرأي الحقيقي
    const k = at(lt, .12, .6, 'expoOut'); X.save(); X.globalAlpha = k; X.translate(540, 390 + (1 - k) * 50);
    X.fillStyle = P.paper; X.beginPath(); X.roundRect(-375, -92, 750, 176, 50); X.fill(); X.beginPath(); X.moveTo(210, 70); X.lineTo(270, 126); X.lineTo(280, 60); X.closePath(); X.fill();
    const wr = at(lt, .65, .75); for (let i = 0; i < 3; i++) { X.globalAlpha = k * (1 - wr); X.fillStyle = P.mut; X.beginPath(); X.arc(-44 + i * 44, -4 - 10 * Math.max(0, Math.sin(lt * 11 - i)), 12, 0, 6.2832); X.fill(); }
    X.restore(); ctx.text(X, '«كنت قبل متخوفة…»', 540, 408, { family: 'display', weight: 800, size: 62, color: P.ink, alpha: wr });
    JM.quoteTag(ctx, t, 'من كلام إحدى المشاركات', 215, .15, 46);
    JM.vwords(ctx, t, 'قبل الورشة…', 'l1', 540, 1465, { size: 92, color: P.paper }); 
    JM.vwords(ctx, t, 'كانت متخوّفة', 'l1', 540, 1590, { size: 76, color: P.hi, off: 2 });
  } });
