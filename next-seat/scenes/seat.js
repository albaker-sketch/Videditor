import JM from './lib.js';
import { chair, sitter, shadow, lights } from './chairs.js';
// قاعة ممتلئة وكرسي واحد مضيء — الكاميرا تقترب منه
MOTION.scene({ id: 'seat',
  setup(ctx) { const { THREE, P } = ctx; this.st = ctx.stage3D({ fov: 34, camera: [0, 8, 18], tone: 'neutral', env: 'room' }); lights(ctx, this.st, .62);
    const C = ['#CFC8BA', '#8A847A', '#E9E4D8', '#A89F90', '#6E6961'], S = ['#C99B7C', '#A87654', '#DDB496', '#8B5E42'];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const me = r === 2 && c === 2, x = (c - 2) * 2.05, z = (r - 2) * -2.5; const ch = chair(ctx, me ? P.acc : '#4A4640'); ch.position.set(x, 0, z); this.st.add(ch); const sh = shadow(ctx, 1.4, .55); sh.position.set(x, .01, z); this.st.add(sh); if (me) { this.me = ch; continue; } const p = sitter(ctx, C[(r * 3 + c * 2) % 5], S[(r + c * 3) % 4]); p.position.set(x, 0, z); this.st.add(p); }
    const l = new THREE.PointLight(P.acc, 30, 9); l.position.set(0, 4.2, 1); this.st.add(l); this.l = l; },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 1060, 900, '#4A3026', .9);
    const k = at(lt, .1, 3.1, 'cubicInOut'); this.l.intensity = 5 + 9 * k + 1.5 * Math.sin(lt * 5); this.me.position.y = .12 * k * (1 + .4 * Math.sin(lt * 3));
    const az = ctx.lerp(-.55, .42, k), el = ctx.lerp(.6, .98, k), d = ctx.lerp(26, 14, k); this.st.orbit(az, el, d, [0, ctx.lerp(1.6, 2.1, k), 0]); this.st.draw(X);
    const g = X.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, P.dark); g.addColorStop(.68, 'rgba(25,24,23,.95)'); g.addColorStop(1, 'rgba(25,24,23,0)'); X.fillStyle = g; X.fillRect(0, 0, 1080, 760);
    JM.vwords(ctx, t, 'المقعد القادم…', 'l6', 540, 340, { size: 104, color: P.paper });
    JM.vwords(ctx, t, 'قد يكون مقعدك', 'l6', 540, 500, { size: 104, color: P.acc, off: 2 });
  } });
