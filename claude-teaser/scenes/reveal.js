import JM from './lib.js';
// الكشف: الفيديو نفسه داخل رد المحادثة
MOTION.scene({ id: 'reveal', transition: { type: 'glitch', dur: 0.4 },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.dark); JM.glow(ctx, 540, 760, 800, '#3B2A22', 0.9);
    const k1 = at(lt, 0.1, 0.6, 'expoOut');
    X.save(); X.globalAlpha = k1; X.fillStyle = '#2A2927'; X.beginPath(); X.roundRect(300, 250, 690, 96, 40); X.fill();
    ctx.text(X, 'صمّم لي فيديو موشن جرافيك لورشتي', 960, 312, { family: 'body', weight: 700, size: 34, color: P.paper, align: 'right' }); X.restore();
    JM.wordmark(ctx, 210, 430, 44, P.paper, at(lt, 0.4, 0.8));
    X.save(); X.fillStyle = P.acc; X.globalAlpha = at(lt, 0.4, 0.8); X.beginPath(); X.arc(310, 418, 7, 0, 6.2832); X.fill(); X.restore();
    // مشغّل الفيديو المصغّر
    const k2 = at(lt, 0.5, 1.1, 'expoOut'), vx = 360, vy = 480, vw = 360, vh = 640;
    X.save(); X.globalAlpha = k2; X.translate(540, vy + vh / 2); const s = 0.85 + 0.15 * k2 + 0.04 * at(lt, 1.5, 5, 'sineInOut'); X.scale(s, s); X.translate(-540, -(vy + vh / 2));
    X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 50; X.fillStyle = P.bg; X.beginPath(); X.roundRect(vx, vy, vw, vh, 28); X.fill(); X.shadowColor = 'transparent';
    X.save(); X.beginPath(); X.roundRect(vx, vy, vw, vh, 28); X.clip();
    JM.glow(ctx, 540, 760, 300, P.acc, 0.35);
    [[0, 470, 640, 70, P.acc], [1, 610, 700, 60, P.ink], [2, 520, 830, 64, P.clay]].forEach(([k, x, y, z, c], i) => JM.shape(X, k, x, y + 10 * Math.sin(t * 3 + i), z, t * (i + 1) * 0.8, c, 0.9));
    ctx.text(X, 'كامل!', 540, 960, { family: 'display', weight: 900, size: 64, color: P.acc });
    X.restore();
    // شريط التشغيل = وقت الفيديو الحقيقي
    const dur = ctx.timeline.duration || 37, p = t / dur;
    X.fillStyle = 'rgba(31,30,29,.2)'; X.fillRect(vx + 24, vy + vh - 40, vw - 48, 8); X.fillStyle = P.acc; X.fillRect(vx + 24, vy + vh - 40, (vw - 48) * p, 8);
    X.beginPath(); X.arc(vx + 24 + (vw - 48) * p, vy + vh - 36, 12, 0, 6.2832); X.fill();
    const mm = s => `0:${String(Math.floor(s)).padStart(2, '0')}`;
    ctx.text(X, mm(t) + ' / ' + mm(dur), vx + 24, vy + vh - 62, { family: 'num', weight: 600, size: 24, color: P.ink, dir: 'ltr', align: 'left' });
    X.restore();
    JM.vwords(ctx, t, 'وهذا الفيديو الذي تشاهده الآن…', 'l4', 540, 1290, { family: 'display', weight: 800, size: 62, color: P.paper, hl: { 'الآن…': P.hi } });
    JM.vwords(ctx, t, 'صُمّم بالكامل بـ', 'l4', 540, 1430, { family: 'display', weight: 800, size: 66, color: P.paper, off: 5 });
    const w6 = ctx.wordTime('l4', 7), kc = at(t, w6.s - 0.05, w6.s + 0.4, 'expoOut');
    if (kc > 0) { X.save(); X.translate(540, 1600); const z = 0.8 + 0.2 * kc; X.scale(z, z); JM.wordmark(ctx, 0, 0, 170, P.acc, kc);
      const sh = at(t, w6.s + 0.4, w6.s + 1.2, 'cubicInOut'); if (sh > 0 && sh < 1) { X.globalCompositeOperation = 'source-atop'; } X.restore();
      const shx = at(t, w6.s + 0.45, w6.s + 1.15, 'cubicInOut'); if (shx > 0 && shx < 1) { X.save(); X.globalAlpha = 0.5 * Math.sin(Math.PI * shx); X.fillStyle = '#FFF4EC'; X.translate(300 + 480 * shx, 1545); X.rotate(0.35); X.fillRect(-18, -90, 36, 180); X.restore(); } }
  } });
