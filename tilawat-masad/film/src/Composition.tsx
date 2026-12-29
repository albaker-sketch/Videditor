import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Composition, staticFile } from "remotion";
import { Entrance } from "./Entrance";
import { Ayat, EndCard } from "./Texts";
import { FPS, TOTAL } from "./time";
import { Bits, World } from "./World";

const F = (family: string, file: string, weight = "400") => loadFont({ family, url: staticFile("fonts/" + file), weight });
F("QAyah", "QCF4_Hafs_47_W.woff2"); F("QBasmala", "QCF4_Hafs_01_W.woff2"); F("QSura", "QCF4_QBSML.woff2");
["400", "700", "800"].forEach((w) => F("Zain", `zain-arabic-${w}-normal.woff2`, w));
F("ZainLatin", "zain-latin-700-normal.woff2", "700");

const Film: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070d" }}>
    <World />
    <Bits />
    <Ayat />
    <Entrance />
    <EndCard />
    <Audio src={staticFile("mix.wav")} />
  </AbsoluteFill>
);

export const Root: React.FC = () => <Composition id="TilawatMasad" component={Film} durationInFrames={Math.round(TOTAL * FPS)} fps={FPS} width={1080} height={1920} />;
