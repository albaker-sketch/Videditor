import W from "./wind.json";

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (x: number) => {
  const p = clamp(x);
  return p * p * p * (p * (p * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rng = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

/** سرعة الريح باللحظة t — الموجب يمين */
export const windAt = (t: number) => {
  const k = W.keys;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const p = smooth((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
      return lerp(k[i - 1][1], k[i][1], p);
    }
  }
  return k[k.length - 1][1];
};
export const { crack: CRACK, tip: TIP, impact: IMPACT } = W;

/* محاكاة حتمية: نابض مخمّد يتبع الريح، تنحسب مرة وحدة */
const HZ = 240;
const N = 68 * HZ;
const bend = new Float32Array(N);
const lag = new Float32Array(N);
const travel = new Float32Array(N);
{
  let x = 0.3, v = 0, y = 0.3, u = 0, d = 0;
  const dt = 1 / HZ;
  for (let i = 0; i < N; i++) {
    const t = i / HZ;
    const w = windAt(t);
    const gust = w * (1 + 0.13 * Math.sin(t * 5.1) + 0.08 * Math.sin(t * 9.7 + 1));
    v += ((gust - x) * 26 - v * 4.4) * dt;
    x += v * dt;
    u += ((x - y) * 60 - u * 6.5) * dt;
    y += u * dt;
    d += w * dt;
    bend[i] = x;
    lag[i] = y;
    travel[i] = d;
  }
}
const at = (a: Float32Array, t: number) => {
  const f = clamp(t * HZ, 0, N - 2);
  const i = Math.floor(f);
  return lerp(a[i], a[i + 1], f - i);
};
export const bendAt = (t: number) => at(bend, t);
export const lagAt = (t: number) => at(lag, t);
export const travelAt = (t: number) => at(travel, t);

/** زاوية سقوط الأرزة */
export const fallAt = (t: number) => {
  if (t < CRACK) return 0;
  const lean = 0.022 * smooth((t - CRACK) / 0.35);
  if (t < TIP) return lean;
  const p = (t - TIP) / (IMPACT - TIP);
  if (p < 1) return lean + 1.5 * Math.pow(p, 2.7);
  const q = t - IMPACT;
  return 1.522 - 0.045 * Math.abs(Math.sin(q * 9)) * Math.exp(-q * 5);
};

type Cam = [number, number, number, number];
const CAM: Cam[] = [
  [0, 430, -860, 0.56],
  [3.3, 230, -760, 0.66],
  [5.6, 860, -980, 0.56],
  [8.2, 520, -900, 0.5],
  [9.9, 520, -930, 0.49],
  [11.4, 520, -4100, 0.5],
  [17.9, 520, -4250, 0.5],
  [19.9, 0, -470, 1.05],
  [28.2, 10, -455, 1.17],
  [33.0, 0, -470, 1.08],
  [36.4, 90, -430, 1.02],
  [38.5, 60, -450, 1.02],
  [40.0, 1040, -640, 0.86],
  [43.4, 1030, -905, 0.6],
  [46.8, 1040, -905, 0.63],
  [48.7, 1080, -905, 0.61],
  [51.1, 1390, -860, 0.53],
  [51.8, 1410, -860, 0.53],
  [53.3, 40, -500, 1.0],
  [58.0, 0, -470, 1.08],
  [60.6, 0, -760, 0.86],
  [66, 0, -775, 0.85],
];
export const camAt = (t: number) => {
  let c = CAM[CAM.length - 1];
  for (let i = 1; i < CAM.length; i++) {
    if (t <= CAM[i][0]) {
      const a = CAM[i - 1], b = CAM[i];
      const p = clamp((t - a[0]) / (b[0] - a[0]));
      const k = p * p * (3 - 2 * p);
      c = [t, lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k))];
      break;
    }
  }
  const storm = Math.max(0, Math.abs(windAt(t)) - 1.25) * 9 * (t < 39 ? 1 : 0.35);
  const hit = t > IMPACT ? 34 * Math.exp(-(t - IMPACT) * 5) : 0;
  const snap = t > CRACK ? 12 * Math.exp(-(t - CRACK) * 9) : 0;
  const s = storm + hit + snap;
  return {
    x: c[1] + 6 * Math.sin(t * 0.7) + (s * Math.sin(t * 31)) / c[3],
    y: c[2] + 5 * Math.sin(t * 0.53 + 1) + (s * Math.sin(t * 37 + 2)) / c[3],
    z: c[3],
  };
};
