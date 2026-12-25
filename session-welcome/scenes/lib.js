// مكتبة مشتركة لمشاهد الفيلم — كل الألوان من project.json (ctx.P)
const REJ = '#B8455E';   // درجة أفتح من العنابي للأختام فوق الخلفية الداكنة

const JM = {
  REJ,
  cl: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),

  bg(ctx, col) { const { X } = ctx; X.fillStyle = col || ctx.P.bg; X.fillRect(0, 0, ctx.W, ctx.H); },

  // توهج خفيف خلف عنصر (تدرج شعاعي، مو bloom)
  glow(ctx, x, y, r, col, a) {
    const { X } = ctx; const g = X.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col); g.addColorStop(1, col.length === 7 ? col + '00' : 'rgba(0,0,0,0)');
    X.save(); X.globalAlpha *= a; X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore();
  },

  diamond(X, x, y, s, col, a = 1) {
    X.save(); X.globalAlpha *= a; X.fillStyle = col; X.beginPath();
    X.moveTo(x, y - s); X.lineTo(x + s, y); X.lineTo(x, y + s); X.lineTo(x - s, y); X.closePath(); X.fill(); X.restore();
  },

  // خط أفقي يرتسم من اليمين لليسار (لغة الشعار)
  bar(X, x1, x2, y, k, col, h = 6, a = 1) {
    if (k <= 0) return; const w = (x2 - x1) * JM.cl(k);
    X.save(); X.globalAlpha *= a; X.fillStyle = col; X.fillRect(x2 - w, y - h / 2, w, h); X.restore();
  },

  // صورة تملأ مستطيلاً (cover) مع زوم ونقطة تركيز
  photo(ctx, name, R, o = {}) {
    const { X } = ctx; const im = typeof name === 'string' ? ctx.img(name) : name; if (!im) return;
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    const z = o.zoom || 1, fx = o.fx ?? 0.5, fy = o.fy ?? 0.4;
    const s = Math.max(R.w / iw, R.h / ih) * z, dw = iw * s, dh = ih * s;
    let dx = R.x + R.w / 2 - fx * dw + (0.5 - 0.5) * 0, dy = R.y + R.h / 2 - fy * dh;
    dx = Math.min(R.x, Math.max(R.x + R.w - dw, dx)); dy = Math.min(R.y, Math.max(R.y + R.h - dh, dy));
    X.save(); X.beginPath(); X.roundRect(R.x, R.y, R.w, R.h, o.r || 0); X.clip();
    if (o.filter) X.filter = o.filter;
    X.globalAlpha *= (o.alpha ?? 1); X.drawImage(im, dx, dy, dw, dh); X.filter = 'none';
    if (o.tint) { X.globalAlpha = o.tintA ?? 0.35; X.fillStyle = o.tint; X.fillRect(R.x, R.y, R.w, R.h); }
    X.restore();
  },

  // زوايا ذهبية حول إطار
  corners(X, R, len, col, k = 1, w = 4) {
    if (k <= 0) return; const L = len * JM.cl(k), g = 18;
    X.save(); X.strokeStyle = col; X.lineWidth = w; X.lineCap = 'square';
    const c = [[R.x - g, R.y - g, 1, 1], [R.x + R.w + g, R.y - g, -1, 1], [R.x - g, R.y + R.h + g, 1, -1], [R.x + R.w + g, R.y + R.h + g, -1, -1]];
    c.forEach(([x, y, sx, sy]) => { X.beginPath(); X.moveTo(x + sx * L, y); X.lineTo(x, y); X.lineTo(x, y + sy * L); X.stroke(); });
    X.restore();
  },

  // ختم «مرفوض»: k = 0→1 لحظة النزول، بعدها ثابت
  stamp(ctx, x, y, k, o = {}) {
    if (k <= 0) return; const { X } = ctx;
    const e = ctx.E.expoOut(JM.cl(k)), sc = (o.scale || 1) * (1.9 - 0.9 * e), a = JM.cl(k * 3) * (o.alpha ?? 1);
    const txt = o.text || 'مرفوض', size = o.size || 120, col = o.color || REJ;
    X.save(); X.translate(x, y); X.rotate((o.rot ?? -0.18)); X.scale(sc, sc); X.globalAlpha *= a;
    X.font = ctx.font('display', 900, size); const tw = Math.max(X.measureText(txt).width, size * 2.2);
    const w = tw + size * 0.9, h = size * 1.55;
    X.strokeStyle = col; X.lineWidth = size * 0.075; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, size * 0.16); X.stroke();
    X.lineWidth = size * 0.025; X.beginPath(); X.roundRect(-w / 2 + size * 0.13, -h / 2 + size * 0.13, w - size * 0.26, h - size * 0.26, size * 0.1); X.stroke();
    ctx.text(X, txt, 0, size * 0.06, { family: 'display', weight: 900, size, color: col });
    // ملمس حبر: نقاط مقطوعة ثابتة
    X.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) { const px = (ctx.hash01(i, o.seed || 1) - 0.5) * w, py = (ctx.hash01(i + 99, o.seed || 1) - 0.5) * h, r = 1 + 5 * ctx.hash01(i + 7, o.seed || 1);
      X.beginPath(); X.arc(px, py, r, 0, 6.2832); X.fill(); }
    X.restore();
  },

  // أيقونة شخص
  person(X, x, y, s, col, a = 1) {
    if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = col;
    X.beginPath(); X.arc(x, y - s * 0.32, s * 0.2, 0, 6.2832); X.fill();
    X.beginPath(); X.moveTo(x - s * 0.36, y + s * 0.42); X.lineTo(x - s * 0.36, y + s * 0.18);
    X.quadraticCurveTo(x - s * 0.36, y - s * 0.08, x, y - s * 0.08); X.quadraticCurveTo(x + s * 0.36, y - s * 0.08, x + s * 0.36, y + s * 0.18);
    X.lineTo(x + s * 0.36, y + s * 0.42); X.closePath(); X.fill(); X.restore();
  },

  // كرت ترجمة أسفل الشاشة، الكلمات المهمة بالذهبي
  // list: [{s, e, text, hl:[...]}]
  subtitle(ctx, t, list, o = {}) {
    const { X, P } = ctx; const it = list.find(c => t >= c.s - 0.05 && t < c.e + 0.18); if (!it) return;
    const kin = ctx.at(t, it.s - 0.05, it.s + 0.25, 'cubicOut'), kout = 1 - ctx.at(t, it.e - 0.02, it.e + 0.16, 'cubicIn');
    const a = kin * kout; if (a <= 0) return;
    const size = o.size || 46, y = o.y || 960;
    const L = ctx.text.layout(X, it.text, { family: 'body', weight: 700, size, maxWidth: 1500 });
    const lw = L.width, lh = L.lh * L.lines.length, pw = lw + 100, ph = lh + 34;
    X.save(); X.globalAlpha = a; X.translate(0, (1 - kin) * 22);
    X.fillStyle = P.clay; X.beginPath(); X.roundRect(960 - pw / 2, y - ph / 2, pw, ph, 22); X.fill();
    JM.diamond(X, 960 + pw / 2, y, 9, P.acc); JM.diamond(X, 960 - pw / 2, y, 9, P.acc);
    const hl = it.hl || [];
    ctx.text.drawLayout(X, L, 960, y - lh / 2 + L.lh * 0.72, { align: 'center', color: P.ink,
      perWord: (i, word) => hl.some(h => word.includes(h)) ? { color: P.hi } : {} });
    X.restore();
  },

  // كلمات تطلع من تحت خط السطر بالتتابع (كلمة كلمة — الحروف متصلة)
  rise(ctx, t, str, x, y, s, o = {}) {
    const { X, P } = ctx; const L = o.L || ctx.text.layout(X, str, { family: o.family || 'display', weight: o.weight || 800, size: o.size || 90, maxWidth: o.maxWidth || 1600, lineHeight: o.lineHeight || 1.45 });
    const gap = o.gap ?? 0.09, hl = o.hl || [], out = o.out;
    return ctx.text.drawLayout(X, L, x, y, { align: o.align || 'center', color: o.color || P.ink,
      perWord: (i, word) => { const k = ctx.at(t, s + i * gap, s + i * gap + (o.dur || 0.45), 'expoOut'); if (k <= 0) return { skip: true };
        let a = 1; if (out != null) a = 1 - ctx.at(t, out + i * 0.03, out + i * 0.03 + 0.25, 'cubicIn');
        return { clipUp: 1, dy: (1 - k) * L.size * 0.9, alpha: a, color: hl.some(h => word.includes(h)) ? (o.hlColor || P.acc) : undefined }; } });
  },

  // يحوّل الخلفية البنفسجية لعنابي (يحافظ على الإضاءة) — يرجع كانفس
  recolorPurple(ctx, name, target = [106, 37, 55]) {
    const im = ctx.img(name), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const Y = c.getContext('2d'); Y.drawImage(im, 0, 0);
    const d = Y.getImageData(0, 0, w, h), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn;
      if (dl < 0.12) continue; let hue;
      if (mx === r) hue = 60 * (((g - b) / dl) % 6); else if (mx === g) hue = 60 * ((b - r) / dl + 2); else hue = 60 * ((r - g) / dl + 4);
      if (hue < 0) hue += 360;
      const m = Math.max(0, Math.min(1, 1 - Math.abs(hue - 278) / 45)) * Math.min(1, (dl / mx - 0.25) * 3); if (m <= 0) continue;
      const L = 0.3 * r + 0.59 * g + 0.11 * b, f = 0.55 + 1.6 * L;
      for (let k = 0; k < 3; k++) a[i + k] = a[i + k] * (1 - m) + Math.min(255, target[k] * f) * m;
    }
    Y.putImageData(d, 0, 0); return c;
  },

  // كلمات متزامنة مع الصوت: الكلمة i تطلع وقت نطقها
  vwords(ctx, t, str, line, x, y, o = {}) {
    const { X, P } = ctx; const L = ctx.text.layout(X, str, { family: o.family || 'display', weight: o.weight || 900, size: o.size || 90, maxWidth: o.maxWidth || 1700 });
    const hl = o.hl || {}, out = o.out;
    return ctx.text.drawLayout(X, L, x, y, { align: o.align || 'center', color: o.color || P.ink,
      perWord: (i, word) => { const w = ctx.wordTime(line, Math.min(i + (o.off || 0), ctx.wordsOf(line).length - 1)); const s = w.s - 0.08;
        const k = ctx.at(t, s, s + 0.4, 'expoOut'); if (k <= 0) return { skip: true };
        let a = 1; if (out != null) a = 1 - ctx.at(t, out + i * 0.03, out + i * 0.03 + 0.25, 'cubicIn');
        const c = Object.keys(hl).find(h => word.includes(h));
        return { clipUp: 1, dy: (1 - k) * L.size * 0.85, alpha: a, color: c ? hl[c] : undefined }; } });
  },

  // طالب (مع يد مرفوعة اختيارياً)
  student(X, x, y, s, col, raise = 0, a = 1) {
    if (a <= 0) return;
    if (raise > 0) { X.save(); X.globalAlpha *= a; X.strokeStyle = col; X.lineCap = 'round'; X.lineWidth = s * 0.13;
      const r = Math.min(1, raise); X.beginPath(); X.moveTo(x + s * 0.26, y + s * 0.02);
      X.lineTo(x + s * (0.26 + 0.1 * r), y + s * (0.02 - 0.62 * r)); X.stroke();
      X.fillStyle = col; X.beginPath(); X.arc(x + s * (0.26 + 0.1 * r), y + s * (0.02 - 0.66 * r), s * 0.09, 0, 6.2832); X.fill(); X.restore(); }
    JM.person(X, x, y, s, col, a);
  },

  // شكل هندسي (دائرة/مربع/مثلث) للانفجار والحركة
  shape(X, kind, x, y, s, rot, col, a = 1) {
    if (a <= 0) return; X.save(); X.globalAlpha *= a; X.translate(x, y); X.rotate(rot); X.fillStyle = col; X.beginPath();
    if (kind === 0) X.arc(0, 0, s / 2, 0, 6.2832); else if (kind === 1) X.roundRect(-s / 2, -s / 2, s, s, s * 0.18);
    else { X.moveTo(0, -s * 0.55); X.lineTo(s * 0.5, s * 0.35); X.lineTo(-s * 0.5, s * 0.35); X.closePath(); }
    X.fill(); X.restore();
  },
  // صندوق المحادثة (يتكرر بالافتتاح والكشف)
  chatBox(ctx, t, o) {
    const { X, P } = ctx, x = o.x ?? 90, y = o.y ?? 1020, w = o.w ?? 900, h = o.h ?? 170;
    X.save(); X.globalAlpha *= o.a ?? 1;
    X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowBlur = 40; X.shadowOffsetY = 14;
    X.fillStyle = '#2A2927'; X.beginPath(); X.roundRect(x, y, w, h, 44); X.fill(); X.shadowColor = 'transparent';
    X.strokeStyle = 'rgba(240,238,230,.14)'; X.lineWidth = 2; X.stroke();
    if (o.text) ctx.text(X, o.text, x + w - 50, y + h / 2 + 18, { family: 'body', weight: 700, size: 46, color: P.paper, align: 'right' });
    else ctx.text(X, 'اكتب طلبك…', x + w - 50, y + h / 2 + 18, { family: 'body', weight: 400, size: 44, color: 'rgba(240,238,230,.35)', align: 'right' });
    if (o.cursor != null) { const on = Math.floor(t * 2.4) % 2 === 0; if (on) { X.fillStyle = P.acc; X.fillRect(o.cursor, y + h / 2 - 30, 5, 56); } }
    const bx = x + 70, by = y + h / 2, ps = o.press || 0, sc = 1 - 0.15 * Math.sin(Math.PI * ps);
    X.fillStyle = o.sendOn ? P.acc : 'rgba(240,238,230,.18)'; X.beginPath(); X.arc(bx, by, 40 * sc, 0, 6.2832); X.fill();
    X.strokeStyle = P.paper; X.lineWidth = 6; X.lineCap = 'round'; X.lineJoin = 'round'; X.beginPath(); X.moveTo(bx, by + 16 * sc); X.lineTo(bx, by - 16 * sc); X.moveTo(bx - 13 * sc, by - 4 * sc); X.lineTo(bx, by - 17 * sc); X.lineTo(bx + 13 * sc, by - 4 * sc); X.stroke();
    X.restore();
  },
  // «باستخدام Claude» متوسّطة بمسافة صحيحة
  withClaude(ctx, ar, x, y, size, col, ccol, a = 1, fam = 'display') {
    const { X } = ctx; if (a <= 0) return;
    X.font = ctx.font(fam, 800, size); const wa = X.measureText(ar).width; X.font = ctx.font('num', 700, size * 1.1); const wc = X.measureText('Claude').width;
    const tot = wa + size * 0.45 + wc;
    ctx.text(X, ar, x + tot / 2, y, { family: fam, weight: 800, size, color: col, align: 'right', alpha: a });
    ctx.text(X, 'Claude', x - tot / 2, y, { family: 'num', weight: 700, size: size * 1.1, color: ccol, align: 'left', dir: 'ltr', alpha: a });
  },
  // شارة «من كلام المشاركين»: كبسولة برتقالية + علامة اقتباس + خط يرتسم تحتها
  quoteTag(ctx, t, s, y, at0, size = 50, marks = true) {
    const { X, P } = ctx, k = ctx.at(t, at0, at0 + .45, 'backOut'); if (k <= 0) return;
    X.font = ctx.font('display', 800, size); X.direction = 'rtl'; const w = X.measureText(s).width + size * 2.9, h = size * 1.9;
    X.save(); X.translate(540, y); X.scale(k, k); X.fillStyle = P.acc; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2); X.fill();
    ctx.text(X, s, marks ? -size * .5 : 0, size * .34, { family: 'display', weight: 800, size, color: P.paper });
    X.fillStyle = P.paper; const q = size * .2; for (const dx of marks ? [0, size * .52] : []) { const cx = w / 2 - size * .85 - dx, cy = -size * .12; X.beginPath(); X.arc(cx, cy + q * .6, q, 0, 6.2832); X.fill(); X.beginPath(); X.moveTo(cx + q, cy + q * .6); X.quadraticCurveTo(cx + q, cy - q * 1.5, cx - q * .5, cy - q * 1.6); X.lineTo(cx - q * .2, cy - q * .6); X.closePath(); X.fill(); }
    X.restore();
    const u = ctx.at(t, at0 + .3, at0 + .8, 'cubicInOut'); X.fillStyle = P.acc; X.beginPath(); X.roundRect(540 + w * .3 - w * .6 * u, y + h / 2 + 16, Math.max(1, w * .6 * u), 7, 4); X.fill();
  },
  // علامة Claude النصية مع نقطة برتقالية
  wordmark(ctx, x, y, size, col, a = 1) {
    const { X, P } = ctx; if (a <= 0) return;
    ctx.text(X, 'Claude', x, y, { family: 'num', weight: 700, size, color: col || P.paper, dir: 'ltr', alpha: a });
  },

  // شعار صغير بالزاوية
  watermark(ctx, a = 0.5) { return;
    const { X } = ctx; const im = ctx.img('logo'); if (!im) return;
    X.save(); X.globalAlpha = a; X.drawImage(im, 56, 44, 84, 75); X.restore();
  },

  shake(ctx, t, hits, amp = 16) {
    let dx = 0, dy = 0;
    for (const h of hits) { const d = t - h; if (d >= 0 && d < 0.45) { const e = Math.exp(-d * 11) * amp; dx += e * Math.sin(d * 95); dy += e * Math.cos(d * 77); } }
    return [dx, dy];
  },
};
globalThis.JM = JM;
export default JM;
