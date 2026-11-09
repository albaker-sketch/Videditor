import JM from './lib.js';
// كرت النهاية بالشعار
MOTION.scene({ id: 'end', transition: { type: 'crossfade', dur: 0.6 },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.clay); JM.glow(ctx, 960, 420, 700, P.acc, 0.25);
    const im = ctx.img('logo'), k = at(lt, 0.2, 1.6, 'cubicInOut');
    if (im) { const w = 440, h = w * (im.naturalHeight || im.height) / (im.naturalWidth || im.width), x = 960 - w / 2, y = 400 - h / 2;
      X.save(); X.beginPath(); X.rect(x + w * (1 - k) - 4, y - 10, w * k + 8, h + 20); X.clip(); X.drawImage(im, x, y, w, h); X.restore();
      if (k > 0 && k < 1) { X.fillStyle = P.hi; X.fillRect(x + w * (1 - k) - 2, y - 20, 4, h + 40); } }
    JM.bar(X, 560, 1360, 760, at(lt, 1.2, 2.0, 'expoOut'), P.acc, 3);
    JM.diamond(X, 960, 760, 11, P.hi, at(lt, 1.8, 2.1));
    ctx.text(X, 'برنامج هندسة القائد   ◆   ورشة أطياف القائد', 960, 850, { family: 'display', weight: 800, size: 46, color: P.ink, alpha: at(lt, 1.6, 2.2) });
  } });
