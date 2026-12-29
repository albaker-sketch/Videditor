import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import Q from "./quran.json";
import { ss } from "./time";

const SEAM = 0.5185, OPEN = 3.35;
const o = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GOLD = "#E9D5A0", CREAM = "#FBF6EA";

/** مدخل التلاوة: باب منقوش يضيء، اسم السورة والقارئ، ثم ينفتح على الليل */
export const Entrance: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > 5.7) return null;
  const open = interpolate(t, [OPEN, 5.45], [0, 1], { ...o, easing: Easing.bezier(0.5, 0, 0.25, 1) });
  const push = interpolate(t, [0, OPEN, 5.6], [1.0, 1.05, 1.75], { ...o, easing: Easing.inOut(Easing.quad) });
  const lit = interpolate(t, [0, 1.1], [0.62, 1], o), seam = ss(2.2, 3.5, t) * (1 - ss(4.2, 5, t));
  const txt = 1 - ss(3.0, 3.55, t);
  const leaf = (left: boolean): React.CSSProperties => ({
    position: "absolute", top: 0, bottom: 0, left: left ? 0 : `${SEAM * 100}%`, width: `${(left ? SEAM : 1 - SEAM) * 100}%`,
    transformOrigin: left ? "0% 50%" : "100% 50%", transform: `rotateY(${(left ? 1 : -1) * 84 * open}deg)`, transformStyle: "preserve-3d", backfaceVisibility: "visible",
  });
  const face = (left: boolean): React.CSSProperties => ({ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("bg/door.webp")})`, backgroundSize: "1080px 1920px", backgroundPosition: `${left ? 0 : -SEAM * 1080}px 0`, filter: `brightness(${1.12 * lit * (1 - 0.62 * open)}) contrast(1.04)` });
  return (
    <AbsoluteFill style={{ opacity: 1 - ss(5.25, 5.6, t) }}>
      {/* نور يدخل من بين الدفتين */}
      <AbsoluteFill style={{ background: `radial-gradient(${300 + 900 * open}px 1300px at 51.8% 52%, rgba(255,226,165,${0.85 * (1 - ss(3.9, 5.3, t))}), rgba(255,196,110,0) 72%)` }} />
      <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "51.8% 48%", scale: String(push), transformOrigin: "51.8% 48%" }}>
        {[true, false].map((l) => (
          <div key={String(l)} style={leaf(l)}>
            <div style={face(l)} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${l ? "270deg" : "90deg"}, rgba(255,205,120,${0.55 * seam}) 0%, rgba(255,180,90,${0.2 * seam}) 9%, rgba(0,0,0,0) 30%)` }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 46, [l ? "right" : "left"]: 0, transformOrigin: l ? "100% 50%" : "0% 50%", transform: `rotateY(${l ? 90 : -90}deg)`, background: `linear-gradient(90deg,#120a06,#3a2415,#120a06)` }} />
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(760px 900px at 50% 46%, rgba(255,190,100,${0.13 * lit * txt}), rgba(0,0,0,0) 70%)` }} />
      <div style={{ position: "absolute", left: "51.85%", top: 0, bottom: 0, width: 5, marginLeft: -2, opacity: seam * (1 - ss(OPEN, OPEN + 0.25, t)), background: "linear-gradient(180deg, rgba(255,220,150,0), #FFF0C8 25%, #FFF6DD 55%, rgba(255,220,150,0))", boxShadow: "0 0 46px 16px rgba(255,196,100,.55)" }} />
      <AbsoluteFill style={{ opacity: txt, background: "radial-gradient(640px 560px at 50% 45%, rgba(8,5,3,.80), rgba(8,5,3,.55) 55%, rgba(8,5,3,0) 100%)" }} />
      <div dir="rtl" lang="ar" style={{ position: "absolute", top: 560, left: 0, width: 1080, textAlign: "center", opacity: txt, filter: `blur(${(1 - txt) * 10}px)`, scale: String(1 + 0.05 * (1 - txt)) }}>
        <div style={{ fontFamily: "QSura", fontSize: 214, lineHeight: 1.3, color: GOLD, textShadow: "0 0 44px rgba(255,190,90,.40), 0 6px 22px rgba(0,0,0,.8)", filter: `brightness(${0.82 + 0.3 * ss(0, 0.9, t) - 0.12 * ss(0.9, 2, t)})` }}>{Q.hdr}</div>
        <div style={{ width: 300 * ss(0.3, 1.1, t), height: 3, margin: "26px auto 30px", background: "linear-gradient(90deg,rgba(233,213,160,0),#E9D5A0,rgba(233,213,160,0))" }} />
        <div style={{ fontFamily: "Zain", fontWeight: 400, fontSize: 50, color: GOLD, opacity: ss(0.55, 1.1, t), translate: `0 ${18 * (1 - ss(0.55, 1.1, t))}px` }}>بصوت القارئ</div>
        <div style={{ fontFamily: "Zain", fontWeight: 800, fontSize: 92, lineHeight: 1.3, color: CREAM, opacity: ss(0.75, 1.35, t), translate: `0 ${22 * (1 - ss(0.75, 1.35, t))}px`, textShadow: "0 4px 20px rgba(0,0,0,.8)" }}>خالد أسامة الفحل</div>
      </div>
    </AbsoluteFill>
  );
};
