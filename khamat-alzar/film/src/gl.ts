/* رسم المشاهد الواقعية: صور حقيقية الشكل على مجسمات تنثني مع الريح */
import { staticFile } from "remotion";
import PL from "./plant.json";
import { bendAt, clamp, CRACK, fallAt, IMPACT, lagAt, lerp, smooth, travelAt, windAt } from "./sim";

export type V3 = [number, number, number];
export type Look = { sky: V3; gain: V3; tint: V3; fog: V3 };
const LOOKS = {
  night: { sky: [1, 0, 0], gain: [0.62, 0.68, 0.74], tint: [0.4, 0.52, 0.66], fog: [0.13, 0.25, 0.42] },
  dawn: { sky: [0, 1, 0], gain: [0.95, 0.94, 0.92], tint: [1.06, 0.95, 0.76], fog: [0.86, 0.68, 0.48] },
  storm: { sky: [0, 0, 1], gain: [0.95, 1.0, 1.04], tint: [0.56, 0.62, 0.62], fog: [0.36, 0.4, 0.43] },
  cedar: { sky: [0, 0, 1], gain: [1.55, 1.64, 1.72], tint: [0.92, 0.95, 0.94], fog: [0.62, 0.68, 0.72] },
  still: { sky: [1, 0, 0], gain: [1.0, 1.02, 1.04], tint: [0.62, 0.72, 0.84], fog: [0.38, 0.55, 0.74] },
  final: { sky: [0, 1, 0], gain: [1.04, 1.02, 0.98], tint: [1.14, 1.03, 0.82], fog: [0.92, 0.74, 0.52] },
} satisfies Record<string, Look>;
const KEYS: [number, keyof typeof LOOKS][] = [
  [0, "night"], [29.3, "night"], [31.6, "dawn"], [33.4, "dawn"], [35.2, "storm"], [38.2, "storm"],
  [40.0, "cedar"], [44.4, "cedar"], [46.8, "still"], [51.8, "still"], [55.8, "final"], [70, "final"],
];
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const LOOK = (n: keyof typeof LOOKS) => LOOKS[n] as Look;
export const lookAt = (t: number): Look => {
  for (let i = 1; i < KEYS.length; i++)
    if (t <= KEYS[i][0]) {
      const k = smooth((t - KEYS[i - 1][0]) / (KEYS[i][0] - KEYS[i - 1][0]));
      const a = LOOKS[KEYS[i - 1][1]] as Look, b = LOOKS[KEYS[i][1]] as Look;
      return { sky: mix3(a.sky, b.sky, k), gain: mix3(a.gain, b.gain, k), tint: mix3(a.tint, b.tint, k), fog: mix3(a.fog, b.fog, k) };
    }
  return LOOKS.final as Look;
};

/* قياسات العالم */
export const CEDAR_X = 1060, TALL = 1700, BREAK = 235, PIV = 46;
const CED = { w: 1504, h: 2552, pad: 12 };
const FW = 3000, FH = (1420 / 2726) * FW, FTOP = -(90 / 2726) * FW - 390, FX0 = -590;
export const HORIZON = -390;
const JAG = `float saw(float x){ float f=fract(x); return f<.7?f/.7:(1.-f)/.3; }
float jag(float x){ return 16.*sin(x*.034+.6)+30.*(saw(x*.021+.2)-.5)+17.*(saw(x*.053+.6)-.5)+5.*(saw(x*.12)-.5); }`;

const VS = `#version 300 es
in vec2 p; in vec2 uv; in vec3 aux; uniform vec2 res; out vec2 v; out vec3 a;
void main(){ v=uv; a=aux; gl_Position=vec4(p.x/res.x*2.-1., 1.-p.y/res.y*2., 0., 1.); }`;
const FS = `#version 300 es
precision highp float;
in vec2 v; in vec3 a; out vec4 o;
uniform sampler2D tex; uniform int mode; uniform vec3 tint, fog; uniform float fogA, t, wind, trav, bias, cut, alpha;
${JAG}
vec3 grade(vec3 c){ float l=dot(c,vec3(.3,.59,.11)); float m=dot(tint,vec3(.333)); return mix(vec3(l),c,mix(.72,1.,clamp(m,0.,1.)))*tint; }
void main(){
  vec4 c;
  if(mode==0){ c=texture(tex,v,bias); c.rgb*=a.x; c.rgb=grade(c.rgb); c.rgb=mix(c.rgb,fog*c.a,fogA); c*=alpha; }
  else if(mode==1){ // الأرزة: a = موضع محلي (x يمين، y لأعلى)
    float leaf=smoothstep(70.,150.,abs(a.x))*smoothstep(380.,520.,a.y);
    vec2 w=vec2(sin(t*6.1+a.y*.021+a.x*.013),cos(t*7.3+a.x*.027))*wind*leaf*2.4;
    c=texture(tex,v+w/vec2(1132.,1700.),bias);
    if(cut!=0.){
      float d=(a.y-${BREAK}.-jag(a.x))*cut;
      if(d<0.) discard;
      float op=smoothstep(48.55,49.5,t);
      float n=.5+.5*sin(a.x*.47+1.7*sin(a.x*.13)), m=.5+.5*sin(a.x*1.31+a.y*.05);
      float fresh=(1.-smoothstep(.55,1.,d/(7.+op*(20.+26.*n+8.*m))))*step(abs(a.x),92.);
      float gr=.80+.16*sin(a.x*.83+sin(a.y*.09)*2.)+.10*sin(a.x*2.1+a.y*.06);
      vec3 wood=mix(vec3(.36,.24,.15),vec3(.76,.58,.38),smoothstep(.0,.35,n*m+.25*op))*gr;
      c.rgb=mix(c.rgb,wood*c.a,fresh*.92);
      c.rgb*=mix(.12,1.,smoothstep(1.,7.,d));
    }
    c.rgb=grade(c.rgb*1.12); c.rgb=mix(c.rgb,fog*c.a,fogA);
  } else if(mode==2||mode==3){ // الحقل: a.xy = موضع العالم
    float d=clamp((a.y+390.)/1000.,0.,1.);
    float ph=a.x*.0052+a.y*.006*(1.-d)-trav*3.2;
    float s=sin(ph)+.5*sin(ph*2.3+a.y*.01);
    vec2 off=vec2((s*5.+2.5*sin(t*8.+a.x*.05+a.y*.03))*min(abs(wind),1.6)*(.25+d*2.4),0.);
    float far=smoothstep(170.,-20.,a.y+260.)+smoothstep(420.,900.,a.y)*.8;
    c=texture(tex,v+off/vec2(3000.,1563.),bias*far);
    if(mode==3) c*=smoothstep(-70.,25.,a.y);
    float gust=1.+.2*min(abs(wind),1.5)*s*(1.-.4*d);
    c.rgb=grade(c.rgb*gust); 
    c.rgb=mix(c.rgb,fog*c.a,clamp(fogA*exp(-(a.y+390.)/150.),0.,1.));
  } else { float r=length(a.xy); c=vec4(0.,0.,0.,alpha*(1.-smoothstep(.1,1.,r))); }
  o=c;
}`;
const FSKY = `#version 300 es
precision highp float; in vec2 v; in vec3 a; out vec4 o;
uniform sampler2D s0,s1,s2; uniform vec3 w, gain; uniform float bias;
void main(){ vec3 c=vec3(0.);
 if(w.x>.001) c+=w.x*texture(s0,v,bias).rgb; if(w.y>.001) c+=w.y*texture(s1,v,bias).rgb; if(w.z>.001) c+=w.z*texture(s2,vec2(v.x*1.,v.y),bias).rgb;
 o=vec4(c*gain,1.); }`;

type Tex = Record<"plant" | "cedar" | "field" | "blades" | "night" | "dawn" | "storm", HTMLImageElement>;
let texP: Promise<Tex> | null = null;
export const loadPlates = () =>
  (texP ??= Promise.all((["plant", "cedar", "field", "blades", "night", "dawn", "storm"] as const).map(async (n) => {
    const im = new Image(); im.src = staticFile(`real/${n}.webp`); await im.decode(); return [n, im] as const;
  })).then((a) => Object.fromEntries(a) as Tex));

/* نباتات خلفية: x، عمق، انعكاس */
const CLONES = [
  [-820, -215, 1], [-640, -120, -1], [-470, -235, 1], [-330, -160, -1], [300, -205, -1], [410, -130, 1], [560, -240, 1], [700, -170, -1],
  [820, -225, 1], [1330, -215, -1], [1480, -140, 1], [1640, -235, -1], [1800, -165, 1], [1990, -210, 1], [2160, -130, -1],
].sort((a, b) => a[1] - b[1]);

export const makeScene = (cv: HTMLCanvasElement, T: Tex) => {
  const gl = cv.getContext("webgl2", { antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true, alpha: false })!;
  if (!gl) throw new Error("WebGL2 غير متاح");
  const prog = (f: string) => {
    const p = gl.createProgram()!;
    for (const [k, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]] as const) {
      const h = gl.createShader(k)!; gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h) ?? "shader");
      gl.attachShader(p, h);
    }
    ["p", "uv", "aux"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    const L: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in L ? L[n] : (L[n] = gl.getUniformLocation(p, n))) };
  };
  const main = prog(FS), sky = prog(FSKY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const tx = Object.fromEntries(Object.entries(T).map(([n, im]) => {
    const h = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const tile = n === "plant" || n === "cedar" ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tile); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return [n, h];
  })) as Record<keyof Tex, WebGLTexture>;
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  [2, 2, 3].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, [0, 8, 16][i]); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let B: number[] = [];
  const flush = () => { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(B), gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, B.length / 7); B = []; };
  const quad = (a: number[], b: number[], c: number[], d: number[]) => { B.push(...a, ...b, ...c, ...c, ...b, ...d); }; // a b / c d

  /** شريط ملتوٍ: نقاط وزوايا وعرض */
  const strip = (P: { x: number; y: number; a: number }[], half: number, u0: number, u1: number, v1: number, sh: (k: number) => number, X: (x: number) => number, Y: (y: number) => number) => {
    const n = P.length - 1;
    let pl: number[] | null = null, pr: number[] = [];
    P.forEach((q, i) => {
      const nx = Math.cos(q.a) * half, ny = Math.sin(q.a) * half, k = i / n, s = sh(k), vv = (k * (v1 - 1) + 0.5) / PL.ah;
      const l = [X(q.x - nx), Y(q.y - ny), u0 / PL.aw, vv, s, 0, 0], r = [X(q.x + nx), Y(q.y + ny), u1 / PL.aw, vv, s, 0, 0];
      if (pl) quad(pl, pr, l, r);
      pl = l; pr = r;
    });
  };
  const plant = (t: number, S: number, X: (x: number) => number, Y: (y: number) => number, seed: number, dim: number) => {
    const b = bendAt(t), l = lagAt(t), w = Math.abs(windAt(t)), st = S / PL.H;
    const Bn = 1.75 * Math.tanh(b * 0.62), n = 48, H = S;
    const P: { x: number; y: number; a: number }[] = [];
    let x = 0, y = 12;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = Bn * Math.pow(u, 0.8) + 0.02 * Math.sin(t * 1.1 + seed + u * 2);
      P.push({ x, y, a }); x += (Math.sin(a) * H) / n; y -= (Math.cos(a) * H) / n;
    }
    const W = Math.tanh(l * 0.85);
    PL.leaves.forEach((L, i) => {
      const f = (L.y / PL.H) * n, i0 = Math.min(n - 1, Math.floor(f)), k = f - i0, A = P[i0], Bq = P[i0 + 1];
      const sa = lerp(A.a, Bq.a, k), ox = L.dx * st;
      let px = lerp(A.x, Bq.x, k) + Math.cos(sa) * ox, py = lerp(A.y, Bq.y, k) + Math.sin(sa) * ox;
      const m = L.ang.length - 1, seg = (L.len * st) / m, Q: { x: number; y: number; a: number }[] = [];
      const flut = Math.sin(t * (7.5 + i * 0.63) + i * 1.9 + seed) * 0.17 * Math.min(1.7, w) + Math.sin(t * 1.35 + i * 1.3 + seed) * 0.03;
      const to = Math.sign(W || 1) * 1.62;                       // اتجاه الريح
      for (let j = 0; j <= m; j++) {
        const u = j / m, g = 0.74 * Math.abs(W) * smooth(u * 0.9 + 0.12);
        const a = lerp(L.ang[j] + sa * (1 - 0.35 * u), to, g) + flut * u * (1 + 0.8 * Math.sin(u * 5 - t * 9)) ;
        Q.push({ x: px, y: py, a }); px += Math.sin(a) * seg; py -= Math.cos(a) * seg;
      }
      const u0 = PL.x0 + i * PL.stripW;
      strip(Q, (PL.stripW / 2) * st, u0 + 0.5, u0 + PL.stripW - 0.5, PL.stripL, (k2) => dim * (0.72 + 0.34 * smooth(k2 * 2.2)) * (0.95 + 0.08 * Math.sin(k2 * 4 + flut * 6)), X, Y);
    });
    strip(P, (PL.stemW / 2) * st, 0.5, PL.stemW - 0.5, PL.ah, (k2) => dim * (0.62 + 0.42 * smooth(k2 * 2.5)), X, Y);
  };

  /** hero: للكفر فقط — نبتة بمكان وحجم مختلف وبلا نباتات خلفية */
  return (t: number, cam: { x: number; y: number; z: number }, hero?: { x: number; y: number; S: number; look: Look }) => {
    const Z = cam.z, gy = 960 - cam.y * Z, X = (x: number) => 540 + (x - cam.x) * Z, Y = (y: number) => gy + y * Z;
    const L = hero?.look ?? lookAt(t), w = windAt(t) * (hero ? 0.25 : 1), T_ = travelAt(t), hz = Y(HORIZON);
    gl.viewport(0, 0, 1080, 1920);
    // السماء
    gl.useProgram(sky.p); gl.uniform2f(sky.u("res"), 1080, 1920);
    (["night", "dawn", "storm"] as const).forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[n]); gl.uniform1i(sky.u("s" + i), i); });
    gl.uniform3fv(sky.u("w"), L.sky); gl.uniform3fv(sky.u("gain"), L.gain); gl.uniform1f(sky.u("bias"), 0.3);
    const SH = 2900, SW = (SH * 1532) / 2716, bot = hz < 1420 ? hz + 25 : 1445 + (hz - 1420) * 0.42;
    const sx = 278 + 262 * Math.tanh((cam.x * 0.04 - T_ * 9 - (t - 30) * 1.5) / 262), su = (x: number) => (x + sx) / SW, sv = (y: number) => (y - bot + SH) / SH;
    quad([0, 0, su(0), sv(0), 0, 0, 0], [1080, 0, su(1080), sv(0), 0, 0, 0], [0, 1920, su(0), sv(1920), 0, 0, 0], [1080, 1920, su(1080), sv(1920), 0, 0, 0]); flush();

    gl.useProgram(main.p); const u = main.u;
    gl.uniform2f(u("res"), 1080, 1920); gl.uniform1i(u("tex"), 0); gl.uniform3fv(u("tint"), L.tint); gl.uniform3fv(u("fog"), L.fog);
    gl.uniform1f(u("t"), t); gl.uniform1f(u("wind"), w); gl.uniform1f(u("trav"), T_); gl.uniform1f(u("cut"), 0); gl.uniform1f(u("alpha"), 1);
    const use = (n: keyof Tex, mode: number, fogA: number, bias: number) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx[n]); gl.uniform1i(u("mode"), mode); gl.uniform1f(u("fogA"), fogA); gl.uniform1f(u("bias"), bias); };
    const near = clamp((Z - 0.7) / 0.35);
    const ground = (n: "field" | "blades", mode: number) => {
      if (Y(FTOP) > 1920) return;
      use(n, mode, 0.8, lerp(0.4, 2.3, near));
      const wx = (sx_: number) => cam.x + (sx_ - 540) / Z, x0 = wx(0), x1 = wx(1080), y0 = FTOP, y1 = Math.max(FTOP + FH, (1920 - gy) / Z);
      const V = (x: number, y: number) => [X(x), Y(y), (x - FX0) / FW, Math.min(0.9995, (y - FTOP) / FH), x, y, 0];
      quad(V(x0, y0), V(x1, y0), V(x0, Math.min(y1, FTOP + FH)), V(x1, Math.min(y1, FTOP + FH)));
      flush();
    };
    ground("field", 2);

    const shadow = (x: number, y: number, rx: number, ry: number, a: number) => {
      gl.uniform1i(u("mode"), 4); gl.uniform1f(u("alpha"), a);
      quad([X(x - rx), Y(y - ry), 0, 0, -1, -1, 0], [X(x + rx), Y(y - ry), 0, 0, 1, -1, 0], [X(x - rx), Y(y + ry), 0, 0, -1, 1, 0], [X(x + rx), Y(y + ry), 0, 0, 1, 1, 0]);
      flush(); gl.uniform1f(u("alpha"), 1);
    };

    // نباتات الخلفية
    if (gy < 2300 && !hero)
      for (const [cx, d, s] of CLONES) {
        const k = (d + 390) / 390;
        if (X(cx) < -500 || X(cx) > 1580) continue;
        use("plant", 0, 0.42 * (1 - k), lerp(0.3, 1.9, near) * (1.5 - k));
        plant(Math.max(0, t - 0.1 + cx * 0.00012), 700 * k, (x) => X(cx + x * (1 + 0)), (y) => Y(d + y), cx + s, 0.8);
        flush();
      }

    // الأرزة
    const fall = fallAt(t);
    if (gy < 3300 && X(CEDAR_X) > -1500 && X(CEDAR_X) < 2400) {
      shadow(CEDAR_X, 0, 330, 46, 0.62);
      use("cedar", 1, lerp(0.1, 0.05, near), 0);
      const sc = TALL / (CED.h - 2 * CED.pad), hw = (CED.w / 2) * sc;
      const p = clamp((t - CRACK - 1.28) / (IMPACT - CRACK - 1.28)), whip = p < 1 ? 60 * p * p : 60 * Math.cos((t - IMPACT) * 11) * Math.exp(-(t - IMPACT) * 3.2);
      const piece = (up: boolean) => {
        const nx = 14, ny = 26, ca = Math.cos(fall), sa = Math.sin(fall), hit = smooth((t - IMPACT + 0.35) / 0.4);
        gl.uniform1f(u("cut"), fall > 0 ? (up ? 1 : -1) : 0);
        const V = (i: number, j: number) => {
          const x = -hw + (2 * hw * i) / nx, h = -CED.pad * sc + ((TALL + 2 * CED.pad * sc) * j) / ny;
          let wx = x, wy = -h;
          if (up && fall > 0) {
            const dx = x - PIV - whip * Math.pow(Math.max(0, h - BREAK) / TALL, 2) * Math.sign(1), dy = -(h - BREAK);
            wx = PIV + dx * ca - dy * sa; wy = -BREAK + dx * sa + dy * ca;
            if (wy > -30) wy = -30 + (wy + 30) * lerp(1, 0.3, hit);   // الأغصان تنضغط على الأرض
          }
          return [X(CEDAR_X + wx), Y(wy + 14), i / nx, 1 - j / ny, x, h, 0];
        };
        const g = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_2, i) => V(i, j)));
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) quad(g[j + 1][i], g[j + 1][i + 1], g[j][i], g[j][i + 1]);
        flush();
      };
      if (fall > 0) {
        if (t > IMPACT - 0.6) { shadow(CEDAR_X + 900, 10, 1000, 120, 0.6 * smooth((t - IMPACT + 0.6) / 0.6)); use("cedar", 1, 0.08, 0); }
        piece(false); piece(true); gl.uniform1f(u("cut"), 0);
      } else piece(true);
    }

    // النبتة
    if (gy < 2700 && X(0) > -900 && X(0) < 1980) {
      const hx = hero?.x ?? 0, hy = hero?.y ?? 0;
      shadow(hx, hy + 8, 150, 26, 0.5);
      use("plant", 0, 0, 0);
      plant(t, hero?.S ?? 790, (x) => X(hx + x), (y) => Y(hy + y), 0, 1.06); flush();
    }
    ground("blades", 3);
  };
};
