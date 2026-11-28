/* تصميم الريل: «التدريب وحده لا يكفي» — 1080×1920
   الحوار يتنقل بين: ملء الشاشة (full) · بطاقة (card) · دائرة (circle) · نهاية (end) */
(function () {
  const NAVY = '#101B33', NAVY2 = '#1C2B4D', BUR = '#6A2537', GOLD = '#A99C7A', HI = '#CFC19A', CREAM = '#F3EEE3', PINK = '#E8A9B6', MUT = '#9AA0B4';
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
  const E = { cubicOut: k => 1 - Math.pow(1 - k, 3), expoOut: k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k), cubicInOut: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, cubicIn: k => k * k * k, linear: k => k };
  const at = (t, a, b, e = 'cubicOut') => E[e](cl((t - a) / (b - a)));
  const K = (w, s) => `${w} ${s}px Kufi`, B = (w, s) => `${w} ${s}px Plex`;
  let WORDS = [], SHOTS = [], DUR = 0, CHUNKS = [], small = null, LOGO = null, VIEW = null;

  // ── أدوات الرسم ──
  function rr(X, x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }
  function diamond(X, x, y, s, col, a = 1) { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = col; X.beginPath(); X.moveTo(x, y - s); X.lineTo(x + s, y); X.lineTo(x, y + s); X.lineTo(x - s, y); X.closePath(); X.fill(); X.restore(); }
  function text(X, s, x, y, font, col, a = 1, align = 'center') { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.font = font; X.fillStyle = col; X.direction = 'rtl'; X.textAlign = align; X.textBaseline = 'alphabetic'; X.fillText(s, x, y); X.restore(); }
  function tw(X, s, font) { X.save(); X.font = font; X.direction = 'rtl'; const w = X.measureText(s).width; X.restore(); return w; }
  // سطر كلمات RTL؛ كل كلمة تطلع وقتها (times[i]) من تحت خط السطر
  function words(X, t, list, times, x, y, font, col, o = {}) {
    const sp = tw(X, ' ', font) * 1.1, ws = list.map(w => tw(X, w, font)), total = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1);
    let xr = x + total / 2; const size = parseFloat(font.split(' ')[1]);
    list.forEach((w, i) => {
      const k = at(t, times[i] - 0.06, times[i] + 0.34, 'expoOut'); const cx = xr - ws[i] / 2; xr -= ws[i] + sp;
      if (k <= 0) return; const out = o.out != null ? 1 - at(t, o.out + i * 0.03, o.out + 0.28 + i * 0.03, 'cubicIn') : 1;
      if (out <= 0) return;
      X.save(); X.beginPath(); X.rect(cx - ws[i] / 2 - 30, y - size * 1.25, ws[i] + 60, size * 1.75 + (k > 0.98 ? size : 0)); X.clip();
      text(X, w, cx, y + (1 - k) * size * 0.9, font, (o.col && o.col[i]) || col, out);
      X.restore();
    });
    return { total, ws };
  }
  function person(X, x, y, s, col, a = 1) {
    if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = col;
    X.beginPath(); X.arc(x, y - s * 0.32, s * 0.2, 0, 6.2832); X.fill();
    X.beginPath(); X.moveTo(x - s * 0.36, y + s * 0.42); X.lineTo(x - s * 0.36, y + s * 0.18); X.quadraticCurveTo(x - s * 0.36, y - s * 0.08, x, y - s * 0.08);
    X.quadraticCurveTo(x + s * 0.36, y - s * 0.08, x + s * 0.36, y + s * 0.18); X.lineTo(x + s * 0.36, y + s * 0.42); X.closePath(); X.fill(); X.restore();
  }
  function glow(X, x, y, r, col, a) { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); X.save(); X.globalAlpha *= a; X.fillStyle = g; X.fillRect(x - r, y - r, 2 * r, 2 * r); X.restore(); }
  function pill(X, s, cx, cy, font, k, o = {}) {
    if (k <= 0) return; const w = tw(X, s, font) + (o.pad || 60), h = o.h || 86;
    X.save(); X.globalAlpha *= Math.min(1, k * 1.4); X.translate(cx, cy); const sc = 0.92 + 0.08 * k; X.scale(sc, sc);
    X.fillStyle = o.fill || 'rgba(106,37,55,.92)'; rr(X, -w / 2, -h / 2, w, h, h / 2); X.fill();
    X.strokeStyle = o.stroke || GOLD; X.lineWidth = 2.5; X.stroke();
    text(X, s, 0, h * 0.17, font, o.col || CREAM); X.restore();
  }
  function bar(X, x1, x2, y, k, col, h = 5, a = 1) { if (k <= 0) return; const w = (x2 - x1) * cl(k); X.save(); X.globalAlpha *= a; X.fillStyle = col; X.fillRect(x2 - w, y - h / 2, w, h); X.restore(); }

  // ── أوضاع عرض الحوار ──
  const KF = [[0, 'full'], [13.4, 'card'], [19.4, 'full'], [35.3, 'card'], [60.0, 'full'], [69.75, 'card'], [84.0, 'circle'], [92.6, 'full'], [98.0, 'card'], [111.55, 'end']];
  const PUNCH = [2.61, 17.57, 33.21, 61.35, 94.43];
  const shotAt = t => SHOTS.find(s => t >= s.s && t < s.e) || SHOTS[SHOTS.length - 1];
  function params(m, t) {
    const sh = shotAt(Math.min(t, DUR - 3.05)); const fx = (sh.kind === 'face' || sh.kind === 'host') ? sh.fx : 960;
    if (m === 'full') {
      const pr = cl((t - sh.s) / Math.max(1, sh.e - sh.s));
      let pz = 0; for (const p of PUNCH) { const d = t - p; if (d > -0.15 && d < 1.2) pz += d < 0.12 ? 0.11 * cl((d + 0.15) / 0.27) : 0.11 * Math.exp(-(d - 0.12) * 3.2); }
      const z = 1 + 0.045 * pr + pz, hx = 5 * Math.sin(t * 0.9) + 3 * Math.sin(t * 2.3), hy = 4 * Math.cos(t * 0.7);
      return { x: -12 + hx, y: -20 + hy, w: 1104, h: 1960, r: 0, cx: fx, cy: 540 - (z - 1) * 380, sh: 1080 / z, a: 1, b: 0 };
    }
    if (m === 'card') { const f = 6 * Math.sin(t * 1.1); return { x: 40, y: 262 + f, w: 1000, h: 562, r: 30, cx: 960, cy: 540, sh: 1080, a: 1, b: 1 }; }
    if (m === 'circle') { const r = 250 + 6 * Math.sin(t * 1.3); return { x: 540 - r, y: 740 - r, w: 2 * r, h: 2 * r, r, cx: fx, cy: 360, sh: 640, a: 1, b: 1 }; }
    return { x: 290, y: 330, w: 500, h: 281, r: 24, cx: 960, cy: 540, sh: 1080, a: 0, b: 1 };
  }
  function viewState(t) {
    let i = 0; for (let j = 0; j < KF.length; j++) if (t >= KF[j][0]) i = j;
    const cur = KF[i], prev = KF[Math.max(0, i - 1)], k = i === 0 ? 1 : at(t, cur[0], cur[0] + 0.65, 'cubicInOut');
    const A = params(prev[1], t), Bp = params(cur[1], t), o = {};
    for (const key in A) o[key] = lerp(A[key], Bp[key], k);
    o.mode = cur[1]; o.prevMode = prev[1]; o.k = k;
    o.card = (cur[1] === 'card' ? k : 0) + (prev[1] === 'card' ? 1 - k : 0);
    o.circle = (cur[1] === 'circle' ? k : 0) + (prev[1] === 'circle' ? 1 - k : 0);
    o.full = (cur[1] === 'full' ? k : 0) + (prev[1] === 'full' && i > 0 ? 1 - k : 0) + (i === 0 ? 1 : 0);
    return o;
  }
  function drawVideo(X, IMG, t, v) {
    // خلفية مموهة من نفس الفريم (لما الفيديو مو ملء الشاشة)
    if (v.b > 0.001) {
      const S = small.getContext('2d'); S.drawImage(IMG, 420, 0, 1080, 1080, 0, 0, 27, 48);
      X.save(); X.globalAlpha = v.b; X.imageSmoothingQuality = 'high'; X.drawImage(small, -40, -40, 1160, 2000);
      const g = X.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, 'rgba(16,27,51,.86)'); g.addColorStop(0.55, 'rgba(16,27,51,.9)'); g.addColorStop(1, 'rgba(42,15,23,.95)');
      X.fillStyle = g; X.fillRect(0, 0, 1080, 1920); X.restore();
    }
    if (v.a <= 0.001) return;
    let sh = v.sh, sw = sh * v.w / v.h;
    if (sw > 1920) { sw = 1920; sh = sw * v.h / v.w; } if (sh > 1080) { sh = 1080; sw = sh * v.w / v.h; }
    const sx = cl(v.cx - sw / 2, 0, 1920 - sw), sy = cl(v.cy - sh / 2, 0, 1080 - sh);
    LOGO = null; if (sx + sw > 1675 && sy < 128) { const fx = v.w / sw, fy = v.h / sh; LOGO = { x1: v.x + (1675 - sx) * fx, x2: v.x + (Math.min(1860, sx + sw) - sx) * fx, y1: v.y + (Math.max(55, sy) - sy) * fy, y2: v.y + (130 - sy) * fy }; }
    X.save(); X.globalAlpha = v.a;
    if (v.b > 0.05) { X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 50 * v.b; X.shadowOffsetY = 18 * v.b; X.fillStyle = '#000'; rr(X, v.x, v.y, v.w, v.h, v.r); X.fill(); X.shadowColor = 'transparent'; }
    rr(X, v.x, v.y, v.w, v.h, v.r); X.clip();
    const gs = 1 - at(t, 3.35, 3.95, 'linear');
    X.filter = gs > 0.01 ? `grayscale(${gs.toFixed(2)}) contrast(${(1 + 0.12 * gs).toFixed(2)})` : 'none';
    X.drawImage(IMG, sx, sy, sw, sh, v.x, v.y, v.w, v.h); X.filter = 'none'; X.restore();
    if (v.b > 0.05) { X.save(); X.globalAlpha = v.b * v.a; X.strokeStyle = v.circle > 0.5 ? HI : GOLD; X.lineWidth = v.circle > 0.5 ? 6 : 3; rr(X, v.x, v.y, v.w, v.h, v.r); X.stroke(); X.restore(); }
  }

  // ── الترجمة ──
  const HIDE = [[0, 3.35], [20.6, 22.55], [30.6, 33.9], [61.2, 62.95], [90.9, 93.05], [93.15, 96.35], [111.5, 999]];
  const STARTS = new Set(['فهذه', 'الآن', 'لازم', 'فالتدريب', 'نحن', 'احرص', 'لأن', 'فالواحد', 'اليوم', 'ولكن', 'يفترض', 'هذه', 'حاولت', 'أنا', 'وعطيتك', 'فأنت', 'سواء']);
  function buildChunks() {
    CHUNKS = []; let cur = [];
    const flush = () => { if (cur.length) CHUNKS.push(cur); cur = []; };
    WORDS.forEach((w, i) => {
      const prev = WORDS[i - 1];
      if (cur.length && (cur.length >= 4 || STARTS.has(w.w) || w.s - prev.e > 0.2 || /[،.؟]$/.test(prev.w) || w.seg !== prev.seg)) flush();
      cur.push(w);
    }); flush();
  }
  function captions(X, t) {
    if (HIDE.some(([a, b]) => t >= a && t < b)) return;
    const ci = CHUNKS.findIndex((c, i) => t >= c[0].s - 0.08 && t < (CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - 0.08, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.4));
    if (ci < 0) return; const c = CHUNKS[ci], font = B(700, 54);
    const k = at(t, c[0].s - 0.08, c[0].s + 0.1);
    const list = c.map(w => w.w), sp = tw(X, ' ', font) * 1.05, ws = list.map(w => tw(X, w, font)), total = ws.reduce((a, b) => a + b, 0) + sp * (list.length - 1);
    const y = 1478, w = Math.min(860, total + 70);
    X.save(); X.globalAlpha = k; X.fillStyle = 'rgba(16,27,51,.82)'; rr(X, 540 - w / 2, y - 62, w, 92, 46); X.fill();
    X.strokeStyle = 'rgba(169,156,122,.55)'; X.lineWidth = 2; X.stroke();
    let xr = 540 + total / 2;
    c.forEach((wd, i) => { const cx = xr - ws[i] / 2; xr -= ws[i] + sp; const on = t >= wd.s - 0.04 && t < wd.e + 0.12, said = t >= wd.s - 0.04;
      text(X, wd.w, cx, y, font, on ? HI : CREAM, said ? 1 : 0.55); });
    X.restore();
  }

  // ── عناصر المشاهد ──
  function bottomShade(X, a) { if (a <= 0) return; const g = X.createLinearGradient(0, 900, 0, 1920); g.addColorStop(0, 'rgba(10,14,28,0)'); g.addColorStop(0.45, 'rgba(10,14,28,.55)'); g.addColorStop(1, 'rgba(10,14,28,.85)'); X.save(); X.globalAlpha = a; X.fillStyle = g; X.fillRect(0, 900, 1080, 1020); X.restore(); }
  function header(X, t) {
    const a = at(t, 6.9, 7.5) * (1 - at(t, 111.3, 111.7));
    const s = 'ماذا بعد انتهاء التدريب؟', f = B(700, 34), w = tw(X, s, f) + 70, h = 64;
    // بوضع البطاقة: يلتصق بزاويتها العليا ويغطي شعار القناة
    const c = VIEW ? cl((VIEW.card - 0.35) / 0.5) : 0;
    let cx = lerp(540, 1030 - w / 2, E.cubicInOut(c)), cy = lerp(204, VIEW ? VIEW.y + 56 : 204, E.cubicInOut(c));
    if (LOGO) { cx = Math.max(LOGO.x2 + 14, 1030) - w / 2; cy = (LOGO.y1 + LOGO.y2) / 2; }
    const opaque = LOGO ? 1 : c;
    if (a <= 0 && !LOGO) return;
    X.save(); X.globalAlpha = LOGO ? 1 : a;
    X.fillStyle = `rgba(16,27,51,${(0.75 + 0.25 * opaque).toFixed(2)})`; rr(X, cx - w / 2, cy - h / 2, w, h, h / 2); X.fill(); X.strokeStyle = GOLD; X.lineWidth = 2; X.stroke();
    X.globalAlpha = a; text(X, s, cx, cy + 12, f, HI); diamond(X, cx - w / 2, cy, 7, GOLD); diamond(X, cx + w / 2, cy, 7, GOLD); X.restore();
  }
  function hook(X, t) {
    if (t > 3.7) return; const out = 3.3;
    bottomShade(X, 1 - at(t, 3.35, 3.7));
    words(X, t, ['فالتدريب', 'بحد', 'ذاته'], [0.09, 1.01, 1.35], 540, 1160, K(900, 96), CREAM, { out });
    // «لا يكفي» تتشقق
    const ck = at(t, 2.95, 3.15, 'expoOut'), f = K(900, 176);
    X.save(); X.beginPath(); X.rect(0, 1180, 1080, 165); X.clip(); X.translate(-10 * ck, -4 * ck);
    words(X, t, ['لا', 'يكفي'], [2.49, 2.61], 540, 1350, f, PINK, { out }); X.restore();
    X.save(); X.beginPath(); X.rect(0, 1345, 1080, 120); X.clip(); X.translate(10 * ck, 6 * ck);
    words(X, t, ['لا', 'يكفي'], [2.49, 2.61], 540, 1350, f, PINK, { out }); X.restore();
    if (ck > 0 && t < out + 0.3) { X.save(); X.globalAlpha = 1 - at(t, out, out + 0.3); X.strokeStyle = CREAM; X.lineWidth = 4; X.beginPath();
      const pts = [[300, 1300], [380, 1345], [470, 1318], [560, 1352], [650, 1322], [740, 1350], [800, 1335]]; const n = Math.max(2, Math.ceil(pts.length * ck));
      pts.slice(0, n).forEach(([x, y], i) => i ? X.lineTo(x, y) : X.moveTo(x, y)); X.stroke(); X.restore(); }
  }
  function title(X, t) {
    if (t < 3.4 || t > 7.3) return; const out = 6.6;
    bottomShade(X, at(t, 3.35, 3.7) * (1 - at(t, 6.8, 7.3)));
    words(X, t, ['ماذا', 'بعد'], [3.5, 3.62], 540, 1150, K(800, 72), HI, { out });
    words(X, t, ['انتهاء', 'التدريب؟'], [3.8, 4.0], 540, 1310, K(900, 112), CREAM, { out });
    const b = at(t, 4.2, 4.9, 'expoOut') * (1 - at(t, out, out + 0.4));
    bar(X, 300, 780, 1385, b, GOLD, 5); diamond(X, 280, 1385, 10, HI, b); diamond(X, 800, 1385, 10, HI, b);
  }
  function chips3(X, t) {
    if (t < 9.2 || t > 13.6) return; const out = 1 - at(t, 13.1, 13.5);
    bottomShade(X, at(t, 9.2, 9.5) * out * 0.8);
    [['وعي', 9.43, 790], ['علم', 10.05, 540], ['مهارة', 11.75, 290]].forEach(([s, ts, x]) => {
      const k = at(t, ts - 0.05, ts + 0.3, 'expoOut') * out; pill(X, s, x, 1240, K(800, 52), k, { h: 100, pad: 90 }); });
  }
  function handoff(X, t) {
    if (t < 14.0 || t > 19.7) return; const out = 1 - at(t, 19.15, 19.6);
    X.save(); X.globalAlpha = out;
    const k1 = at(t, 14.2, 14.6, 'expoOut');
    person(X, 800, 1090, 210, CREAM, k1); text(X, 'المدرب', 800, 1265, K(800, 46), CREAM, k1);
    for (let i = 0; i < 3; i++) { const p = ((t - 14.7 - i * 0.4) % 1.2) / 1.2; if (t > 14.7 + i * 0.4 && t < 16.9) diamond(X, lerp(680, 420, p), 1050 - Math.sin(Math.PI * p) * 40, 9, GOLD, Math.sin(Math.PI * p)); }
    const ka = at(t, 16.93, 17.4, 'cubicOut');
    if (ka > 0) { X.strokeStyle = HI; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(670, 1060); X.lineTo(lerp(670, 420, ka), 1060); X.stroke();
      if (ka > 0.9) { X.fillStyle = HI; X.beginPath(); X.moveTo(400, 1060); X.lineTo(428, 1042); X.lineTo(428, 1078); X.closePath(); X.fill(); } }
    const k2 = at(t, 16.93, 17.3, 'expoOut'), lit = at(t, 17.57, 17.9);
    if (lit > 0) glow(X, 280, 1040, 200, HI, 0.5 * lit);
    person(X, 280, 1090, 210, lit > 0.5 ? HI : 'rgba(243,238,227,.35)', k2); text(X, 'المتدرب', 280, 1265, K(800, 46), lit > 0.5 ? HI : CREAM, k2);
    words(X, t, ['الآن', 'يبدأ', 'دورك'], [16.93, 17.27, 17.57], 540, 1365, K(900, 70), HI);
    X.restore();
  }
  function bigText(X, t, a0, a1, lines) {
    if (t < a0 - 0.1 || t > a1 + 0.3) return;
    bottomShade(X, at(t, a0 - 0.1, a0 + 0.2) * (1 - at(t, a1 - 0.1, a1 + 0.25)));
    lines.forEach(L => words(X, t, L.w, L.t, 540, L.y, L.f, L.c, { out: a1 - 0.25 }));
  }
  function ladder(X, t) {
    if (t < 35.6 || t > 52.8) return; const out = 1 - at(t, 52.2, 52.7);
    X.save(); X.globalAlpha = out;
    text(X, 'سلّم المهارة', 540, 925, K(800, 56), HI, at(t, 37.4, 37.8));
    const k1 = at(t, 39.0, 39.45, 'expoOut'), k2 = at(t, 40.95, 41.4, 'expoOut'), g2 = at(t, 44.6, 45.1);
    if (k1 > 0) { X.save(); X.globalAlpha *= k1; X.fillStyle = 'rgba(243,238,227,.10)'; X.fillRect(590, 1240 + (1 - k1) * 60, 400, 160); X.fillStyle = CREAM; X.fillRect(590, 1240 + (1 - k1) * 60, 400, 8);
      text(X, 'وعي ومهارة', 790, 1340, K(800, 46), CREAM); X.restore(); }
    if (k2 > 0) { X.save(); X.globalAlpha *= k2; if (g2 > 0) glow(X, 345, 1190, 330, HI, 0.35 * g2);
      X.fillStyle = g2 > 0.5 ? 'rgba(207,193,154,.22)' : 'rgba(243,238,227,.10)'; X.fillRect(100, 1060 + (1 - k2) * 60, 480, 340); X.fillStyle = HI; X.fillRect(100, 1060 + (1 - k2) * 60, 480, 8);
      text(X, 'مهارة في اللاوعي', 340, 1180, K(800, 46), CREAM);
      text(X, 'بسلاسة وتمكّن', 340, 1260, K(800, 42), HI, g2); X.restore(); }
    // الشخص يصعد
    const hop = at(t, 41.0, 41.8, 'cubicInOut'), px = lerp(790, 340, hop), base = lerp(1240, 1060, hop) - Math.sin(Math.PI * hop) * 90;
    person(X, px, base - 46, 110, hop > 0.5 ? HI : CREAM, at(t, 39.3, 39.7));
    X.restore();
  }
  function compare(X, t) {
    if (t < 52.4 || t > 60.4) return; const out = 1 - at(t, 59.9, 60.3);
    X.save(); X.globalAlpha = out;
    X.fillStyle = 'rgba(169,156,122,.45)'; X.fillRect(538, 910, 3, 470 * at(t, 52.5, 53.0));
    text(X, 'المتمكّن', 800, 965, K(900, 60), HI, at(t, 52.6, 52.95));
    text(X, 'يفكّر في:', 800, 1025, B(400, 36), MUT, at(t, 52.9, 53.2));
    [['طاقة من أمامه', 53.49], ['مشاعره', 56.15], ['احتياجاته', 56.91]].forEach(([s, ts], i) => { const k = at(t, ts - 0.05, ts + 0.3, 'expoOut');
      diamond(X, 940, 1100 + i * 90 - 14, 9, GOLD, k); text(X, s, 915, 1100 + i * 90 + (1 - k) * 20, B(700, 46), CREAM, k, 'right'); });
    text(X, 'غير المتمكّن', 280, 965, K(900, 60), PINK, at(t, 58.2, 58.55));
    const k = at(t, 59.43, 59.8, 'expoOut');
    if (k > 0) { person(X, 280, 1150, 140, PINK, k); X.save(); X.globalAlpha *= k; X.strokeStyle = PINK; X.lineWidth = 5; X.setLineDash([10, 10]);
      X.beginPath(); X.arc(280, 1130, 110, -Math.PI / 2 + t * 2, -Math.PI / 2 + t * 2 + 5.3); X.stroke(); X.restore();
      text(X, 'ينشغل بنفسه', 280, 1320, B(700, 46), PINK, k); }
    X.restore();
  }
  function roles(X, t, v) {
    if (t < 64.6 || t > 76.0) return; const out = 1 - at(t, 74.4, 75.4);
    const yb = lerp(1060, 940, v.card);
    if (v.card < 0.5) bottomShade(X, at(t, 64.6, 65.0) * out * (1 - v.card));
    const R = [[['قائد', 65.21], ['معلم', 66.63], ['إداري', 67.61]], [['أكبر موظف', 68.87], ['أصغر موظف', 70.01]], [['سنة… سنتين', 72.17], ['عشرون سنة خبرة', 73.65]]];
    R.forEach((row, ri) => { const f = K(800, 44), ws = row.map(([s]) => tw(X, s, f) + 70), tot = ws.reduce((a, b) => a + b, 0) + 24 * (row.length - 1); let xr = 540 + tot / 2;
      row.forEach(([s, ts], i) => { const cx = xr - ws[i] / 2; xr -= ws[i] + 24; pill(X, s, cx, yb + ri * 110, f, at(t, ts - 0.05, ts + 0.3, 'expoOut') * out, { h: 88 }); }); });
  }
  function icon(X, kind, x, y, col) {
    X.save(); X.translate(x, y); X.strokeStyle = col; X.fillStyle = col; X.lineWidth = 5; X.lineCap = 'round'; X.lineJoin = 'round';
    if (kind === 0) { X.beginPath(); X.moveTo(0, -24); X.lineTo(-32, -32); X.lineTo(-32, 28); X.lineTo(0, 36); X.lineTo(32, 28); X.lineTo(32, -32); X.closePath(); X.stroke(); X.beginPath(); X.moveTo(0, -24); X.lineTo(0, 36); X.stroke(); }
    if (kind === 1) { X.beginPath(); X.arc(0, 0, 30, -2.6, 2.2); X.stroke(); X.beginPath(); X.moveTo(-26, 24); X.lineTo(-16, 18); X.lineTo(-28, 10); X.stroke(); }
    if (kind === 2) { X.beginPath(); X.moveTo(0, 30); X.bezierCurveTo(-46, 0, -26, -38, 0, -14); X.bezierCurveTo(26, -38, 46, 0, 0, 30); X.fill(); }
    if (kind === 3) { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; X.fillRect(Math.cos(a) * 30 - 6, Math.sin(a) * 30 - 6, 12, 12); } X.beginPath(); X.arc(0, 0, 24, 0, 6.2832); X.fill(); X.fillStyle = NAVY; X.beginPath(); X.arc(0, 0, 10, 0, 6.2832); X.fill(); }
    X.restore();
  }
  function benefits(X, t) {
    if (t < 76.0 || t > 84.6) return; const out = 1 - at(t, 84.0, 84.45);
    X.save(); X.globalAlpha = out;
    text(X, 'لا تطلع إلا بفائدة', 540, 935, K(800, 54), HI, at(t, 77.0, 77.4));
    const glowK = at(t, 83.77, 84.0);
    [['معرفية', 78.33], ['سلوكية', 79.71], ['وجدانية', 80.79], ['مهارية', 81.83]].forEach(([s, ts], i) => {
      const cx = i % 2 === 0 ? 750 : 320, cy = i < 2 ? 1060 : 1245, k = at(t, ts - 0.05, ts + 0.35, 'expoOut'); if (k <= 0) return;
      X.save(); X.globalAlpha *= k; X.translate(cx, cy + (1 - k) * 40);
      if (glowK > 0) glow(X, 0, 0, 260, HI, 0.3 * glowK);
      X.fillStyle = 'rgba(243,238,227,.07)'; rr(X, -200, -76, 400, 152, 24); X.fill(); X.strokeStyle = glowK > 0.5 ? HI : 'rgba(169,156,122,.6)'; X.lineWidth = glowK > 0.5 ? 4 : 2.5; X.stroke();
      icon(X, i, 130, 0, HI); text(X, s, -30, 20, K(800, 54), CREAM); X.restore(); });
    X.restore();
  }
  function impact(X, t) {
    if (t < 84.0 || t > 93.0) return; const out = 1 - at(t, 92.6, 93.0);
    X.save(); X.globalAlpha = out;
    const r0 = at(t, 89.3, 89.6);
    // نقاط الخلفية تضيء مع مرور الموجة
    if (r0 > 0) { const waves = [0, 0.35, 0.7, 1.05].map(d => (t - 89.37 - d) * 650 + 250);
      for (let y = 330; y < 1700; y += 56) for (let x = 40; x < 1080; x += 56) { const d = Math.hypot(x - 540, y - 740); if (d < 270) continue;
        let a = 0.08; for (const w of waves) if (w > 250) a = Math.max(a, Math.exp(-Math.pow((d - w) / 70, 2)) * 0.95); if (d < Math.max(...waves) - 120) a = Math.max(a, 0.32);
        X.fillStyle = `rgba(207,193,154,${a.toFixed(3)})`; X.beginPath(); X.arc(x, y, 4.5, 0, 6.2832); X.fill(); }
      waves.forEach(w => { if (w < 250 || w > 1500) return; X.strokeStyle = `rgba(207,193,154,${(0.6 * (1 - w / 1500)).toFixed(3)})`; X.lineWidth = 4; X.beginPath(); X.arc(540, 740, w, 0, 6.2832); X.stroke(); }); }
    const kf = at(t, 86.4, 86.8) * (1 - at(t, 89.2, 89.5)), kb = at(t, 89.37, 89.8) * (1 - at(t, 90.8, 91.1));
    text(X, 'الفرد', 540, 1095, K(800, 60), HI, kf); text(X, 'بلادنا كلها', 540, 1095, K(900, 66), HI, kb);
    X.restore();
  }
  function closing(X, t) {
    if (t < 98.2 || t > 111.8) return; const out = 1 - at(t, 111.25, 111.6);
    X.save(); X.globalAlpha = out;
    words(X, t, ['حتى', 'المدرب…'], [98.3, 98.5], 540, 930, K(900, 66), CREAM);
    words(X, t, ['يتعلّم'], [98.8], 540, 1065, K(900, 120), HI);
    pill(X, 'طرح السؤال', 720, 1225, K(800, 44), at(t, 99.6, 99.95, 'expoOut'), { h: 88 });
    pill(X, 'تغيير الموضوع', 330, 1225, K(800, 44), at(t, 104.3, 104.65, 'expoOut'), { h: 88 });
    const km = at(t, 106.5, 106.9);
    if (km > 0) { bar(X, 210, 870, 1300, km, GOLD, 3); text(X, 'كلها مهارات', 540, 1365, B(700, 44), HI, km); }
    X.restore();
  }
  function endCard(X, t) {
    if (t < 111.5) return;
    X.save(); X.globalAlpha = at(t, 111.55, 112.1); X.fillStyle = NAVY; X.fillRect(0, 0, 1080, 1920); glow(X, 540, 900, 700, BUR, 0.9); X.restore();
    words(X, t, ['التدريب', 'بداية…'], [111.9, 112.15], 540, 860, K(900, 92), CREAM);
    words(X, t, ['والأثر', 'يبدأ', 'بعدك'], [112.5, 112.7, 112.9], 540, 1030, K(900, 108), HI);
    const b = at(t, 113.2, 113.9, 'expoOut'); bar(X, 290, 790, 1120, b, GOLD, 4); diamond(X, 540, 1120, 11, HI, b); diamond(X, 270, 1120, 7, GOLD, b); diamond(X, 810, 1120, 7, GOLD, b);
  }

  window.DESIGN = {
    init(w, s, d) { WORDS = w.words; SHOTS = s; DUR = d; buildChunks(); small = document.createElement('canvas'); small.width = 27; small.height = 48; },
    draw(X, IMG, t) {
      X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = NAVY; X.fillRect(0, 0, 1080, 1920);
      const v = viewState(t); VIEW = v; drawVideo(X, IMG, t, v);
      if (v.full > 0.01 && t > 3.7) bottomShade(X, 0.55 * v.full);
      hook(X, t); title(X, t); header(X, t); chips3(X, t); handoff(X, t);
      bigText(X, t, 20.7, 22.5, [{ w: ['لا', 'بد', 'أن', 'يكون', 'عندك'], t: [18.91, 19.17, 19.27, 20.33, 20.51], y: 1150, f: B(700, 50), c: CREAM }, { w: ['دافعٌ', 'للتعلّم', 'الذاتي'], t: [20.83, 21.25, 21.71], y: 1290, f: K(900, 100), c: HI }]);
      bigText(X, t, 30.6, 33.85, [{ w: ['فالتدريب', 'بحد', 'ذاته'], t: [30.69, 31.61, 31.95], y: 1170, f: K(900, 92), c: CREAM }, { w: ['لا', 'يكفي'], t: [33.09, 33.21], y: 1340, f: K(900, 150), c: PINK }]);
      ladder(X, t); compare(X, t);
      bigText(X, t, 61.2, 62.9, [{ w: ['رسالة…', 'وفرصة'], t: [61.35, 62.09], y: 1280, f: K(900, 120), c: HI }]);
      roles(X, t, v); benefits(X, t); impact(X, t);
      bigText(X, t, 90.95, 93.0, [{ w: ['ممكن', 'تطلع', 'بفكرة'], t: [91.05, 91.27, 91.61], y: 1170, f: K(900, 80), c: CREAM }, { w: ['تطوّر', 'فيها', 'البلد', 'كلها'], t: [92.03, 92.37, 92.61, 92.91], y: 1300, f: K(900, 92), c: HI }]);
      bigText(X, t, 93.15, 96.3, [{ w: ['فالواحد'], t: [93.25], y: 1140, f: K(800, 80), c: CREAM }, { w: ['لا', 'يستقلّ'], t: [94.25, 94.43], y: 1300, f: K(900, 136), c: HI }, { w: ['من', 'نفسه'], t: [95.03, 95.17], y: 1430, f: K(800, 80), c: CREAM }]);
      closing(X, t); captions(X, t); endCard(X, t);
    },
  };
})();
