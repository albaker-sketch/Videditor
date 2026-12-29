import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import Q from "./quran.json";
import { END, LINES, ss, T0, TOTAL } from "./time";

type W = { c: string; end?: boolean };
/** الآية بخط مصحف المدينة — كل كلمة رسمة كاملة، تضيء وقت تلاوتها */
export const Ayat: React.FC = () => {
  const r = useCurrentFrame() / useVideoConfig().fps - T0;
  return (
    <>
      {LINES.map((L, i) => {
        const a = ss(L.in - 0.12, L.in + 0.28, r) * (1 - ss(L.out - 0.05, L.out + 0.3, r));
        if (a <= 0) return null;
        const ws: W[] = i === 0 ? Q.basmala : Q.ayat[i - 1];
        let k = 0;
        return (
          <div key={i} dir="rtl" lang="ar" style={{ position: "absolute", left: 0, width: 1080, top: 250, height: 470, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", opacity: a, translate: `0 ${14 * (1 - ss(L.in - 0.12, L.in + 0.4, r))}px`, fontFamily: i === 0 ? "QBasmala" : "QAyah", fontSize: L.size, lineHeight: 1.62 }}>
            {L.rows.map((n, j) => {
              const last = j === L.rows.length - 1, row = ws.slice(k, k + n + (last && i ? 1 : 0)), s0 = k; k += n;
              return (
                <div key={j} style={{ whiteSpace: "nowrap", display: "flex", gap: "0.13em" }}>
                  {row.map((w, m) => {
                    const at = w.end ? L.words[L.words.length - 1] + 0.55 : L.words[s0 + m], on = ss(at - 0.12, at + 0.28, r), hot = w.end ? 0 : on * (1 - ss(at + 0.55, at + 1.5, r));
                    const col = w.end ? "233,205,140" : `${251 - 6 * hot},${246 - 26 * hot},${234 - 80 * hot}`;
                    return <span key={m} style={{ color: `rgba(${col},${0.4 + 0.6 * on})`, textShadow: `0 4px 18px rgba(0,0,0,.75), 0 0 ${10 + 26 * hot}px rgba(255,196,100,${0.55 * hot})` }}>{w.c}</span>;
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

/** البطاقة الختامية */
export const EndCard: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps - END;
  if (t < 0) return null;
  const up = (a: number): React.CSSProperties => ({ opacity: ss(a, a + 0.7, t), translate: `0 ${22 * (1 - ss(a, a + 0.8, t))}px` });
  return (
    <AbsoluteFill>
      <div dir="rtl" lang="ar" style={{ position: "absolute", top: 480, left: 0, width: 1080, textAlign: "center", fontFamily: "Zain", color: "#FBF6EA", textShadow: "0 4px 18px rgba(0,0,0,.6)" }}>
        <div style={{ fontSize: 62, fontWeight: 700, color: "#E9D5A0", ...up(0.35) }}>تصوير ومونتاج</div>
        <div style={{ width: 260 * ss(0.6, 1.4, t), height: 3, margin: "22px auto 46px", background: "linear-gradient(90deg,rgba(233,213,160,0),#E9D5A0,rgba(233,213,160,0))" }} />
        <Img src={staticFile("logo_gold.png")} style={{ width: 400, filter: "drop-shadow(0 4px 16px rgba(0,0,0,.5)) brightness(1.12)", ...up(0.8) }} />
        <div dir="ltr" style={{ fontFamily: "ZainLatin", fontSize: 58, fontWeight: 700, marginTop: 40, ...up(1.25) }}>@aj_albaker</div>
      </div>
      <AbsoluteFill style={{ background: "#05070d", opacity: ss(TOTAL - END - 0.75, TOTAL - END - 0.05, t) }} />
    </AbsoluteFill>
  );
};
