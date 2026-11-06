import JM from './lib.js';
// الرسالة + كرت النهاية بالشعار
MOTION.scene({ id: 's6', start: 63.0, end: 72.0, transition: { type: 'dip', dur: 0.6, color: '#2A0F17' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.clay);
    JM.glow(ctx, 960, 540, 900, '#3E1520', 0.5);
    const S = ctx.scene.start;
    const msgOut = S + 4.9;
    JM.rise(ctx, t, 'الفشل ليس النهاية…', 960, 400, S + 0.3, { size: 104, weight: 800, out: msgOut, gap: 0.14 });
    const L = ctx.text.layout(X, 'الفشل هو الطريق', { family: 'display', weight: 900, size: 150 });
    // السطر الثاني يدخل كلمة كلمة، «الطريق» بالذهبي ويطلع منها خط
    const s2 = S + 1.7;
    const bx = ctx.text.drawLayout(X, L, 960, 640, { align: 'center', color: P.ink,
      perWord: (i, word) => { const k = at(t, s2 + i * 0.22, s2 + i * 0.22 + 0.5, 'expoOut'); if (k <= 0) return { skip: true };
        const o = 1 - at(t, msgOut + i * 0.04, msgOut + 0.3 + i * 0.04, 'cubicIn');
        return { clipUp: 1, dy: (1 - k) * 130, alpha: o, color: i === 2 ? P.hi : P.ink }; } });
    const road = bx.find(b => b.i === 2);
    if (road) {
      const k = at(t, S + 2.8, S + 3.9, 'expoInOut'), o = 1 - at(t, msgOut, msgOut + 0.35);
      JM.bar(X, 120, road.x - 30, road.base + 40, k, P.hi, 6, o);
      JM.diamond(X, road.x - 30 - (road.x - 150) * k, road.base + 40, 12, P.hi, o * (k > 0 ? 1 : 0));
    }
    // كرت النهاية: الشعار يتكشف من اليمين مع خطوط وزخارف
    const e0 = S + 5.2;
    const im = ctx.img('logo');
    if (t > e0 && im) {
      const k = at(t, e0, e0 + 1.4, 'cubicInOut'), w = 520, h = w * (im.naturalHeight || im.height) / (im.naturalWidth || im.width);
      const x = 960 - w / 2, y = 470 - h / 2;
      JM.glow(ctx, 960, 470, 520, P.acc, 0.25 * k);
      X.save(); X.beginPath(); X.rect(x + w * (1 - k) - 4, y - 10, w * k + 8, h + 20); X.clip();
      X.drawImage(im, x, y, w, h); X.restore();
      if (k > 0 && k < 1) { const px = x + w * (1 - k); X.save(); X.fillStyle = P.hi; X.fillRect(px - 2, y - 20, 4, h + 40); X.restore(); }
      JM.bar(X, 560, 1360, 900, at(t, e0 + 1.0, e0 + 1.8, 'expoOut'), P.acc, 4);
      JM.diamond(X, 960, 900, 12, P.hi, at(t, e0 + 1.6, e0 + 1.9));
    }
  } });
