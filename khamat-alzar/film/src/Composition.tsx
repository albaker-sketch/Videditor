import React from "react";
import { AbsoluteFill, Composition, Easing, Img, interpolate, Still, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { World } from "./World";
import { Texts } from "./Text";
import { Cover } from "./Cover";
import timing from "./timing.json";

const AR = "U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E";
for (const w of ["400", "700", "800"]) loadFont({ family: "Zain", url: staticFile(`zain-arabic-${w}-normal.woff2`), weight: w, unicodeRange: AR });
for (const w of ["400", "700"]) loadFont({ family: "Zain", url: staticFile(`zain-latin-${w}-normal.woff2`), weight: w, unicodeRange: "U+0000-00FF,U+2000-206F" });
loadFont({ family: "Amiri", url: staticFile("amiri-arabic-700-normal.woff2"), weight: "800" });

/** الكفر أول الفيديو، يذوب بالمشهد قبل أول كلمة (الصوت ما يتحرك) */
const Opening: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  if (t > 0.75) return null;
  return (
    <Img
      src={staticFile("cover.jpg")}
      style={{
        position: "absolute", inset: 0, width: "100%", height: "100%",
        opacity: interpolate(t, [0.36, 0.72], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) }),
        scale: interpolate(t, [0, 0.72], [1, 1.035], { extrapolateRight: "clamp" }),
      }}
    />
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#101B33" }}>
    <World />
    <Texts />
    <Opening />
    <Audio name="المكساج" src={staticFile("mix.wav")} />
  </AbsoluteFill>
);

export const MyComposition = () => (
  <>
  <Still id="Cover" component={Cover} width={1080} height={1920} defaultProps={{ look: "storm" as const, t: 36.6 }} />
  <Composition id="KhamatAlZar" component={Film} durationInFrames={Math.round(timing.duration * 60)} fps={60} width={1080} height={1920} />
  </>
);
