import JM from './lib.js';
// النجاح: خط زمني ذهبي (1999 · 2014 · اليوم) ثم صورته مبتسماً
MOTION.scene({ id: 's5', start: 50.0, end: 63.0, transition: { type: 'push', dur: 0.6, dir: 'rtl', ease: 'expoInOut' },
  draw(t, lt, ctx) {
    const { X, P, at } = ctx;
    JM.bg(ctx, P.clay);
    JM.glow(ctx, 960, 540, 1000, '#3E1520', 0.6);
    const out = at(lt, 8.6, 9.3, 'cubicInOut');            // الخط الزمني يطلع ويجي الوجه
    const lineY = 430;

    X.save(); X.globalAlpha = 1 - out; X.translate(0, -60 * out);
    JM.rise(ctx, t, 'ثم… بدأ الصعود', 960, 230, ctx.scene.start + 0.3, { size: 84, weight: 900, hl: ['الصعود'], hlColor: P.hi });
    // الخط يرتسم من اليمين لليسار
    const lk = at(lt, 0.2, 7.2, 'sineInOut');
    JM.bar(X, 160, 1760, lineY, 1, 'rgba(243,238,227,.15)', 4);
    JM.bar(X, 160, 1760, lineY, lk, P.acc, 6);
    const stations = [
      { x: 1500, s: 0.5, year: '1999' },
      { x: 960, s: 3.0, year: '2014' },
      { x: 420, s: 5.6, year: 'اليوم' },
    ];
    stations.forEach((st, i) => {
      const k = at(lt, st.s, st.s + 0.5, 'expoOut'); if (k <= 0) return;
      JM.glow(ctx, st.x, lineY, 120, P.hi, 0.5 * k);
      JM.diamond(X, st.x, lineY, 22 * k, P.hi);
      const isNum = /\d/.test(st.year);
      ctx.text(X, st.year, st.x, lineY - 70, { family: isNum ? 'num' : 'display', weight: 900, size: 80, color: P.ink, dir: isNum ? 'ltr' : 'rtl', alpha: k });
    });
    // 1999: شقة + 18
    {
      const s = 1.0, k = at(lt, s, s + 0.5, 'expoOut');
      if (k > 0) {
        const cx = 1500, cy = 640;
        ctx.drawPath(X, [[cx - 70, cy + 40], [cx - 70, cy - 30], [cx, cy - 85], [cx + 70, cy - 30], [cx + 70, cy + 40], [cx - 70, cy + 40]], at(lt, s, s + 0.8, 'cubicInOut'), { width: 6, color: P.acc, cap: 'round', smooth: false });
        for (let i = 0; i < 18; i++) {
          const a = -Math.PI / 2 + (i / 18) * 6.283, kk = at(lt, s + 0.6 + i * 0.04, s + 0.9 + i * 0.04, 'expoOut');
          JM.person(X, cx + Math.cos(a) * 150, cy - 10 + Math.sin(a) * 105, 30, P.ink, kk * 0.85);
        }
        JM.rise(ctx, t, '18 مؤسساً في شقة صغيرة', cx, cy + 200, ctx.scene.start + s + 0.8, { family: 'body', weight: 700, size: 40, gap: 0.06 });
        JM.rise(ctx, t, 'تأسيس علي بابا', cx, cy + 255, ctx.scene.start + s + 1.3, { family: 'body', weight: 700, size: 40, color: P.hi, gap: 0.06 });
      }
    }
    // 2014: العدّاد 25 مليار
    {
      const s = 3.4, k = at(lt, s, s + 0.4, 'expoOut');
      if (k > 0) {
        const v = 25 * at(lt, s, s + 1.6, 'expoOut');
        ctx.text(X, '$' + v.toFixed(0), 960, 670, { family: 'num', weight: 900, size: 150, color: P.hi, dir: 'ltr', alpha: k });
        JM.rise(ctx, t, 'مليار دولار', 960, 760, ctx.scene.start + s + 0.3, { family: 'display', weight: 800, size: 52, gap: 0.08 });
        JM.rise(ctx, t, 'أكبر طرح عام في التاريخ وقتها', 960, 830, ctx.scene.start + s + 0.9, { family: 'body', weight: 700, size: 36, color: P.ink, gap: 0.05 });
      }
    }
    // اليوم: شبكة نقاط تضيء
    {
      const s = 6.0;
      if (lt > s) {
        const cx = 420, cy = 650, N = 26, pts = [];
        for (let i = 0; i < N; i++) { const a = i * 2.399, r = 30 + 150 * Math.sqrt((i + 1) / N); pts.push([cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.7]); }
        X.save(); X.strokeStyle = P.acc; X.lineWidth = 2;
        pts.forEach((p, i) => { const k = at(lt, s + i * 0.04, s + 0.3 + i * 0.04); if (k <= 0) return;
          const q = pts[Math.max(0, i - 3)]; X.globalAlpha = 0.5 * k * (1 - out); X.beginPath(); X.moveTo(q[0], q[1]); X.lineTo(ctx.lerp(q[0], p[0], k), ctx.lerp(q[1], p[1], k)); X.stroke();
          X.globalAlpha = k * (1 - out); X.fillStyle = P.hi; X.beginPath(); X.arc(p[0], p[1], 6, 0, 6.2832); X.fill(); });
        X.restore();
        JM.rise(ctx, t, 'حول العالم', cx, cy + 210, ctx.scene.start + s + 0.6, { family: 'body', weight: 700, size: 40, color: P.hi });
      }
    }
    X.restore();

    // الوجه المبتسم
    if (out > 0) {
      const k = out, R = { x: 960 - 330, y: 90, w: 660, h: 780 };
      JM.glow(ctx, 960, 470, 760 * k, P.hi, 0.55 * k);
      X.save(); X.globalAlpha = k; X.translate(960, 480); X.scale(0.94 + 0.06 * k, 0.94 + 0.06 * k); X.translate(-960, -480);
      JM.photo(ctx, 'smile', R, { zoom: 1.06 - 0.06 * at(lt, 8.6, 13, 'sineOut'), fx: 0.5, fy: 0.38, r: 8, filter: 'contrast(1.04) saturate(1.05) brightness(1.04)', tint: '#CFA850', tintA: 0.12 });
      JM.corners(X, R, 70, P.hi, at(lt, 9.0, 9.6, 'expoOut'));
      X.restore();
      JM.rise(ctx, t, 'جاك ما', 960, 960, ctx.scene.start + 9.4, { size: 72, weight: 900, color: P.hi });
    }
    JM.watermark(ctx, 0.45);
  } });
