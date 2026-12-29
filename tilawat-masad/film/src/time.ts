/** توقيت التلاوة بالثواني من بداية ملف الصوت الأصلي — الصوت ما ينقص ولا يتحرك */
export const FPS = 30;
export const T0 = 5.6; // بداية التلاوة بالفيديو
export const END = T0 + 23.7; // بداية البطاقة الختامية
export const TOTAL = END + 6.4;
export const SRC_FPS = 30000 / 1001;
export const SRC_N = 732;
export type Line = { in: number; out: number; words: number[]; rows: number[]; size: number };
export const LINES: Line[] = [
  { in: 0.0, out: 2.62, words: [0.15, 0.55, 1.05, 1.72], rows: [4], size: 118 },
  { in: 2.86, out: 6.02, words: [2.93, 3.6, 4.3, 4.72, 5.22], rows: [3, 2], size: 132 },
  { in: 6.32, out: 11.55, words: [6.4, 6.75, 7.8, 9.12, 9.85, 10.58], rows: [3, 3], size: 126 },
  { in: 11.8, out: 14.95, words: [11.85, 12.85, 13.68, 14.12], rows: [2, 2], size: 132 },
  { in: 15.22, out: 19.12, words: [15.32, 16.58, 17.92], rows: [2, 1], size: 132 },
  { in: 19.38, out: 23.5, words: [19.45, 19.8, 20.68, 21.2, 22.18], rows: [3, 2], size: 130 },
];
export const cl = (x: number) => Math.min(1, Math.max(0, x));
export const ss = (a: number, b: number, x: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
