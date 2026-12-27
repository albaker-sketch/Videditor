import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timing from "./timing.json";

const HI = "#E3D6AE", CREAM = "#F8F4EA";
const ease = { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.2, 0.8, 0.2, 1) } as const;
type Tok = { w: string; s: number };
const L = (i: number, a = 0, b = 99): Tok[] => timing.lines[i].words.slice(a, b);

/** كلمة تصفى من ضباب لحظة نطقها — الكلمة كاملة، الحروف لا تنفك */
const Word: React.FC<{ tok: Tok; color?: string; font?: string; size?: number }> = ({ tok, color, font, size }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <span
      style={{
        display: "inline-block",
        margin: "0 0.13em",
        color,
        fontFamily: font,
        fontSize: size,
        opacity: interpolate(t, [tok.s - 0.1, tok.s + 0.32], [0, 1], ease),
        translate: `0px ${interpolate(t, [tok.s - 0.1, tok.s + 0.5], [20, 0], ease)}px`,
        filter: `blur(${interpolate(t, [tok.s - 0.1, tok.s + 0.4], [12, 0], ease)}px)`,
      }}
    >
      {tok.w}
    </span>
  );
};

type Line = { toks: Tok[]; size?: number; gold?: number[] };
const Block: React.FC<{ lines: Line[]; from: number; out: number; top?: number; ours?: boolean }> = ({ lines, from, out, top = 236, ours }) => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < from - 0.2 || t > out + 0.05) return null;
  return (
    <div
      dir="rtl"
      lang="ar"
      style={{
        position: "absolute", top, left: 70, right: 70, textAlign: "center",
        fontFamily: "Zain", fontWeight: ours ? 400 : 800, color: ours ? HI : CREAM, lineHeight: 1.5,
        textShadow: "0 3px 22px rgba(5,8,18,.75), 0 1px 3px rgba(5,8,18,.6)",
        opacity: interpolate(t, [out - 0.4, out], [1, 0], ease),
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ fontSize: l.size ?? 82, whiteSpace: "nowrap" }}>
          {l.toks.map((k, j) => <Word key={j} tok={k} color={l.gold?.includes(j) ? HI : undefined} />)}
        </div>
      ))}
    </div>
  );
};

const q = (a: Tok[], open: boolean, close: boolean): Tok[] =>
  a.map((k, i) => ({ s: k.s, w: (open && i === 0 ? "«" : "") + k.w + (close && i === a.length - 1 ? "»" : "") }));

const Isnad: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < 10.5 || t > 18.8) return null;
  const sal = { w: "ﷺ", s: timing.lines[4].words[2].s };
  return (
    <AbsoluteFill dir="rtl" lang="ar" style={{ height: 1800, justifyContent: "center", alignItems: "center", fontFamily: "Zain", fontWeight: 800, color: CREAM, lineHeight: 1.42, opacity: interpolate(t, [18.0, 18.5], [1, 0], ease) }}>
      <div style={{ fontSize: 74 }}>{L(3, 0, 3).map((k, i) => <Word key={i} tok={k} />)}</div>
      <div style={{ fontSize: 48, fontWeight: 400, color: HI }}>{L(3, 3).map((k, i) => <Word key={i} tok={k} />)}</div>
      <div style={{ fontSize: 92, marginTop: 18 }}>
        {L(4, 0, 2).map((k, i) => <Word key={i} tok={k} color={i ? HI : undefined} />)}
        <Word tok={sal} font="Amiri" size={92} color={HI} />
      </div>
      <div style={{ fontSize: 58, fontWeight: 700 }}>{L(5).map((k, i) => <Word key={i} tok={{ ...k, w: k.w + (i ? ":" : "") }} />)}</div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t < 58.8) return null;
  const up = (s: number) => ({
    opacity: interpolate(t, [s, s + 0.7], [0, 1], ease) * interpolate(t, [63.3, 63.85], [1, 0], ease),
    translate: `0px ${interpolate(t, [s, s + 0.9], [24, 0], ease)}px`,
  });
  return (
    <div dir="rtl" lang="ar" style={{ position: "absolute", top: 245, left: 0, right: 0, textAlign: "center", fontFamily: "Zain", color: CREAM, textShadow: "0 3px 20px rgba(5,8,18,.6)" }}>
      <div style={{ fontSize: 42, fontWeight: 400, color: HI, lineHeight: 1.3, ...up(59.1) }}>أخرجه</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 40, marginTop: 4 }}>
        {[["البخاري", "7466", 59.3], ["ومسلم", "2809", 59.5]].map(([n, k, s]) => (
          <div key={k} style={{ whiteSpace: "nowrap", ...up(s as number) }}>
            <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>{n}</div>
            <div style={{ fontSize: 34, fontWeight: 700, color: HI, lineHeight: 1.15 }}>{k}</div>
          </div>
        ))}
      </div>
      <Img src={staticFile("logo_gold.png")} style={{ width: 225, marginTop: 46, filter: "brightness(1.28)", ...up(60.1) }} />
      <div dir="ltr" style={{ fontSize: 38, fontWeight: 700, marginTop: 12, ...up(60.5) }}>@aj_albaker</div>
    </div>
  );
};

export const Texts: React.FC = () => (
  <AbsoluteFill>
    <Block ours from={0.8} out={3.95} lines={[{ toks: L(0, 0, 2), size: 100, gold: [] }, { toks: L(0, 2), size: 78 }]} />
    <Block ours from={4.01} out={7.35} lines={[{ toks: L(1, 0, 1), size: 100 }, { toks: L(1, 1), size: 78 }]} />
    <Block ours from={7.51} out={10.3} lines={[{ toks: L(2), size: 118 }]} top={262} />
    <Isnad />
    <Block from={19.45} out={23.75} lines={[{ toks: q(L(6, 0, 2), true, false), gold: [1], size: 96 }, { toks: L(6, 2), size: 80 }]} />
    <Block from={23.8} out={29.1} lines={[{ toks: L(7, 0, 4), size: 80 }, { toks: L(7, 4), gold: [2], size: 84 }]} />
    <Block from={29.19} out={33.4} lines={[{ toks: L(8, 0, 2), size: 82 }, { toks: L(8, 2), gold: [0], size: 118 }]} />
    <Block from={33.97} out={39.1} lines={[{ toks: L(9), size: 84 }, { toks: L(10), gold: [1], size: 98 }]} />
    <Block from={39.73} out={46.4} top={200} lines={[{ toks: L(11), size: 78 }, { toks: L(12), size: 84 }]} />
    <Block from={46.84} out={52.1} lines={[{ toks: [...L(13), ...L(14)], size: 92, gold: [1] }, { toks: q(L(15), false, true), size: 84 }]} />
    <End />
    <Block ours from={53.63} out={58.8} lines={[{ toks: L(16), size: 82 }, { toks: L(17), size: 104 }]} />
  </AbsoluteFill>
);
