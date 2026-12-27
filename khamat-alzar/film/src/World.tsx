import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, cancelRender, useCurrentFrame, useVideoConfig } from "remotion";
import { camAt, clamp, CRACK, IMPACT, lerp, rng, smooth, travelAt, windAt } from "./sim";
import { BREAK, CEDAR_X, HORIZON, loadPlates, lookAt, makeScene } from "./gl";

const VW = 1080, VH = 1920;
type Ctx = CanvasRenderingContext2D;
type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const GOLD = hex("#A99C7A"), HI = hex("#CFC19A"), CREAM = hex("#F3EEE3");

const sunAt = (t: number) =>
  Math.max(0.6 * smooth((t - 29.9) / 2.2) * (1 - smooth((t - 33.2) / 1.4)), smooth((t - 52.6) / 4.2));

/* ───── بذور ثابتة ───── */
const r0 = rng(7);
const THREADS = Array.from({ length: 30 }, (_, i) => ({
  y: (i + r0()) / 30, x: r0(), len: 520 + r0() * 900, sp: 0.75 + r0() * 0.9, w: 1.2 + r0() * 2.2, ph: r0() * 6.3, amp: 18 + r0() * 46,
  loop: i % 7 === 2 ? 34 + r0() * 34 : 0, a: 0.12 + r0() * 0.2,
}));
const MOTES = Array.from({ length: 60 }, () => ({ x: r0(), y: r0(), r: 0.8 + r0() * 2, sp: 0.5 + r0(), ph: r0() * 6.3 }));
/* قصاصات ورق وقش تطير مع الريح */
const BITS = Array.from({ length: 34 }, () => ({ x: r0(), y: 0.32 + r0() * 0.6, l: 7 + r0() * 15, w: 2 + r0() * 3.4, sp: 0.8 + r0() * 0.8, ph: r0() * 6.3, c: r0() }));
const DUST = Array.from({ length: 130 }, () => ({ u: r0(), vx: (r0() - 0.4) * 420, vy: -60 - r0() * 420, r: 90 + r0() * 230, d: r0() * 0.12, c: r0() }));
const CHIPS = Array.from({ length: 60 }, () => ({ vx: (r0() - 0.45) * 900, vy: -150 - r0() * 700, s: 5 + r0() * 17, w: 1.5 + r0() * 3.5, rot: r0() * 12 - 6, d: r0() * 0.1, c: r0() }));

/* ───── خيوط الريح ───── */
const threads = (c: Ctx, t: number, cam: { x: number; y: number; z: number }, tint: RGB) => {
  const w = windAt(t), pow = Math.min(1.5, Math.abs(w));
  if (pow < 0.06) return;
  const gy = 960 - cam.y * cam.z;
  const dir = Math.sign(w), T = travelAt(t);
  const tx = 540 + (CEDAR_X - cam.x) * cam.z, near = t > 39 && t < 46;
  c.lineCap = "butt";
  for (const h of THREADS) {
    const len = h.len * (0.55 + 0.45 * pow);
    const span = VW + 2 * 1500;
    const head = ((((h.x * span + T * 1150 * h.sp - (cam.x - 430) * 0.35) % span) + span) % span) - 1500;
    const lane = h.y * VH;
    const n = 44;
    let ox = 0, oy = 0;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      let x = head - dir * len * (1 - u);
      let y = lane + h.amp * Math.sin(x * 0.0042 + h.ph + t * 0.5) + 14 * Math.sin(x * 0.011 + h.ph * 2);
      if (h.loop && u > 0.62) {
        const q = clamp((u - 0.62) / 0.34) * Math.PI * 1.75;
        const rr = h.loop * (1 - 0.35 * clamp((u - 0.62) / 0.34));
        x = head - dir * len * 0.38 + dir * rr * Math.sin(q) + dir * 18 * (u - 0.62);
        y = lane + h.amp * Math.sin((head - dir * len * 0.38) * 0.0042 + h.ph + t * 0.5) + 14 * Math.sin((head - dir * len * 0.38) * 0.011 + h.ph * 2) - rr * (1 - Math.cos(q));
      }
      if (near) {
        const d = (x - tx) / (330 * cam.z);
        y += (lane > 980 ? 1 : -1) * 70 * Math.exp(-d * d);
      }
      if (i) {
        const al = Math.pow(Math.sin(Math.PI * clamp(u * 0.94 + 0.03)), 0.9) * h.a * clamp(pow * 0.95) * clamp((gy + 10 - y) / 70);
        if (al > 0.01) {
          c.strokeStyle = css(tint, al);
          c.lineWidth = h.w * (0.35 + 0.85 * Math.sin(Math.PI * u));
          c.beginPath(); c.moveTo(ox, oy); c.lineTo(x, y); c.stroke();
        }
      }
      ox = x; oy = y;
    }
  }
};

/* ───── الإطار الهندسي ───── */
const girih = (c: Ctx, t: number) => {
  const p = clamp((t - 10.7) / 2.4), out = 1 - smooth((t - 18.0) / 0.9);
  if (p <= 0 || out <= 0) return;
  c.save(); c.translate(540, 900); c.globalAlpha = out;
  const zoom = 1 + 0.35 * (1 - out); c.scale(zoom, zoom);
  c.rotate((t - 14) * 0.012);
  const R = 470;
  const part = (pts: number[][], k: number, w: number, col: string) => {
    if (k <= 0) return;
    let tot = 0; const seg = pts.slice(1).map((q, i) => { const d = Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]); tot += d; return d; });
    let left = tot * Math.min(1, k);
    c.strokeStyle = col; c.lineWidth = w; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < seg.length && left > 0; i++) {
      const f = Math.min(1, left / seg[i]);
      c.lineTo(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)); left -= seg[i];
    }
    c.stroke();
  };
  const ring = (r: number, n: number, off = 0) => Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((i / n) * 2 * Math.PI + off), r * Math.sin((i / n) * 2 * Math.PI + off)]);
  const e = smooth(p);
  for (const [rr, w, a] of [[R, 5, 1], [R - 24, 2, 0.6]] as const)
    for (const o of [0, Math.PI / 4]) part(ring(rr, 4, o), e * 1.05, w, css(o ? HI : GOLD, a));
  part(ring(R + 26, 120), smooth(p * 1.15 - 0.15), 2.5, css(GOLD, 0.75));
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8, k = smooth(p * 2 - 0.7 - i * 0.07);
    const q = R * 0.765, z = R + 26;
    part([[q * Math.cos(a), q * Math.sin(a)], [z * Math.cos(a - 0.13), z * Math.sin(a - 0.13)]], k, 2, css(HI, 0.55));
    part([[q * Math.cos(a), q * Math.sin(a)], [z * Math.cos(a + 0.13), z * Math.sin(a + 0.13)]], k, 2, css(HI, 0.55));
    c.fillStyle = css(CREAM, 0.9 * k); c.beginPath(); c.arc(R * Math.cos((i * Math.PI) / 4), R * Math.sin((i * Math.PI) / 4), 6 * k, 0, 7); c.fill();
  }
  c.restore();
};

let grainCv: HTMLCanvasElement | null = null;
const grain = () => {
  if (grainCv) return grainCv;
  const g = document.createElement("canvas"); g.width = g.height = 256;
  const c = g.getContext("2d")!, d = c.createImageData(256, 256), r = rng(3);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  c.putImageData(d, 0, 0);
  return (grainCv = g);
};

/* نفثة غبار بنسيج متشعّب */
let puffs: HTMLCanvasElement[] | null = null;
const puff = () => {
  if (puffs) return puffs;
  const S = 192, r = rng(19), G = 64, lat = Array.from({ length: G * G }, () => r());
  const n2 = (x: number, y: number) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    const L = (a: number, b: number) => lat[(((b % G) + G) % G) * G + (((a % G) + G) % G)];
    return lerp(lerp(L(i, j), L(i + 1, j), u), lerp(L(i, j + 1), L(i + 1, j + 1), u), v);
  };
  const fbm = (x: number, y: number) => { let a = 0.5, q = 0; for (let k = 0; k < 5; k++) { q += a * n2(x, y); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= 0.5; } return q; };
  return (puffs = [0, 1, 2, 3].map((k) => {
    const cv = document.createElement("canvas"); cv.width = cv.height = S;
    const c = cv.getContext("2d")!, d = c.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const X = (x / S) * 2 - 1, Y = (y / S) * 2 - 1, R = Math.hypot(X, Y), f = fbm(x / 34 + k * 9, y / 34 + k * 5), e = fbm(x / 34 + k * 9 + 0.25, y / 34 + k * 5 + 0.45);
      const al = smooth((1.02 - R - (1 - f * 1.55) * 0.75) / 0.62), li = clamp(0.72 + (f - e) * 2.4 - Y * 0.16, 0.35, 1.1), i = (y * S + x) * 4;
      d.data[i] = 176 * li; d.data[i + 1] = 160 * li; d.data[i + 2] = 141 * li; d.data[i + 3] = al * 255;
    }
    c.putImageData(d, 0, 0); return cv;
  }));
};

const draw = (c: Ctx, t: number, frame: number) => {
  const cam = camAt(t), sun = sunAt(t), Z = cam.z, wT = windAt(t), L = lookAt(t);
  const gy = 960 - cam.y * Z, X = (x: number) => 540 + (x - cam.x) * Z;
  const fog = L.fog.map((v) => v * 255) as RGB, tint = (h: RGB): RGB => h.map((v, i) => Math.min(255, v * L.tint[i])) as RGB;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, VW, VH);

  // وهج الشمس عند الأفق
  if (sun > 0.01) {
    const x = X(20), y = gy + HORIZON * Z - 10, rg = c.createRadialGradient(x, y, 10, x, y, 820);
    rg.addColorStop(0, `rgba(255,232,180,${0.42 * sun})`); rg.addColorStop(0.2, `rgba(255,205,135,${0.22 * sun})`); rg.addColorStop(1, "rgba(255,190,120,0)");
    c.globalCompositeOperation = "screen"; c.fillStyle = rg; c.fillRect(0, 0, VW, VH); c.globalCompositeOperation = "source-over";
  }

  // شظايا الخشب والقشر لحظة القصم
  const tx = X(CEDAR_X);
  for (const p of CHIPS) {
    const q = t - CRACK - p.d;
    if (q <= 0 || q > 1.7) continue;
    const y = Math.min(0, -BREAK + p.vy * q + 900 * q * q);
    c.save(); c.translate(tx + p.vx * q * Z, gy + y * Z); c.rotate(p.rot * q); c.scale(Z, Z);
    c.fillStyle = css(tint(p.c > 0.45 ? hex("#D9B27C") : hex("#5B4C40")), 1 - clamp((q - 1.1) / 0.6)); c.fillRect(-p.s, -p.w / 2, p.s * 2, p.w); c.restore();
  }

  threads(c, t, cam, [255, 255, 255]);
  const T = travelAt(t), pow = clamp((Math.abs(wT) - 0.35) / 0.8);
  if (pow > 0.01 && gy < VH + 500)
    for (const b of BITS) {
      const span = 1500, x = ((((b.x * span + T * 980 * b.sp) % span) + span) % span) - 210;
      const y = b.y * VH + 46 * Math.sin(t * 2.1 * b.sp + b.ph) + 20 * Math.sin(t * 5.3 + b.ph * 2);
      const tw = Math.abs(Math.cos(t * 7 * b.sp + b.ph));
      c.save(); c.translate(x, y); c.rotate(0.5 * Math.sin(t * 4 + b.ph) + b.ph); c.fillStyle = css(tint(mix(hex("#7FA04A"), hex("#CDB677"), b.c)), 0.8 * pow);
      c.beginPath(); c.ellipse(0, 0, b.l, 0.6 + b.w * tw, 0, 0, 7); c.fill(); c.restore();
    }
  for (const m of MOTES) {
    const x = ((((m.x * 1300 + T * 700 * m.sp + t * 6) % 1300) + 1300) % 1300) - 110, y = m.y * VH + 22 * Math.sin(t * 0.8 + m.ph);
    c.fillStyle = css(mix(fog, [255, 255, 255], 0.5), 0.12 + 0.2 * clamp(Math.abs(wT)) + 0.2 * sun); c.beginPath(); c.arc(x, y, m.r, 0, 7); c.fill();
  }
  girih(c, t);

  // غبار السقوط
  const q = t - IMPACT;
  if (q > -0.02 && q < 5) {
    const v = smooth((q - 0.7) / 0.75) * (1 - smooth((q - 1.75) / 1.9)), D = hex("#AD9A82"), S = hex("#6E6154");
    const vg = c.createLinearGradient(0, 0, 0, VH);
    vg.addColorStop(0, css(mix(S, fog, 0.5), v * 0.6)); vg.addColorStop(0.55, css(mix(D, fog, 0.2), v * 0.82)); vg.addColorStop(1, css(S, v * 0.72));
    c.fillStyle = vg; c.fillRect(0, 0, VW, VH);
    for (const d of DUST) {
      const k = q - d.d;
      if (k <= 0) continue;
      const drag = (1 - Math.exp(-k * 2.2)) / 2.2;
      const x = -80 + d.u * 1240 + d.vx * drag * 1.3, y = Math.min(gy, 1520) + 20 + d.vy * drag * (0.8 + 2.4 * smooth(k / 1.8));
      const rad = d.r * (0.3 + 1.0 * (1 - Math.exp(-k * 1.5))), al = 0.42 * clamp(k / 0.15) * (1 - smooth((k - 0.8) / 2.7));
      const sp = puff()[(d.c * 4) | 0];
      c.save(); c.globalAlpha = al * 1.25; c.translate(x, y); c.rotate((d.c - 0.5) * 0.8 + (d.u - 0.5) * k * 0.25); c.drawImage(sp, -rad * 1.35, -rad * 1.35, rad * 2.7, rad * 2.7); c.restore();
    }
  }

  // تعتيم خلف النص + حواف
  const tg = c.createLinearGradient(0, 0, 0, 800), K = mix(fog, [6, 10, 18], 0.9);
  tg.addColorStop(0, css(K, 0.58 + 0.16 * sun)); tg.addColorStop(0.55, css(K, 0.42 + 0.22 * sun)); tg.addColorStop(1, css(K, 0));
  c.fillStyle = tg; c.fillRect(0, 0, VW, 800);
  const vg = c.createRadialGradient(540, 940, 680, 540, 960, 1260);
  vg.addColorStop(0, "rgba(4,6,10,0)"); vg.addColorStop(1, "rgba(4,6,10,0.42)");
  c.fillStyle = vg; c.fillRect(0, 0, VW, VH);
  c.globalAlpha = 0.03;
  const gr = grain(), ox = (frame * 73) % 256, oy = (frame * 131) % 256;
  for (let x = -ox; x < VW; x += 256) for (let y = -oy; y < VH; y += 256) c.drawImage(gr, x, y);
  c.globalAlpha = 1;
  const io = smooth((t - 63.3) / 0.6);
  if (io > 0) { c.fillStyle = `rgba(6,9,18,${io})`; c.fillRect(0, 0, VW, VH); }
};

type Scene = ReturnType<typeof makeScene>;
export const World: React.FC = () => {
  const g = useRef<HTMLCanvasElement>(null), o = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<Scene | null>(null);
  const [hold] = useState(() => delayRender("تحميل صور المشاهد", { timeoutInMilliseconds: 90000 }));
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  useEffect(() => { loadPlates().then((T) => setScene(() => makeScene(g.current!, T))).catch(cancelRender); }, []);
  useLayoutEffect(() => {
    if (!scene) return;
    const t = frame / fps;
    scene(t, camAt(t)); draw(o.current!.getContext("2d")!, t, frame); continueRender(hold);
  }, [scene, frame, fps, hold]);
  const st = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;
  return <><canvas ref={g} width={VW} height={VH} style={st} /><canvas ref={o} width={VW} height={VH} style={st} /></>;
};
