import JM from './lib.js';
// العنوان + ميزان يتأرجح
MOTION.scene({ id: 'title', transition: { type: 'dip', dur: 0.5, color: '#120609' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx); JM.glow(ctx, 960, 420, 800, P.clay, 0.6);
    JM.vwords(ctx, t, 'القائد والمدير', 't1', 960, 300, { size: 140 });
    const L = ctx.text.layout(X, 'بين الاتزان والاضطرابات النفسية', { family: 'display', weight: 800, size: 74 });
    ctx.text.drawLayout(X, L, 960, 440, { align: 'center', color: P.ink, perWord: (i, w) => {
      const ws = ctx.wordTime('t1', Math.min(2 + i, ctx.wordsOf('t1').length - 1)).s, k = at(t, ws - 0.08, ws + 0.35, 'expoOut');
      return k <= 0 ? { skip: true } : { clipUp: 1, dy: (1 - k) * 60, color: w.includes('الاتزان') ? P.hi : (i >= 2 ? '#E07A93' : undefined) }; } });
    // الميزان
    const k = at(lt, 0.4, 1.0, 'expoOut'), cx = 960, cy = 640;
    const ang = 0.22 * Math.sin(lt * 2.4) * Math.exp(-0.25 * lt) + 0.03 * Math.sin(lt * 1.3);
    X.save(); X.globalAlpha = k; X.strokeStyle = P.acc; X.fillStyle = P.acc; X.lineWidth = 6; X.lineCap = 'round';
    X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx, cy + 190); X.stroke(); X.fillRect(cx - 80, cy + 190, 160, 8);
    X.translate(cx, cy); X.rotate(ang);
    X.beginPath(); X.moveTo(-260, 0); X.lineTo(260, 0); X.stroke(); JM.diamond(X, 0, 0, 14, P.hi);
    [-260, 260].forEach((x, i) => { X.save(); X.translate(x, 0); X.rotate(-ang);
      X.lineWidth = 3; X.beginPath(); X.moveTo(0, 0); X.lineTo(-60, 90); X.moveTo(0, 0); X.lineTo(60, 90); X.stroke();
      X.lineWidth = 6; X.beginPath(); X.arc(0, 90, 60, 0, Math.PI); X.stroke(); X.restore(); });
    X.restore();
    const ck = at(lt, 1.2, 1.8, 'cubicOut');
    ctx.text(X, 'برنامج هندسة القائد   ◆   ورشة أطياف القائد   ◆   المدرب: عبد الرحمن الباكر', 960, 985, { family: 'body', weight: 500, size: 30, color: P.mut, alpha: ck });
    JM.watermark(ctx, 0.5);
  } });
