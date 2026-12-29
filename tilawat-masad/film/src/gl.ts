import { staticFile } from "remotion";
import { ss, T0, END } from "./time";

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.);} `;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D A,B,P; uniform float mx,t,dust,pa,pl; uniform vec4 za,zb; uniform vec4 ga,gb; uniform vec3 rim; uniform vec2 fire,low; uniform float py;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=p*2.03+7.1; a*=.5;} return s;}
vec3 plate(sampler2D T, vec4 z, vec4 g, float f){
  vec2 u=(v-.5)/z.x+.5+z.yz;
  if(f>0.){ float b=smoothstep(.32,.45,u.y)*smoothstep(.645,.60,u.y);
    vec2 q=u*vec2(9.,16.); vec2 d=vec2(fbm(q+vec2(0.,t*.55))-.5, fbm(q*1.1+vec2(5.,t*.7))-.5);
    vec2 q2=u*vec2(40.,60.); vec2 e=vec2(n(q2+vec2(0.,t*5.))-.5, n(q2+vec2(3.,t*6.))-.5)*smoothstep(.57,.62,u.y);
    u+= b*f*(d*.022+e*.006); }
  vec3 c=textureLod(T,u,z.w).rgb;
  if(f>0.){ float hot=smoothstep(.45,.9,c.r); c*=1.+f*hot*.28*(fbm(vec2(t*2.2,u.x*6.))*2.-1.); }
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,g.x)*g.y; c=mix(c,c*c*(3.-2.*c),g.z); return c; }
void main(){
  float dn=smoothstep(930./1920.,1090./1920.,v.y); vec3 c=mix(plate(A,za,ga,fire.x)*(1.-low.x*dn),plate(B,zb,gb,fire.y)*(1.-low.y*dn),mx);
  // غبار الريح
  if(dust>0.){ vec2 q=vec2(v.x*2.2-t*.55,v.y*9.+.25*sin(v.x*5.+t)); float d=fbm(q+fbm(q*1.7-t*.2)); d=smoothstep(.42,.9,d)*smoothstep(.40,.72,v.y); c=mix(c,vec3(.50,.40,.30)*(.35+.4*(1.-v.y)),d*dust); }
  // تعتيم خلف الآية
  c*=1.-.45*exp(-pow((v.y-.25)/.15,2.))*(pa>0.?1.:0.);
  // القارئ (الأرضية المعتمة تلحقه هو كامل حتى وهو يختفي)
  float fl=pow(smoothstep(1530./1920.,1772./1920.,v.y),.8); c*=1.-pa*fl;
  vec2 u=vec2((v.x),(v.y*1920.-py)/840.);
  if(pa>0. && u.y>0. && u.y<1.){
    vec4 s=texture(P,u); 
    float e=0.; for(int i=0;i<10;i++){ float a=float(i)*.628; e+=texture(P,u+vec2(cos(a)/1080.,sin(a)/840.)*13.).a; } e=1.-e/10.;
    vec3 f=s.rgb; float l=dot(f,vec3(.3,.59,.11)); f=mix(vec3(l),f,.93); f=mix(f,f*f*(3.-2.*f),.35);
    f*=vec3(.97,.90,.84)*.93; 
    f*=mix(vec3(1.),.72+rim*.75,.22);
    f*=1.-.32*smoothstep(.12,.5,abs(v.x-.5)); 
    f*=pl; f+=rim*e*(.55+.2*pl)*smoothstep(.95,.3,u.y);
    f*=1.-fl; float k=s.a*pa; 
    c*=1.-.55*pa*smoothstep(.45,1.,u.y); c=mix(c,f,k);
  }
  // أرضية معتمة تحت القارئ
  
  vec2 w=v-.5; c*=1.-.55*dot(w,w)*1.3;
  c+=(h(v*vec2(1080.,1920.)+fract(t)*91.7)-.5)*.022;
  o=vec4(c,1.);
}`;
const NAMES = ["night", "fire", "coins", "wood", "rope"] as const;
type N = (typeof NAMES)[number];
const img = (u: string) => new Promise<HTMLImageElement>((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error("ما انفتحت الصورة " + u)); i.src = u; });

/** مشهد: صورة + زوم من/إلى + إزاحة + ضبابية + (تشبع، إضاءة، تباين) من/إلى + لون حافة الضوء */
type S = { n: N; at: number; z: [number, number]; pan: [number, number]; lod: number; g0: number[]; g1: number[]; rim: number[]; fire?: number; low?: number };
const S_: S[] = [
  { n: "night", at: -99, z: [1.0, 1.05], pan: [0, 0], lod: 0, g0: [0.95, 0.95, 0.1], g1: [0.95, 0.88, 0.15], rim: [0.75, 0.62, 0.42] },
  { n: "night", at: 2.75, z: [1.14, 1.2], pan: [0.015, 0.02], lod: 1, g0: [0.55, 0.62, 0.3], g1: [0.4, 0.42, 0.35], rim: [0.5, 0.48, 0.46] },
  { n: "coins", at: 6.2, z: [1.04, 1.12], pan: [0, 0.0], lod: 1.0, low: 0.6, g0: [1.2, 1.3, 0.1], g1: [0.12, 0.5, 0.25], rim: [0.75, 0.6, 0.35] },
  { n: "fire", at: 11.7, z: [1.05, 1.13], pan: [0, 0.075], lod: 0.6, g0: [0.95, 0.85, 0.1], g1: [1.05, 1.12, 0.1], rim: [1.0, 0.42, 0.12], fire: 1 },
  { n: "wood", at: 15.1, z: [1.06, 1.0], pan: [0, -0.035], lod: 0.9, low: 0.9, g0: [1.0, 1.0, 0.1], g1: [0.95, 0.9, 0.15], rim: [0.95, 0.5, 0.22] },
  { n: "rope", at: 19.25, z: [1.02, 1.1], pan: [0, -0.035], lod: 0.9, low: 0.97, g0: [0.9, 1.0, 0.1], g1: [0.8, 0.82, 0.2], rim: [0.8, 0.58, 0.34] },
  { n: "night", at: 23.45, z: [1.0, 1.06], pan: [0, 0], lod: 0, g0: [0.9, 0.85, 0.1], g1: [0.9, 0.78, 0.15], rim: [0.7, 0.6, 0.45] },
];
export const XF = 0.9;

export const makeScene = async (cv: HTMLCanvasElement) => {
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false })!;
  const sh = (k: number, s: string) => { const x = gl.createShader(k)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader"); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const up = (i: TexImageSource, mip: boolean, T = gl.createTexture()!) => {
    gl.bindTexture(gl.TEXTURE_2D, T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return T; };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const tex = {} as Record<N, WebGLTexture>;
  await Promise.all(NAMES.map(async (n) => { tex[n] = up(await img(staticFile(`bg/${n}.webp`)), true); }));
  const P = gl.createTexture()!;
  return async (T: number, frame: number | null) => {
    const r = T - T0;
    if (frame !== null) { const b = await createImageBitmap(await (await fetch(staticFile(`person/${String(frame).padStart(4, "0")}.webp`))).blob(), { premultiplyAlpha: "none" }); up(b, false, P); }
    let i = 0; while (i + 1 < S_.length && r >= S_[i + 1].at - XF / 2) i++;
    const m = i ? ss(S_[i].at - XF / 2, S_[i].at + XF / 2, r) : 1;
    const a = S_[Math.max(0, i - 1)], b = S_[i], at = (k: number) => (k <= 0 ? -3.2 : S_[k].at), end = (k: number) => (k + 1 < S_.length ? S_[k + 1].at : END - T0 + 6);
    const set = (s: S, k: number, z: string, g: string) => { const q = Math.min(1.1, Math.max(0, (r - at(k) + 0.45) / (end(k) - at(k) + 0.9))); const L = (x: number, y: number) => x + (y - x) * q;
      gl.uniform4f(U(z), L(...s.z), s.pan[0], s.pan[1], s.lod); gl.uniform4f(U(g), L(s.g0[0], s.g1[0]), L(s.g0[1], s.g1[1]), L(s.g0[2], s.g1[2]), 0); };
    set(a, Math.max(0, i - 1), "za", "ga"); set(b, i, "zb", "gb");
    gl.uniform2f(U("fire"), a.fire ?? 0, b.fire ?? 0); gl.uniform2f(U("low"), a.low ?? 0, b.low ?? 0); gl.uniform1f(U("mx"), m); gl.uniform1f(U("t"), T);
    gl.uniform3f(U("rim"), ...(a.rim.map((x, k) => x + (b.rim[k] - x) * m) as [number, number, number]));
    gl.uniform1f(U("dust"), 0.75 * ss(2.4, 3.4, r) * (1 - ss(5.9, 6.6, r)));
    gl.uniform1f(U("pa"), frame === null ? 0 : ss(-0.75, -0.1, r) * (1 - ss(23.15, 23.95, r)));
    gl.uniform1f(U("pl"), 0.12 + 0.88 * ss(-0.45, 0.35, r)); gl.uniform1f(U("py"), 972);
    [[tex[a.n], "A"], [tex[b.n], "B"], [P, "P"]].forEach(([x, n], k) => { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x as WebGLTexture); gl.uniform1i(U(n as string), k); });
    gl.activeTexture(gl.TEXTURE0 + 7); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.finish();
  };
};
