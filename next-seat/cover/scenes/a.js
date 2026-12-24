import JM from './lib.js';
import { chair, sitter, shadow, lights } from './chairs.js';
// كفر 1: الكرسي المضيء وسط القاعة
MOTION.scene({ id: 'a', start: 0, end: 1,
  setup(ctx) { const { THREE, P } = ctx; this.st = ctx.stage3D({ fov: 34, camera: [0, 8, 18], tone: 'neutral', env: 'room' }); lights(ctx, this.st, .5);
    const C = ['#CFC8BA', '#8A847A', '#E9E4D8', '#A89F90', '#6E6961'], S = ['#C99B7C', '#A87654', '#DDB496', '#8B5E42'];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const me = r === 2 && c === 3, x = (c - 3) * 2.05, z = (r - 2) * -2.5; const ch = chair(ctx, me ? P.acc : '#403C37'); ch.position.set(x, me ? .15 : 0, z); if (me) ch.scale.setScalar(1.12); this.st.add(ch); const sh = shadow(ctx, 1.4, .55); sh.position.set(x, .01, z); this.st.add(sh); if (me) continue; const p = sitter(ctx, C[(r * 3 + c * 2) % 5], S[(r + c * 3) % 4]); p.position.set(x, 0, z); this.st.add(p); }
    const l = new THREE.PointLight(P.acc, 13, 8); l.position.set(0, 4, 1.2); this.st.add(l); },
  draw(t, lt, ctx) { const { X, P } = ctx; JM.bg(ctx, P.dark); JM.glow(ctx, 540, 1130, 900, '#5A3828', .95);
    this.st.orbit(.42, .9, 15.5, [0, 3.55, 0]); this.st.draw(X);
    const g = X.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, P.dark); g.addColorStop(.66, 'rgba(25,24,23,.94)'); g.addColorStop(1, 'rgba(25,24,23,0)'); X.fillStyle = g; X.fillRect(0, 0, 1080, 960);
    const o = { family: 'display', weight: 900, maxWidth: 940 }; ctx.text(X, 'المقعد القادم', 540, 590, { ...o, size: 146, color: P.paper }); ctx.text(X, 'مقعدك؟', 540, 800, { ...o, size: 196, color: P.acc });
    X.save(); X.fillStyle = P.dark; X.globalAlpha = .93; X.beginPath(); X.roundRect(130, 1372, 820, 112, 56); X.fill(); X.globalAlpha = 1; X.strokeStyle = P.acc; X.lineWidth = 3; X.stroke(); X.restore(); JM.withClaude(ctx, 'تصميم موشن جرافيك باستخدام', 540, 1442, 37, P.paper, P.acc); } });
