import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender } from "remotion";
import { loadPlates, LOOK, makeScene } from "./gl";

/** كفر الريل: كل المهم داخل المربع الأوسط (420 إلى 1500) */
export type CoverProps = { look: "storm" | "dawn" | "cedar" | "final"; t: number };
export const Cover: React.FC<CoverProps> = ({ look, t }) => {
  const g = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("الكفر", { timeoutInMilliseconds: 90000 }));
  useEffect(() => {
    loadPlates().then((T) => {
      const z = 0.625, ground = 1455;
      makeScene(g.current!, T)(t, { x: 1060 - 268 / z, y: (960 - ground) / z, z }, { x: 1060 - 268 / z - 435 / z, y: 110, S: 1180, look: look === "storm" ? { ...LOOK("storm"), gain: [1.2, 1.27, 1.33], tint: [0.8, 0.88, 0.84] } : LOOK(look) });
      continueRender(h);
    }).catch(cancelRender);
  }, [h, look, t]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#101B33" }}>
      <canvas ref={g} width={1080} height={1920} style={{ position: "absolute", inset: 0 }} />
      <AbsoluteFill style={{ background: "radial-gradient(620px 520px at 300px 640px, rgba(6,12,26,.62), rgba(6,12,26,0)), linear-gradient(180deg, rgba(6,10,20,.55), rgba(6,10,20,0) 45%)" }} />
      <div dir="rtl" lang="ar" style={{ position: "absolute", top: 477, left: 22, width: 590, textAlign: "center", fontFamily: "Zain", fontWeight: 800, color: "#FBF7EC", lineHeight: 1.1, textShadow: "0 6px 30px rgba(4,8,18,.75), 0 2px 6px rgba(4,8,18,.6)" }}>
        <div style={{ fontSize: 206 }}>أَيُّهُما</div>
        <div style={{ fontSize: 206, color: "#F0DFA6" }}>يَبْقى؟</div>
      </div>
    </AbsoluteFill>
  );
};
