import React, { useEffect, useRef, useState } from "react";
import { cancelRender, continueRender, delayRender, random, useCurrentFrame, useVideoConfig } from "remotion";
import { makeScene } from "./gl";
import { cl, END, SRC_FPS, SRC_N, ss, T0 } from "./time";

const full: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };

/** الخلفية الواقعية + القارئ المقصوص */
export const World: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const ref = useRef<HTMLCanvasElement>(null), draw = useRef<((t: number, i: number | null) => Promise<void>) | null>(null);
  const [ok, setOk] = useState(false);
  const [h0] = useState(() => delayRender("تحميل المشاهد", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { makeScene(ref.current!).then((d) => { draw.current = d; setOk(true); continueRender(h0); }).catch(cancelRender); }, [h0]);
  useEffect(() => {
    if (!ok) return;
    const h = delayRender("رسم الفريم", { timeoutInMilliseconds: 60000 });
    const r = t - T0, on = r > -0.8 && r < 24.1;
    draw.current!(t, on ? Math.round(cl((r * SRC_FPS) / (SRC_N - 1)) * (SRC_N - 1)) : null).then(() => continueRender(h)).catch(cancelRender);
    return () => continueRender(h);
  }, [ok, t]);
  return <canvas ref={ref} width={1080} height={1920} style={full} />;
};

/** شرر النار ورماد الذهب وغبار الضوء — خفيف وبعيد عن الوجه */
export const Bits: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, r = t - T0;
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext("2d")!; c.clearRect(0, 0, 1080, 1920); c.globalCompositeOperation = "lighter";
    const dot = (x: number, y: number, s: number, col: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.35, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - s, y - s, 2 * s, 2 * s); };
    const embers = ss(11.6, 12.6, r) * (1 - 0.72 * ss(14.8, 16, r)) * (1 - ss(19, 20, r));
    if (embers > 0) for (let i = 0; i < 80; i++) {
      const life = 3 + 3 * random("l" + i), q = ((t + 9 * random("o" + i)) % life) / life, x0 = 1080 * random("x" + i);
      const x = x0 + 90 * q * (random("d" + i) + 0.3) + 22 * Math.sin(t * (1 + random("w" + i)) + i), y = 1130 - q * (380 + 620 * random("h" + i));
      const a = embers * Math.sin(Math.PI * q) * (0.55 + 0.45 * Math.sin(t * 9 + i * 3)), s = 3 + 8 * random("s" + i) ** 3;
      dot(x, y, s * 2, "255,120,30", 0.8 * a); dot(x, y, s * 0.7, "255,215,140", a);
    }
    const ash = ss(7.6, 9, r) * (1 - ss(11.2, 11.9, r));
    if (ash > 0) for (let i = 0; i < 60; i++) { const q = (t * (0.09 + 0.08 * random("a" + i)) + random("b" + i)) % 1; dot(1080 * random("c" + i) + 40 * Math.sin(t + i), 1150 - 800 * q, 3 + 5 * random("e" + i), "190,185,180", 0.34 * ash * Math.sin(Math.PI * q)); }
    const glint = ss(6.3, 7, r) * (1 - ss(8.1, 9.3, r));
    [[150, 905], [905, 880], [760, 770], [330, 850]].forEach(([x, y], i) => { const a = glint * Math.max(0, Math.sin(t * 2.4 + i * 1.9)) ** 6; dot(x, y, 46, "255,214,130", 0.75 * a); });
    const calm = Math.max(1 - ss(2.2, 3, r), ss(END - T0 - 0.4, END - T0 + 0.8, r));
    for (let i = 0; i < 26; i++) { const q = (t * 0.05 + random("m" + i)) % 1; dot(1080 * random("n" + i) + 30 * Math.sin(t * 0.5 + i), 1500 - 900 * q, 4 + 6 * random("k" + i), "236,206,140", 0.22 * calm * Math.sin(Math.PI * q) * ss(3.6, 5, t)); }
  }, [t, r]);
  return <canvas ref={ref} width={1080} height={1920} style={full} />;
};
