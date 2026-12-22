"use client"

// Flip Sequins: a cloth of two-sided sequins in your theme's colors. Words are spelled by sequins that lie the other
// way up; a picture can wait on the other side of the whole cloth. Stroke it with a mouse or a finger and the sequins
// under your hand turn over, like the ones on a cushion or a jacket.
//
// - Every sequin is a small disc hinged on its thread. It turns through edge-on with a spring and a bounce, and
//   whatever changes (a word, a theme, a picture) changes on the side that faces away, so nothing ever cross-fades.
// - The two colors, the finish and the letters come from the theme, read from the variables the cloth sits under:
//   --dc-band, --dc-highlight, --primary and the heading font. Small corners give square sequins, flat offset shadows
//   (like Pop's) give flat color with ink edges, a dark page gives more sparkle. Switch the theme and the cloth turns
//   over into the new one.
// - `covered` starts it plain: the visitor strokes it to find the words or the picture, onUncover says how much is
//   showing, and a keyboard or a screen reader opens it with one press.
// - All cloths on a page share one WebGL context. A cloth draws while something moves, slows to a stop when nobody
//   touches it, and draws nothing off screen. With reduced motion it is still and turns at once. Without WebGL 2 it is
//   drawn flat, and works the same. One file, no packages.
import { useEffect, useRef, useState, type CSSProperties } from "react"

import { cn } from "@/lib/utils"

export type FlipSequinsProps = {
  /** The words the sequins spell. They are real text in the page too. A line break goes where you put "\n". */
  text?: string
  /** The element the words are in the page, for search and screen readers: "h1" for a page's headline. */
  as?: "h1" | "h2" | "h3" | "p" | "span"
  /** A picture for the other side of the cloth, instead of words. From another site it needs CORS headers. */
  image?: string
  /** What the picture shows. */
  alt?: string
  /** Which part of the picture to keep when it is cropped, across and down, 0 to 1. The middle by default. */
  focus?: [number, number]
  /** Start plain, with the words or the picture under it. Set it back to false to turn the whole cloth over. */
  covered?: boolean
  /** Called while a covered cloth is stroked, with the part that is showing, 0 to 1. */
  onUncover?: (part: number) => void
  /** What the button that uncovers it is called, for keyboards and screen readers. */
  coverLabel?: string
  /** Your own colors (any CSS color, var() too) for the front and the back, instead of the theme's. */
  colors?: [string, string]
  /** The radius of a sequin in px. By default it fits the letters. */
  size?: number
  /** Seconds after the last stroke until the cloth goes back; false leaves it as it is. 4.5, and false while covered. */
  heal?: number | false
  /** Show that it can be stroked: an unseen hand does it twice, unless someone is quicker. */
  hint?: boolean
  /** Whether it answers the pointer. */
  interactive?: boolean
  className?: string
  style?: CSSProperties
}

type Rgb = [number, number, number]

// ---------------------------------------------------------------------------------------------------------------------
// The cloth's look, from the theme.

type Finish = { shape: number; scale: number; metal: number; rough: number; glint: number; cup: number; facets: number; flat: boolean }
type Look = { front: Rgb; back: Rgb; ink: Rgb; finish: Finish; bloom: number; font: string; weight: number; tracking: number; key: string }

let probe: CanvasRenderingContext2D | null = null

/** Any CSS color (hex, rgb, oklch, color-mix) as 0..255 numbers. */
function toRgb(color: string): Rgb | null {
  if (!color) return null
  if (!probe) {
    const c = document.createElement("canvas")
    c.width = c.height = 1
    probe = c.getContext("2d", { willReadFrequently: true })
  }
  if (!probe) return null
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "#000"
  probe.fillStyle = color
  probe.fillRect(0, 0, 1, 1)
  const d = probe.getImageData(0, 0, 1, 1).data
  return d[3] ? [d[0], d[1], d[2]] : null
}

const toLinear = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
const toByte = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

function toOklch([r, g, b]: Rgb): [number, number, number] {
  const [R, G, B] = [toLinear(r), toLinear(g), toLinear(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const k = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, k), Math.atan2(k, a)]
}

/** Back to 0..255, giving up chroma until the color exists. */
function fromOklch(L: number, C: number, h: number): Rgb {
  for (let c = C; ; c -= 0.004) {
    const a = Math.max(0, c) * Math.cos(h)
    const b = Math.max(0, c) * Math.sin(h)
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    const rgb = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ]
    if (c <= 0 || rgb.every((v) => v > -0.002 && v < 1.002)) return rgb.map((v) => Math.round(Math.max(0, Math.min(255, toByte(Math.max(0, v)))))) as Rgb
  }
}

const luminance = (c: Rgb) => 0.2126 * toLinear(c[0]) + 0.7152 * toLinear(c[1]) + 0.0722 * toLinear(c[2])
const contrast = (a: Rgb, b: Rgb) => (Math.max(luminance(a), luminance(b)) + 0.05) / (Math.min(luminance(a), luminance(b)) + 0.05)
const vivid = (c: Rgb) => toOklch(c)[1] >= 0.066
/** A soft pastel, like Klein's apricot or Sorbet's pink: it makes a satin cloth. */
const pastel = (c: Rgb) => vivid(c) && toOklch(c)[1] < 0.11 && toOklch(c)[0] > 0.8

/** Front and back. The front is the theme's band of color (or a pastel it has); the back is the color that reads on it. */
function pickColors(read: (name: string) => Rgb | null): [Rgb, Rgb] {
  const page = read("--background") ?? [255, 255, 255]
  const ink = read("--foreground") ?? [10, 10, 10]
  const primary = read("--primary") ?? ink
  const band = read("--dc-band")
  const highlight = read("--dc-highlight")
  const night = luminance(page) < 0.18
  const colorful = [band, highlight, primary].some((c) => c && vivid(c))

  let front: Rgb
  if (!colorful) front = night ? fromOklch(0.29, 0.004, 4.6) : fromOklch(0.876, 0.006, 4.6)
  else {
    const c = [band, highlight].find((x) => x && pastel(x)) ?? band ?? (vivid(primary) ? primary : highlight) ?? primary
    const [L, C, h] = toOklch(c)
    // Foil needs some color to give back: near-black is lifted, and on a dark page a dark cloth stays a night cloth.
    front = fromOklch(L < 0.5 ? Math.max(0.29, night ? Math.min(L, 0.35) : L + 0.05) : L + 0.008, C * 1.12, h)
  }

  const reads = (c: Rgb | null | undefined): c is Rgb => Boolean(c) && contrast(c as Rgb, front) >= 1.7
  // A theme on tinted paper, like Matcha's parchment, has that paper on the other side.
  const paper = [page, ink].find((c) => toOklch(c)[0] > 0.9 && toOklch(c)[1] >= 0.014)
  const [ground, other] = contrast(ink, front) >= contrast(page, front) ? [ink, page] : [page, ink]
  const back = [highlight, primary].find((c) => reads(c) && vivid(c)) ?? (colorful ? paper : null) ?? (colorful ? null : primary) ?? (reads(ground) ? ground : other)
  const [L, C, h] = toOklch(back)
  const F = toOklch(front)[0]
  if (vivid(back)) return [front, fromOklch(F < 0.5 ? Math.max(L, 0.74) : L < 0.62 ? Math.min(L + 0.03, 0.53) : L, C * 1.06, h)]
  return [front, fromOklch(Math.max(0.19, Math.min(0.965, L)), C, h)]
}

/** A color as the page computes it, so var(--destructive) or color-mix() work as well as plain colors. */
function computed(color: string, el: HTMLElement) {
  if (!/var\(|color-mix|currentcolor/i.test(color)) return color
  const before = el.style.color
  el.style.color = color
  const out = getComputedStyle(el).color
  el.style.color = before
  return out
}

/** `label` is a hidden span in the theme's heading face: its computed style has the font with every var() resolved. */
function lookOf(label: HTMLElement, colors: [string, string] | undefined): Look {
  const cs = getComputedStyle(label)
  const value = (name: string) => cs.getPropertyValue(name).trim()
  const read = (name: string) => toRgb(value(name))
  const own = colors?.map((c) => toRgb(computed(c, label)))
  const [f, b] = pickColors(read)
  const front = own?.[0] ?? f
  const back = own?.[1] ?? b
  const page = read("--background") ?? [255, 255, 255]
  const ink = read("--foreground") ?? [10, 10, 10]
  const night = luminance(page) < 0.18
  const radius = parseFloat(value("--radius")) * (value("--radius").endsWith("rem") ? 16 : 1)
  const flat = /^-?[\d.]+px\s+-?[\d.]+px\s+0(px)?\s+\S/.test(value("--dc-shadow"))
  const square = radius <= 4.5
  const soft = Math.max(0, Math.min(1, ((Number.isNaN(radius) ? 10 : radius) - 6) / 6))
  const paper = toOklch(back)[0] > 0.9 && toOklch(back)[1] >= 0.012 && toOklch(back)[1] < 0.06 && toOklch(front)[0] > 0.6
  const satin = pastel(front) ? 0.4 + 0.35 * soft : paper ? 0.45 : 1
  const finish: Finish = {
    shape: square ? 5 : 2,
    scale: flat ? 1.1 : square ? 0.98 : 1,
    metal: satin < 1 ? satin : square ? 0.8 : 0.95,
    rough: satin < 1 ? 0.12 - 0.07 * Math.max(0, (satin - 0.4) / 0.35) : night ? 0.02 : 0.03,
    glint: satin < 1 ? 2.5 + 2.5 * Math.max(0, (satin - 0.4) / 0.35) : night ? 7.5 : 5.5,
    cup: satin < 0.6 ? 0.11 : satin < 1 ? 0.16 : night ? 0.22 : 0.2,
    facets: square ? 4 : satin < 0.6 ? 16 : 8,
    flat,
  }
  const w = Number(cs.fontWeight) || 700
  const look = {
    front,
    back,
    ink: luminance(ink) < luminance(page) ? ink : page,
    finish,
    // A pale cloth is bright all over: its glow would only fog the letters.
    bloom: toOklch(front)[0] > 0.72 ? 0.45 : night ? 1.25 : 1,
    font: cs.fontFamily,
    // Letters built of sequins need a little more weight than letters built of pixels.
    weight: w >= 500 ? Math.min(900, w + 120) : w,
    // ...and a little more room between them, because their edges are scalloped.
    tracking: (parseFloat(cs.letterSpacing) || 0) / (parseFloat(cs.fontSize) || 16) + 0.025,
  }
  return { ...look, key: JSON.stringify(look) }
}

// ---------------------------------------------------------------------------------------------------------------------
// The shaders. The cloth is a sheet with slow folds; heights are worked out once per sequin into a small texture.

const FOLD = `
uniform float uT, uFold, uCam; uniform vec4 uP; uniform vec2 uR;
float fold(vec2 p){
  float a = dot(p, vec2(.86,.51)), b = dot(p, vec2(-.42,.91)), c = dot(p, vec2(.97,-.24));
  float s = sin(a/196. + 1.35*sin(b/420. + uT*.19) + uT*.30), h = 74.*(s - .22*s*s);
  h += 20.*sin(c/112. + 1.1*sin(b/240. - uT*.17) - uT*.21) + 4.*sin(b/64. + 1.4*sin(a/150.) + uT*.4);
  vec2 d = p - uP.xy; return h*uFold - uP.z*exp(-dot(d,d)/(2.*uP.w*uP.w));
}
vec3 slope(vec2 p){ float e = 3., h = fold(p); return vec3(h, (fold(p+vec2(e,0.))-h)/e, (fold(p+vec2(0.,e))-h)/e); }
vec4 proj(vec3 w){
  vec2 c = vec2(uR.x*.5, -uR.y*.5), s = c + (w.xy - c)*uCam/(uCam - w.z);
  return vec4(s.x/uR.x*2.-1., s.y/uR.y*2.+1., -w.z/600., 1.);
}`

// Light is worked out once per facet, in the vertex shader: a flat piece of foil has one answer. The pixels only add
// the shade of the row above and the rim. uRoom is the room the foil reflects, blurred by mip level for rough finishes.
const DISC_V = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec2 q; layout(location=1) in vec2 pos; layout(location=2) in vec4 rnd;
layout(location=3) in float ang; layout(location=4) in vec4 ca; layout(location=5) in vec4 cb;
uniform sampler2D uFolds, uRoom; uniform int uCols; uniform float uS, uHalf; uniform vec4 uMat[3], uFin[3]; uniform vec3 uLamp;
${FOLD}
flat out vec4 vA, vE, vRnd; flat out vec3 vC, vTint, vK; out vec2 vL;
const float PI = 3.14159265;
vec4 shine(vec3 n, vec3 V, vec3 c, vec3 deep, vec4 M, vec4 F, vec3 lamp, float fall, float luck){
  vec3 R = reflect(-V, n); vec2 g = textureLod(uRoom, R.xy*.5+.5, log2(1.+F.z*110.)).rg; g.y *= mix(.12, 2.6, luck*luck*luck);
  float near = pow(max(dot(R, lamp), 0.), mix(90., 14., F.z*2.))*fall, dif = max(dot(n, vec3(-.256,.564,.785)), 0.);
  vec3 f = c + (1.-c)*.55*pow(1.-max(dot(n,V),0.),5.); f = mix(deep, f, smoothstep(.15,.75,g.x));
  vec3 metal = f*(g.x*1.55 + .10 + .34*dot(c, vec3(.21,.72,.07))) + mix(f,vec3(1.),.45)*(g.y*F.w + near*F.w*.55);
  vec3 satin = mix(deep,c,dif)*(.30 + .80*dif) + (g.x-.12)*.10 + (g.y*.5+near*.7)*F.w*.35;
  return vec4(mix(satin, metal, M.y), M.z>.5 ? dif : g.x);
}
void main(){
  vec2 p = vec2(pos.x, -pos.y); vec3 s = texelFetch(uFolds, ivec2(gl_InstanceID%uCols, gl_InstanceID/uCols), 0).xyz;
  vec3 P = vec3(p, s.x), X = normalize(vec3(1.,0.,s.y)), N = normalize(vec3(-s.y,-s.z,1.)), B = cross(N, X);
  float lean = .23, th = mix(lean, PI-lean, ang) + (rnd.y-.5)*.17*(1.-abs(ang*2.-1.)*.2);
  X = normalize(X + N*(rnd.x-.5)*.20 + B*(rnd.z-.5)*.10);
  vec3 D = normalize(-B*cos(th) + N*sin(th)), nA = normalize(cross(D, X)); if(dot(nA, N*cos(th)+B*sin(th)) < 0.) nA = -nA;
  vec3 V = normalize(vec3(uR.x*.5,-uR.y*.5,uCam) - P); float side = dot(nA, V) >= 0. ? 1. : -1.;
  vec4 col = side > 0. ? ca : cb; int slot = int(col.a*2. + .5); vec4 M = uMat[slot], F = uFin[slot];
  vec2 l = sign(q)*pow(abs(q), vec2(2./M.x)); float r = uS*M.w; gl_Position = proj(P + X*l.x*r + D*((l.y+1.)*r - r*.16));
  vec3 c = pow(col.rgb, vec3(2.2)), n = nA*side;
  // light between foils bounces deeper in hue: yellow in shade goes to gold, not olive
  vec3 deep = c*mix(c, vec3(1.), .4); deep.g *= 1. - .34*clamp((min(c.r,c.g)-c.b)*1.5, 0., 1.);
  // this vertex closes one slice of the disc: its facet is the one that slice falls in
  float seg = 6.2831853/F.y, a = floor((atan(q.y,q.x) - uHalf)/seg + .5)*seg; vec3 nf = normalize(n - (X*cos(a) + D*sin(a))*F.x);
  vec3 L = uLamp - P; float fall = 1./(1.+dot(L.xy,L.xy)/90000.); L = normalize(L);
  vA = shine(n, V, c, deep, M, F, L, fall, rnd.w); vE = shine(nf, V, c, deep, M, F, L, fall, rnd.w);
  float up = P.z + sin(th)*r; if(M.z < .5){ float k = mix(.42, 1.08, smoothstep(-85., 45., up)); vA.rgb *= k; vE.rgb *= k; }
  vC = c; vTint = deep/max(c, vec3(.002)); vRnd = rnd; vL = l; vK = vec3(M.z, smoothstep(0.,.75,sin(ang*PI)), up);
}`
const DISC_F = `#version 300 es
precision highp float;
flat in vec4 vA, vE, vRnd; flat in vec3 vC, vTint, vK; in vec2 vL; out vec4 o; uniform vec2 uNb; uniform vec3 uInk;
void main(){
  float rr = length(vL); vec4 s = rr < .39 ? vA : vE;
  // the two sequins above lean over this one and shade it
  vec2 h = vec2(abs(vL.x)-uNb.x, vL.y+uNb.y); float shade = mix(1.-.62*exp(-max(length(h)-1., 0.)*5.9), 1., vK.y);
  vec3 c;
  if(vK.x > .5){
    c = mix(vC*vC*.35+vC*.55, vC, step(.42, s.a*shade + .10*vRnd.w));
    vec2 e = (vL-vec2(-.34,.30))/vec2(.34,.22); c = mix(c, vec3(1.), step(dot(e,e), .478)*step(.25,vRnd.z)*.95);
    c = mix(c, uInk, smoothstep(.91,.94,rr)); c *= vK.z < -26. ? vec3(.80,.74,.86) : vec3(1.);
  } else {
    float rim = smoothstep(.86,.97,rr);
    c = s.rgb*shade*mix(vTint, vec3(1.), .4+.6*shade) + mix(vC,vec3(1.),.35)*rim*(.10+.5*s.a)*shade*.55;
    c *= 1. - .35*smoothstep(.72,.86,rr)*(1.-rim);
  }
  o = vec4(c, 1.);
}`
// The cloth under the sequins, seen only where they stand on edge.
const BASE_V = `#version 300 es
precision highp float; layout(location=0) in vec2 q;
${FOLD}
out float vH; void main(){ vec2 p = vec2((q.x*1.2-.1)*uR.x, -(q.y*1.2-.1)*uR.y); vH = fold(p); gl_Position = proj(vec3(p, vH-2.)); }`
const BASE_F = `#version 300 es
precision highp float; in float vH; out vec4 o; uniform vec3 uBase; void main(){ o = vec4(uBase*mix(.4,1.,smoothstep(-85.,45.,vH)), 1.); }`
const FOLDS_F = `#version 300 es
precision highp float; out vec4 o; uniform vec4 uGrid;
${FOLD}
void main(){ vec2 c = floor(gl_FragCoord.xy); o = vec4(slope(vec2(uGrid.z + (c.x + mod(c.y,2.)*.5)*uGrid.x, -(uGrid.w + c.y*uGrid.y))), 1.); }`
const QUAD_V = `#version 300 es
layout(location=0) in vec2 q; out vec2 u; void main(){ u = q*.5+.5; gl_Position = vec4(q,0.,1.); }`
const DOWN_F = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float th;
void main(){ vec3 c = vec3(0.); for(int y=-1;y<=2;y++) for(int x=-1;x<=2;x++){ vec3 s = min(texture(t, u+(vec2(x,y)-.5)*px).rgb, vec3(12.)); float l = max(max(s.r,s.g),s.b); c += s*max(l-th,0.)/max(l,1e-4); } o = vec4(c/16.,1.); }`
const BLUR_F = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c = texture(t,u).rgb*.1964; float w[4] = float[4](.1747,.1210,.0655,.0276); for(int i=0;i<4;i++){ vec2 d = px*(float(i)*1.6+1.4); c += (texture(t,u+d).rgb+texture(t,u-d).rgb)*w[i]*1.03; } o = vec4(c,1.); }`
const STAR_F = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t; uniform vec2 px;
void main(){ vec3 c = vec3(0.); float sum = 0.; for(int i=-9;i<=9;i++){ float w = exp(-abs(float(i))*.39); vec3 s = texture(t, u+px*float(i)*1.5).rgb; c += s*smoothstep(1.1,3.4,max(max(s.r,s.g),s.b))*w; sum += w; } o = vec4(c/sum,1.); }`
const FINAL_F = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D t, b1, b2, s1, s2; uniform float uBloom, uFlat;
float rand(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec3 tone(vec3 c){ vec3 x = max(c-.72,0.); return min(c,.72) + .28*(1.-exp(-x/.42)); }
void main(){
  vec3 c = texture(t,u).rgb + (texture(b1,u).rgb*.75 + texture(b2,u).rgb*.6 + (texture(s1,u).rgb + texture(s2,u).rgb)*1.15)*uBloom;
  vec2 d = u-.5; c *= mix(1.-dot(d,d)*.55, 1., uFlat); float l = max(max(c.r,c.g),c.b); c = mix(c, vec3(l), smoothstep(1.2,4.5,l)*.75);
  c = pow(mix(tone(c), clamp(c,0.,1.), uFlat), vec3(1./2.2)); o = vec4(c + (rand(gl_FragCoord.xy)-.5)*.012*(1.-uFlat), 1.);
}`

/** What the foil sees: a big window above, a low fill and two tall strips (red), and four small lamps (green). */
function bakeRoom(n: number) {
  const out = new Float32Array(n * n * 2)
  const step = (a: number, b: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  const panel = (x: number, y: number, cx: number, cy: number, w: number, h: number, f: number) => step(w + f, w - f, Math.abs(x - cx)) * step(h + f, h - f, Math.abs(y - cy))
  const lamp = (x: number, y: number, cx: number, cy: number) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 0.00115)
  for (let j = 0, i = 0; j < n; j++)
    for (let k = 0; k < n; k++, i += 2) {
      const x = ((k + 0.5) / n) * 2 - 1
      const y = ((j + 0.5) / n) * 2 - 1
      out[i] =
        0.25 +
        0.14 * step(-0.9, 0.9, y) +
        1.15 * panel(x, y, -0.16, 0.52, 0.42, 0.17, 0.12) +
        0.98 * panel(x, y, 0.16, -0.5, 0.46, 0.17, 0.16) +
        0.85 * panel(x, y, 0.8, 0.1, 0.07, 0.55, 0.07) +
        0.7 * panel(x, y, -0.8, -0.05, 0.06, 0.6, 0.07)
      out[i + 1] = 0.8 * (lamp(x, y, -0.3, 0.34) + lamp(x, y, 0.46, 0.5) + lamp(x, y, 0.14, -0.4) + lamp(x, y, -0.52, -0.52))
    }
  return out
}

// ---------------------------------------------------------------------------------------------------------------------
// One WebGL context for every cloth on the page (phones allow only a few). It draws into a canvas of its own, a sheet
// with all the cloths that moved, and each cloth copies its picture from there into the canvas you see.

type Program = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }
type Tex = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
type Targets = { key: string; frame: WebGLFramebuffer; color: WebGLRenderbuffer; depth: WebGLRenderbuffer; pic: Tex; b: Tex; b2: Tex; d: Tex; d2: Tex; s: Tex; v: Tex }

/** The disc: a fan of 16 slices, or of 8 when it is small, so 4, 8 or 16 facets come out even. */
const SEG = 16
const GRID = [60, 44]

class Stage {
  readonly gl: WebGL2RenderingContext
  readonly canvas: HTMLCanvasElement
  private full: boolean
  private sources: [string, string, string][] = [
    ["folds", QUAD_V, FOLDS_F],
    ["disc", DISC_V, DISC_F],
    ["base", BASE_V, BASE_F],
    ["down", QUAD_V, DOWN_F],
    ["blur", QUAD_V, BLUR_F],
    ["star", QUAD_V, STAR_F],
    ["final", QUAD_V, FINAL_F],
  ]
  private pending: [string, WebGLProgram, WebGLShader, WebGLShader][] = []
  readonly program: Record<string, Program> = {}
  private pool: Targets[] = []
  folds: Tex | null = null
  fan: WebGLBuffer | null = null
  fanIndex: WebGLBuffer | null = null
  grid: WebGLVertexArrayObject | null = null
  quad: WebGLVertexArrayObject | null = null
  room: WebGLTexture | null = null

  constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
    this.canvas = canvas
    this.gl = gl
    this.full = Boolean(gl.getExtension("EXT_color_buffer_float"))
    if (!this.full && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("no float targets")
    // All shaders are sent off at once and asked for later, so a browser that compiles in the background can.
    for (const [name, v, f] of this.sources) {
      const p = gl.createProgram()
      const shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((type, i) => {
        const s = gl.createShader(type) as WebGLShader
        gl.shaderSource(s, i ? f : v)
        gl.compileShader(s)
        gl.attachShader(p, s)
        return s
      })
      gl.linkProgram(p)
      this.pending.push([name, p, shaders[0], shaders[1]])
    }
  }

  /** True once the shaders are there. Throws if one of them doesn't build on this machine. */
  ready() {
    const { gl } = this
    if (!this.pending.length) return true
    const ext = gl.getExtension("KHR_parallel_shader_compile")
    if (ext && this.pending.some(([, p]) => !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) return false
    for (const [name, p, v, f] of this.pending) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`${name}: ${gl.getProgramInfoLog(p) || gl.getShaderInfoLog(v) || gl.getShaderInfoLog(f)}`)
      const u: Program["u"] = {}
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i)?.name ?? ""
        u[n.replace("[0]", "")] = gl.getUniformLocation(p, n)
      }
      this.program[name] = { p, u }
      gl.deleteShader(v)
      gl.deleteShader(f)
    }
    this.pending = []

    const fan = [0, 0]
    const index = []
    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * 2 * Math.PI
      fan.push(Math.cos(a), Math.sin(a))
      index.push(0, i + 1, ((i + 1) % SEG) + 1)
    }
    for (let i = 0; i < SEG; i += 2) index.push(0, i + 1, ((i + 2) % SEG) + 1)
    this.fan = this.buffer(new Float32Array(fan))
    this.fanIndex = gl.createBuffer()
    gl.bindVertexArray(null)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.fanIndex)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(index), gl.STATIC_DRAW)
    const cells = []
    for (let y = 0; y < GRID[1]; y++)
      for (let x = 0; x < GRID[0]; x++) {
        const [a, b, c, d] = [x / GRID[0], (x + 1) / GRID[0], y / GRID[1], (y + 1) / GRID[1]]
        cells.push(a, c, b, c, a, d, a, d, b, c, b, d)
      }
    const plain = (data: number[]) => {
      const vao = gl.createVertexArray()
      gl.bindVertexArray(vao)
      this.buffer(new Float32Array(data))
      gl.enableVertexAttribArray(0)
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      return vao
    }
    this.grid = plain(cells)
    this.quad = plain([-1, -1, 3, -1, -1, 3])
    this.room = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, this.room)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, 256, 256, 0, gl.RG, gl.FLOAT, bakeRoom(256))
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return true
  }

  buffer(data: Float32Array | Uint8Array, use: number = this.gl.STATIC_DRAW) {
    const { gl } = this
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, data, use)
    return b
  }

  private texture(w: number, h: number, exact = false): Tex {
    const { gl } = this
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    if (this.full && !exact) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R11F_G11F_B10F, w, h, 0, gl.RGB, gl.HALF_FLOAT, null)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, exact ? gl.NEAREST : gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    const f = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, f)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    return { t, f, w, h }
  }

  private drop(x: Tex) {
    this.gl.deleteTexture(x.t)
    this.gl.deleteFramebuffer(x.f)
  }

  /** Room for one height per sequin, as big as the largest cloth needs. */
  heights(cols: number, rows: number) {
    if (!this.folds || this.folds.w < cols || this.folds.h < rows) {
      const [w, h] = [Math.max(cols, this.folds?.w ?? 0), Math.max(rows, this.folds?.h ?? 0)]
      if (this.folds) this.drop(this.folds)
      this.folds = this.texture(w, h, true)
    }
    return this.folds
  }

  /** The pictures a frame is built in. Cloths of one size share them; the last three sizes are kept. */
  targets(w: number, h: number, samples: number): Targets {
    const { gl } = this
    const key = `${w}x${h}x${samples}`
    const at = this.pool.findIndex((t) => t.key === key)
    if (at >= 0) {
      const [found] = this.pool.splice(at, 1)
      this.pool.unshift(found)
      return found
    }
    const n = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES))
    const frame = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    const store = (format: number, point: number) => {
      const r = gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER, r)
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, format, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, r)
      return r
    }
    const color = store(this.full ? gl.R11F_G11F_B10F : gl.RGBA16F, gl.COLOR_ATTACHMENT0)
    const depth = store(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)
    const quarter = () => this.texture(Math.ceil(w / 4), Math.ceil(h / 4))
    const small = () => this.texture(Math.ceil(w / 12), Math.ceil(h / 12))
    const made = { key, frame, color, depth, pic: this.texture(w, h), b: quarter(), b2: quarter(), d: small(), d2: small(), s: quarter(), v: quarter() }
    this.pool.unshift(made)
    while (this.pool.length > 3) this.free(this.pool.pop() as Targets)
    return made
  }

  /** Make room on the canvas. It only grows, so a cloth coming and going doesn't cost a new one every time. */
  sheet(w: number, h: number) {
    if (this.canvas.width >= w && this.canvas.height >= h) return
    this.canvas.width = Math.max(this.canvas.width, w)
    this.canvas.height = Math.max(this.canvas.height, h)
  }

  private free(t: Targets) {
    const { gl } = this
    gl.deleteFramebuffer(t.frame)
    gl.deleteRenderbuffer(t.color)
    gl.deleteRenderbuffer(t.depth)
    for (const x of [t.pic, t.b, t.b2, t.d, t.d2, t.s, t.v]) this.drop(x)
  }

  /** The last cloth has gone: keep the shaders, give the pictures back. */
  rest() {
    for (const t of this.pool.splice(0)) this.free(t)
    this.canvas.width = this.canvas.height = 1
  }
}

/** The page's stage: not asked for yet, being rebuilt after the browser took the context away, or not to be had. */
let stage: Stage | "lost" | "none" | null = null

function getStage(): Stage | "lost" | "none" {
  if (stage) return stage
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 1
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false })
  if (!gl) return (stage = "none")
  const start = () => {
    try {
      stage = new Stage(canvas, gl)
    } catch {
      stage = "none"
    }
    for (const c of cloths) c.wake()
  }
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault()
    stage = "lost"
  })
  canvas.addEventListener("webglcontextrestored", start)
  start()
  return stage ?? "none"
}

// One clock for all of them.
const cloths = new Set<Cloth>()
const awake = new Set<Cloth>()
let raf = 0
let before = 0
function tick(now: number) {
  // `raf` stays set while the cloths are drawn: one that wakes up in here must not start a second clock.
  const gap = before ? now - before : 16.7
  before = now
  const drawn: Cloth[] = []
  for (const c of awake) {
    if (!c.frame(gap)) awake.delete(c)
    if (c.changed) drawn.push(c)
  }
  if (drawn.length && stage instanceof Stage && !stage.gl.isContextLost()) {
    // All of them go on one sheet, one above the other, and are copied from it at the end: one hand-over, not one each.
    const s = stage
    s.sheet(
      Math.max(...drawn.map((c) => c.pixels[0])),
      drawn.reduce((sum, c) => sum + c.pixels[1], 0),
    )
    let y = 0
    const at = drawn.map((c) => {
      c.draw(s, y)
      return (y += c.pixels[1])
    })
    // If the context went away meanwhile the sheet is black: keep the last picture until it is back.
    if (!s.gl.isContextLost()) drawn.forEach((c, i) => c.copy(s.canvas, s.canvas.height - at[i]))
  }
  raf = awake.size ? requestAnimationFrame(tick) : 0
}

// ---------------------------------------------------------------------------------------------------------------------
// The cloth.

/** Inside, a sequin always has this radius. A cloth with smaller ones is the same cloth seen from further away. */
const R = 7.1
const CX = R * 1.62
const RP = R * 0.92
const CAM = 1900
/** A printed picture: less of a mirror, so its own colors hold. */
const PRINT: Finish = { shape: 2, scale: 1, metal: 0.5, rough: 0.07, glint: 3.5, cup: 0.12, facets: 8, flat: false }

type Setup = Required<Pick<FlipSequinsProps, "covered" | "hint" | "interactive" | "heal">> & Pick<FlipSequinsProps, "text" | "image" | "focus" | "colors" | "size" | "onUncover">
type Wave = { at: Float32Array; fn: (i: number) => void; end: number }

class Cloth {
  private root: HTMLElement
  private canvas: HTMLCanvasElement
  private label: HTMLElement
  private ctx: CanvasRenderingContext2D | null
  private o: Setup = { covered: false, hint: true, interactive: true, heal: 4.5 }
  private look: Look | null = null
  private finishes: [Finish, Finish] = [PRINT, PRINT]
  private slot = 0
  private off: (() => void)[] = []

  // size: css px, then cloth units (px / z)
  private w = 0
  private h = 0
  private z = 1
  private W = 0
  private H = 0
  private dpr = 1
  private quality = 1
  private cols = 0
  private rows = 0
  private ox = 0
  private oy = 0
  private n = 0

  // one entry per sequin: where it is, its own small tilt, how far it has turned, which way it lies, what it is for
  private pos = new Float32Array(0)
  private rnd = new Float32Array(0)
  private ang = new Float32Array(0)
  private vel = new Float32Array(0)
  private lie = new Uint8Array(0)
  private on = new Uint8Array(0)
  private letter = new Uint8Array(0)
  private counts = new Uint8Array(0)
  private stroke = new Int32Array(0)
  private ca = new Uint8Array(0)
  private cb = new Uint8Array(0)
  private photo: Uint8Array | null = null
  private picture: HTMLImageElement | null = null

  private nap = 0
  private clock = 0
  private drift = 0
  private flow = 0
  private until = 0
  private wave: Wave | null = null
  private recolor = true
  private dirty = true
  /** Whether this frame looks different from the last. */
  changed = false
  private seen = false
  private shown = false
  private healAt = 0
  private counted = 0
  private told = -1
  private hints = 2
  private hintAt = 0
  private ghost: { from: number; k: number } | null = null
  private mine = 0
  private ptr = { x: 0, y: 0, sx: 0, sy: 0, dent: 0, down: false, on: false, to: 0, id: 0 }
  private slow = { sum: 0, n: 0, bad: 0 }
  private still = false
  private gpu: { stage: Stage; vao: WebGLVertexArrayObject; buffers: WebGLBuffer[]; ang: WebGLBuffer; ca: WebGLBuffer; cb: WebGLBuffer } | null = null

  constructor(root: HTMLElement, canvas: HTMLCanvasElement, label: HTMLElement) {
    this.root = root
    this.canvas = canvas
    this.label = label
    this.ctx = canvas.getContext("2d", { alpha: false })
    cloths.add(this)
    const watch = <T extends { disconnect(): void }>(w: T) => {
      this.off.push(() => w.disconnect())
      return w
    }
    const on = <T extends Event>(t: EventTarget, type: string, fn: (e: T) => void, options?: AddEventListenerOptions) => {
      t.addEventListener(type, fn as EventListener, options)
      this.off.push(() => t.removeEventListener(type, fn as EventListener, options))
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const setMotion = () => {
      this.still = motion.matches
      this.wake()
    }
    this.still = motion.matches
    on(motion, "change", setMotion)

    watch(
      new IntersectionObserver(
        ([e]) => {
          this.seen = e.isIntersecting
          if (!this.seen) this.release()
          else this.wake(10)
        },
        { rootMargin: "80px" },
      ),
    ).observe(root)
    watch(new ResizeObserver(() => this.wake())).observe(root)

    // The theme: a class, a style or a data attribute on anything above, or a style sheet swapped in the head.
    let queued = 0
    const themed = () => {
      cancelAnimationFrame(queued)
      queued = requestAnimationFrame(() => this.dress())
    }
    this.off.push(() => cancelAnimationFrame(queued))
    const mo = watch(new MutationObserver(themed))
    for (let n: Element | null = root; n; n = n.parentElement) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme", "data-mode"] })
    mo.observe(document.head, { childList: true, subtree: true, characterData: true })
    on(window.matchMedia("(prefers-color-scheme: dark)"), "change", themed)

    this.listen(on)
  }

  dispose() {
    for (const f of this.off) f()
    cloths.delete(this)
    awake.delete(this)
    this.dropGpu()
    if (!cloths.size && stage instanceof Stage) stage.rest()
  }

  /** New props. Only what changed does anything. */
  set(o: Setup) {
    const was = this.o
    this.o = o
    if (o.colors?.join() !== was.colors?.join()) this.dress()
    if (o.image !== was.image) this.load(o.image)
    if (!this.shown) return
    if (o.size !== was.size) this.build()
    if (o.image === was.image && o.focus?.join() !== was.focus?.join()) {
      this.print()
      this.turnAll((i) => this.on[i])
    }
    if (o.text !== was.text || o.covered !== was.covered || Boolean(o.image) !== Boolean(was.image)) {
      // The unseen hand never strokes what somebody just asked to see.
      if (this.ghost) this.leave()
      this.ghost = null
      this.hintAt = this.clock + 6
      if (o.covered !== was.covered) this.hints = 0
      // Much smaller letters need smaller sequins. The old words stay on the new ones until the wave comes by.
      const change = o.size === undefined && o.text !== was.text ? this.fit(o.text).r / (R * this.z) : 1
      if (change < 0.72 || change > 1.5) this.build(true)
      this.spell()
      this.turnAll((i) => this.rest(i), o.covered === was.covered ? {} : { speed: 1700, from: this.mine ? [this.ptr.x, this.ptr.y] : undefined })
      this.healAt = 0
      this.told = -1
    }
    this.wake(6)
  }

  // --- look ----------------------------------------------------------------------------------------------------------

  /** Read the theme. If it changed, the hidden sides are dressed in it and a wave turns the cloth over. */
  private dress() {
    const next = lookOf(this.label, this.o.colors)
    if (next.key === this.look?.key) return
    const first = !this.look
    const refit = !this.look || next.font !== this.look.font || next.weight !== this.look.weight
    this.look = next
    this.slot = first ? 0 : 1 - this.slot
    this.finishes[this.slot] = next.finish
    if (first) this.finishes[1] = next.finish
    this.root.style.backgroundColor = `rgb(${next.front.join(" ")})`
    if (refit) this.face()
    if (!this.shown) return
    this.spell()
    this.turnAll((i) => (this.o.covered ? this.on[i] : this.rest(i)))
    this.wake(6)
  }

  /** The heading face may still be on its way: spell the words again when it lands. */
  private face() {
    const { text } = this.o
    const look = this.look
    if (!text || !look || !document.fonts) return
    const font = `${look.weight} 80px ${look.font}`
    if (document.fonts.check(font, text)) return
    document.fonts.load(font, text).then(
      (got) => {
        if (!got.length || this.look !== look || !this.shown) return
        this.spell()
        this.turnAll((i) => (this.o.covered ? this.on[i] : this.rest(i)))
        this.wake(4)
      },
      () => {},
    )
  }

  private load(src: string | undefined) {
    this.picture = null
    this.photo = null
    if (!src) return
    const img = new Image()
    if (new URL(src, location.href).origin !== location.origin) img.crossOrigin = "anonymous"
    img.decoding = "async"
    img.onload = () => {
      if (this.o.image !== src) return
      this.picture = img
      if (!this.shown) return
      this.print()
      this.turnAll((i) => this.on[i])
      this.wake(6)
    }
    img.onerror = () => console.warn(`FlipSequins: could not load ${src}. A picture from another site needs CORS headers.`)
    img.src = src
  }

  // --- building it ---------------------------------------------------------------------------------------------------

  /** The lines that make the biggest letters, their size in px, and a sequin that suits them. */
  private fit(text: string | undefined) {
    const { w, h, look } = this
    const cap = window.matchMedia("(pointer: coarse)").matches ? 15000 : 26000
    const clampR = (r: number) => Math.max(this.o.size ?? Math.max(3.4, Math.min(R, r)), Math.sqrt((w * h) / (1.5 * cap)))
    if (!text?.trim() || !look) return { lines: [] as string[], font: 0, r: clampR(Math.sqrt(w * h) / 130) }
    const x = document.createElement("canvas").getContext("2d") as CanvasRenderingContext2D
    x.font = `${look.weight} 200px ${look.font}`
    const width = (l: string) => x.measureText(l).width + look.tracking * 200 * l.length
    const words = text.trim().split(/\s+/)
    const wide = words.map(width)
    const space = width(" ")
    const wrap = (limit: number) => {
      const lines: string[] = []
      let at = Infinity
      words.forEach((word, i) => {
        if (at + space + wide[i] > limit) {
          lines.push(word)
          at = wide[i]
        } else {
          lines[lines.length - 1] += ` ${word}`
          at += space + wide[i]
        }
      })
      return lines
    }
    const tries: string[][] = []
    if (text.includes("\n")) tries.push(text.split("\n").map((l) => l.trim()))
    else
      for (let k = 1; k <= Math.min(words.length, 9); k++) {
        // The narrowest column that holds the words in k lines.
        let lo = Math.max(...wide)
        let hi = wide.reduce((sum, v) => sum + v + space, 0)
        for (let i = 0; i < 12; i++) {
          const mid = (lo + hi) / 2
          if (wrap(mid).length <= k) hi = mid
          else lo = mid
        }
        tries.push(wrap(hi))
      }
    let out = { lines: tries[0], font: 0 }
    for (const lines of tries) {
      const font = Math.min(((w < 640 ? 0.88 : 0.86) * w * 200) / Math.max(...lines.map(width)), (0.72 * h) / (lines.length * 0.86))
      if (font > out.font) out = { lines, font }
    }
    return { ...out, r: clampR(out.font * 0.025) }
  }

  private build(keep = this.shown && this.o.covered) {
    const old = { on: this.on, cols: this.cols, rows: this.rows, ox: this.ox, oy: this.oy, W: this.W, H: this.H }
    this.w = this.root.clientWidth
    this.h = this.root.clientHeight
    this.z = this.fit(this.o.text).r / R
    this.W = this.w / this.z
    this.H = this.h / this.z
    this.scale()
    // Folds sink away from the eye, so the cloth runs on past its edges.
    this.ox = -(R * 3 + this.W * 0.045)
    this.oy = -(R * 3 + this.H * 0.045)
    this.cols = Math.ceil((this.W - this.ox * 2) / CX)
    this.rows = Math.ceil((this.H - this.oy * 2) / RP)
    const n = (this.n = this.cols * this.rows)
    this.pos = new Float32Array(n * 2)
    this.rnd = new Float32Array(n * 4)
    this.ang = new Float32Array(n)
    this.vel = new Float32Array(n)
    this.lie = new Uint8Array(n)
    this.on = new Uint8Array(n)
    this.letter = new Uint8Array(n)
    this.counts = new Uint8Array(n)
    this.stroke = new Int32Array(n)
    this.ca = new Uint8Array(n * 4)
    this.cb = new Uint8Array(n * 4)
    let seed = 11
    const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let y = 0, i = 0; y < this.rows; y++)
      for (let x = 0; x < this.cols; x++, i++) {
        this.pos[i * 2] = this.ox + (x + (y & 1 ? 0.5 : 0)) * CX
        this.pos[i * 2 + 1] = this.oy + y * RP
        for (let k = 0; k < 4; k++) this.rnd[i * 4 + k] = rand()
      }
    this.nap = 0
    this.wave = null
    this.dropGpu()
    this.spell()
    this.print()
    for (let i = 0; i < n; i++) {
      if (keep && old.cols) {
        const x = Math.round(((this.pos[i * 2] / this.W) * old.W - old.ox) / CX)
        const y = Math.round(((this.pos[i * 2 + 1] / this.H) * old.H - old.oy) / RP)
        this.on[i] = x >= 0 && y >= 0 && x < old.cols && y < old.rows ? old.on[y * old.cols + x] : 0
      } else this.on[i] = this.shown || this.still ? this.rest(i) : 0
      this.paint(i, this.ca, this.on[i])
      this.paint(i, this.cb, 1 - this.on[i])
    }
    this.count()
    this.recolor = this.dirty = true
  }

  private scale() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2.6e6 / (this.w * this.h))) * this.quality
    this.canvas.width = Math.max(1, Math.round(this.w * this.dpr))
    this.canvas.height = Math.max(1, Math.round(this.h * this.dpr))
    this.dirty = true
  }

  /** Which sequins are letters. */
  private spell() {
    this.letter.fill(0)
    const { look, w, h, z, n, pos } = this
    const { lines, font: largest } = this.fit(this.o.text)
    let font = largest
    let box = [0, 0, w, h]
    if (lines.length && look && !this.o.image && w > 0 && h > 0) {
      const cv = document.createElement("canvas")
      cv.width = Math.ceil(w)
      cv.height = Math.ceil(h)
      const x = cv.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D
      x.textAlign = "center"
      x.lineJoin = "round"
      x.fillStyle = x.strokeStyle = "#fff"
      let cap = 0
      let lead = 0
      let top = 0
      const write = (fat: number) => {
        x.clearRect(0, 0, cv.width, cv.height)
        x.font = `${look.weight} ${font}px ${look.font}`
        cap = x.measureText("H").actualBoundingBoxAscent
        lead = font * 0.88
        top = h * 0.485 - (cap + lead * (lines.length - 1)) / 2 + cap
        try {
          x.letterSpacing = `${font * look.tracking + fat * 0.7}px`
        } catch {}
        x.lineWidth = fat
        lines.forEach((l, i) => {
          x.fillText(l, w / 2, top + lead * i)
          if (fat > 0.2) x.strokeText(l, w / 2, top + lead * i)
        })
        return x.getImageData(0, 0, cv.width, cv.height).data
      }
      let d = write(0)
      const fat = Math.min(font * 0.075, thicken(d, cv.width, cv.height, R * z))
      if (fat > 0.2) {
        // Fatter letters are wider ones: take that off the size, so the words keep their margins.
        const wide = Math.max(...lines.map((l) => x.measureText(l).width))
        font *= Math.min(1, wide / (wide + fat * (0.7 * Math.max(...lines.map((l) => l.length)) + 0.3)))
        d = write(fat)
      }
      const r = R * z
      for (let i = 0; i < n; i++) {
        let sum = 0
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const px = Math.round(pos[i * 2] * z + a * r * 0.45)
            const py = Math.round(pos[i * 2 + 1] * z + r * 0.9 + b * r * 0.4)
            if (px >= 0 && py >= 0 && px < cv.width && py < cv.height) sum += d[(py * cv.width + px) * 4 + 3]
          }
        this.letter[i] = sum > 118 * 9 ? 1 : 0
      }
      const wide = Math.max(...lines.map((l) => x.measureText(l).width))
      box = [w / 2 - wide / 2, top - cap, w / 2 + wide / 2, top + lead * (lines.length - 1)]
    }
    // What counts towards "uncovered": the words' own box, or the whole picture.
    for (let i = 0; i < n; i++) {
      const px = pos[i * 2] * z
      const py = (pos[i * 2 + 1] + R * 0.84) * z
      this.counts[i] = px >= box[0] && px <= box[2] && py >= box[1] && py <= box[3] ? 1 : 0
    }
  }

  /** The picture, one color per sequin. */
  private print() {
    const img = this.picture
    this.photo = null
    if (!img || !this.n) return
    const cv = document.createElement("canvas")
    const k = Math.min(1, 1.2 / (R * this.z * 0.8))
    cv.width = Math.max(1, Math.ceil(this.w * k))
    cv.height = Math.max(1, Math.ceil(this.h * k))
    const x = cv.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D
    x.imageSmoothingQuality = "high"
    const s = Math.max(cv.width / img.naturalWidth, cv.height / img.naturalHeight)
    const [fx, fy] = this.o.focus ?? [0.5, 0.5]
    const [iw, ih] = [img.naturalWidth * s, img.naturalHeight * s]
    x.drawImage(img, (cv.width - iw) * fx, (cv.height - ih) * fy, iw, ih)
    let d: Uint8ClampedArray
    try {
      d = x.getImageData(0, 0, cv.width, cv.height).data
    } catch {
      return
    }
    const out = new Uint8Array(this.n * 3)
    for (let i = 0; i < this.n; i++)
      for (let c = 0; c < 3; c++) {
        let sum = 0
        for (let a = -1; a <= 1; a++)
          for (let b = -1; b <= 1; b++) {
            const px = Math.max(0, Math.min(cv.width - 1, Math.round((this.pos[i * 2] + a * R * 0.5) * this.z * k)))
            const py = Math.max(0, Math.min(cv.height - 1, Math.round((this.pos[i * 2 + 1] + R * 0.9 + b * R * 0.4) * this.z * k)))
            sum += d[(py * cv.width + px) * 4 + c]
          }
        out[i * 3 + c] = sum / 9
      }
    this.photo = out
  }

  // --- turning -------------------------------------------------------------------------------------------------------

  /** Whether a sequin at rest shows the other side: nothing while covered, else the letters or the whole picture. */
  private rest(i: number) {
    return this.o.covered ? 0 : this.o.image ? 1 : this.letter[i]
  }

  private paint(i: number, face: Uint8Array, on: number) {
    const look = this.look
    if (!look) return
    // Words under a covered cloth stay the front's color while the ground round them turns: that is what you find.
    const other = on && !(this.o.covered && !this.o.image && this.letter[i])
    const print = other && this.photo
    const c = other ? look.back : look.front
    for (let k = 0; k < 3; k++) face[i * 4 + k] = print ? print[i * 3 + k] : c[k]
    face[i * 4 + 3] = print ? 255 : this.slot * 127
  }

  /** Turn sequin i over so it shows `on`; the hidden face is dressed first, so the change happens edge-on. */
  private turn(i: number, on: number) {
    this.paint(i, this.lie[i] ? this.ca : this.cb, on)
    this.lie[i] ^= 1
    if (this.counts[i]) this.counted += on - this.on[i]
    this.on[i] = on
    this.recolor = this.dirty = true
    if (this.still) {
      this.ang[i] = this.lie[i]
      this.vel[i] = 0
    }
  }

  /** For waves over the whole cloth: a sequin that lies the other way is first mirrored (it looks the same), then
   * turns with the rest, so all of them end up lying one way and no old stroke stays as a seam. */
  private comb(i: number, on: number) {
    if (this.lie[i] === this.nap) {
      for (let k = i * 4; k < i * 4 + 4; k++) [this.ca[k], this.cb[k]] = [this.cb[k], this.ca[k]]
      this.lie[i] ^= 1
      this.ang[i] = 1 - this.ang[i]
      this.vel[i] = -this.vel[i]
    }
    this.turn(i, on)
  }

  private turnAll(to: (i: number) => number, o: { speed?: number; from?: [number, number] } = {}) {
    this.nap ^= 1
    this.healAt = 0
    this.sweep((i) => this.comb(i, to(i)), o)
  }

  /** A wave across the cloth, or out from a point: fn runs as it reaches each sequin. */
  private sweep(fn: (i: number) => void, { speed = 1500, from, rough = 0.09 }: { speed?: number; from?: [number, number]; rough?: number } = {}) {
    if (this.still) {
      for (let i = 0; i < this.n; i++) fn(i)
      this.wave = null
      this.dirty = true
      return
    }
    const at = new Float32Array(this.n)
    let min = Infinity
    let end = 0
    for (let i = 0; i < this.n; i++) {
      const [x, y] = [this.pos[i * 2], this.pos[i * 2 + 1]]
      const d = from ? Math.hypot(x - from[0], y - from[1]) : x * 0.93 + y * 0.36 + 40 * Math.sin(y / 90)
      at[i] = d / speed + this.rnd[i * 4 + 3] * rough
      if (at[i] < min) min = at[i]
    }
    for (let i = 0; i < this.n; i++) {
      at[i] += this.clock - min
      if (at[i] > end) end = at[i]
    }
    this.wave = { at, fn, end }
  }

  private count() {
    this.counted = 0
    for (let i = 0; i < this.n; i++) if (this.counts[i]) this.counted += this.on[i]
  }

  private tell() {
    // Only the visitor's own strokes count.
    if (!this.o.covered || !this.o.onUncover || this.wave || !this.mine) return
    let all = 0
    for (let i = 0; i < this.n; i++) all += this.counts[i]
    const part = all ? Math.round((this.counted / all) * 100) / 100 : 0
    if (part === this.told) return
    const first = this.told < 0
    this.told = part
    if (!first || part > 0) this.o.onUncover(part)
  }

  // --- the hand ------------------------------------------------------------------------------------------------------

  /** Half the width of a stroke. Wiping a covered cloth open takes a broader hand than writing on one. */
  private brush() {
    return (this.o.covered ? Math.max(24, Math.min(64, this.w * 0.056)) : Math.max(15, Math.min(46, this.w * 0.034))) / this.z
  }

  /** Every sequin within `reach` of the line from a to b. */
  private along(x0: number, y0: number, x1: number, y1: number, reach: number, fn: (i: number, near: number) => void) {
    const top = Math.max(0, Math.floor((Math.min(y0, y1) - reach - this.oy) / RP) - 1)
    const bottom = Math.min(this.rows - 1, Math.ceil((Math.max(y0, y1) + reach - this.oy) / RP))
    const left = Math.max(0, Math.floor((Math.min(x0, x1) - reach - this.ox) / CX) - 1)
    const right = Math.min(this.cols - 1, Math.ceil((Math.max(x0, x1) + reach - this.ox) / CX))
    const [dx, dy] = [x1 - x0, y1 - y0]
    const len = dx * dx + dy * dy || 1
    for (let y = top; y <= bottom; y++)
      for (let x = left; x <= right; x++) {
        const i = y * this.cols + x
        const px = this.pos[i * 2]
        const py = this.pos[i * 2 + 1] + R * 0.6
        const k = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len))
        const d = Math.hypot(px - x0 - dx * k, py - y0 - dy * k)
        if (d < reach * (0.9 + 0.2 * this.rnd[i * 4 + 3])) fn(i, d / reach)
      }
  }

  /** Lift sequin i a little; it falls back on its own. */
  private ruffle(i: number, v: number) {
    if (this.still) return
    const s = this.lie[i] ? -1 : 1
    if (this.vel[i] * s < v) this.vel[i] += s * (v - Math.max(0, this.vel[i] * s)) * 0.8
  }

  private press(x: number, y: number) {
    const p = this.ptr
    p.id++
    p.down = p.on = true
    if (p.dent < 1) [p.sx, p.sy] = [x, y]
    ;[p.x, p.y] = [x, y]
    // The hand turns things to the opposite of what it starts on, and leaves alone what shows that side already. So a
    // word it crosses can still be read: the letters lie one way, the stroke round them the other.
    let ones = 0
    let n = 0
    this.along(x, y, x, y, this.brush(), (i) => {
      n++
      ones += this.on[i]
    })
    p.to = ones * 2 > n ? 0 : 1
    this.move(x, y)
  }

  private move(x: number, y: number) {
    const p = this.ptr
    const [x0, y0] = p.on ? [p.x, p.y] : [x, y]
    const v = Math.hypot(x - x0, y - y0)
    p.on = true
    if (p.down) {
      this.along(x0, y0, x, y, this.brush(), (i) => {
        if (this.stroke[i] === p.id) return
        this.stroke[i] = p.id
        if (this.on[i] !== p.to) this.turn(i, p.to)
      })
      if (v > 1) this.along(x0, y0, x, y, this.brush() * 1.9, (i, d) => d > 0.55 && this.ruffle(i, 7.2 * (1 - d)))
    } else if (v > 0.5) this.along(x0, y0, x, y, this.brush() * 1.8, (i, d) => this.ruffle(i, Math.min(1, 0.35 + v / 26) * 9.5 * (1 - d * d)))
    ;[p.x, p.y] = [x, y]
  }

  private release() {
    const { heal, covered, text, image } = this.o
    if (this.ptr.down && heal !== false && !covered && (text || image)) this.healAt = this.clock + heal
    this.ptr.down = false
  }

  private leave() {
    this.release()
    this.ptr.on = false
  }

  private listen(on: <T extends Event>(t: EventTarget, type: string, fn: (e: T) => void, options?: AddEventListenerOptions) => void) {
    const { root } = this
    const at = (e: PointerEvent): [number, number] => {
      const b = root.getBoundingClientRect()
      return [((e.clientX - b.left) * (this.w / (b.width || 1))) / this.z, ((e.clientY - b.top) * (this.h / (b.height || 1))) / this.z]
    }
    // A finger that lands may be about to scroll the page. It strokes the cloth once it moves sideways (the browser
    // keeps the up and down ones, see touch-action) or lifts without moving.
    let waiting: { x: number; y: number; cx: number; cy: number } | null = null
    // Where the button went down, to tell a stroke from a click when the cloth is inside a link.
    let from: [number, number] | null = null
    const take = () => {
      if (this.ghost) this.leave()
      this.ghost = null
      this.hints = 0
      this.mine++
      this.healAt = 0
      this.wake(8)
    }
    on<PointerEvent>(root, "pointerdown", (e) => {
      if (!this.o.interactive || !this.shown || e.button !== 0 || !e.isPrimary) return
      take()
      const [x, y] = at(e)
      from = [e.clientX, e.clientY]
      if (e.pointerType === "touch") {
        waiting = { x, y, cx: e.clientX, cy: e.clientY }
        return
      }
      if (e.isTrusted) root.setPointerCapture(e.pointerId)
      this.press(x, y)
    })
    on<PointerEvent>(root, "pointermove", (e) => {
      if (!this.o.interactive || !this.shown || !e.isPrimary) return
      const [x, y] = at(e)
      if (e.pointerType === "touch") {
        const across = waiting ? Math.abs(e.clientX - waiting.cx) : 0
        const down = waiting ? Math.abs(e.clientY - waiting.cy) : 0
        if (waiting && Math.max(across, down) > 5) {
          const start = waiting
          waiting = null
          if (across > down) this.press(start.x, start.y)
        }
        if (!this.ptr.down) return
      } else if (!this.ptr.down) {
        if (this.ghost) this.leave()
        this.ghost = null
      }
      const all = this.ptr.down ? (e.getCoalescedEvents?.() ?? []) : []
      for (const c of all.length ? all : [e]) this.move(...at(c))
      if (!all.length) this.move(x, y)
      this.wake(8)
    })
    const end = (e: PointerEvent) => {
      if (!e.isPrimary) return
      if (waiting && e.type === "pointerup") this.press(waiting.x, waiting.y)
      waiting = null
      this.release()
      if (e.pointerType === "touch") this.leave()
      this.wake(6)
    }
    on<PointerEvent>(root, "pointerup", end)
    on<PointerEvent>(root, "pointercancel", end)
    on<DragEvent>(root, "dragstart", (e) => e.preventDefault())
    on<MouseEvent>(
      root,
      "click",
      (e) => {
        if (!from || e.detail === 0 || Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) return
        e.preventDefault()
        e.stopPropagation()
      },
      { capture: true },
    )
    on<PointerEvent>(root, "pointerleave", () => {
      if (this.ghost || this.ptr.down) return
      this.leave()
      this.wake(5)
    })
  }

  /** The unseen hand: once across, a little lower the second time. */
  private haunt() {
    if (!this.ghost) {
      if (!this.hints || !this.o.hint || !this.o.interactive || this.still || this.wave || this.ptr.on || this.clock < this.hintAt) return
      this.ghost = { from: this.clock, k: 2 - this.hints }
      this.hints--
    }
    const { from, k } = this.ghost
    const t = (this.clock - from) / 1.7
    const e = t * t * (3 - 2 * t)
    const x = this.W * (0.5 + (k % 2 ? -1 : 1) * (e - 0.5) * 1.16)
    const y = this.H * ((k % 2 ? 0.64 : 0.36) + 0.12 * Math.sin(e * 7 + k))
    if (t >= 1) {
      this.leave()
      this.ghost = null
      this.hintAt = this.clock + 6
      // What it did is never kept, whatever `heal` says.
      this.healAt ||= this.clock + 1
    } else if (this.ptr.down) this.move(x, y)
    else this.press(x, y)
  }

  // --- time ----------------------------------------------------------------------------------------------------------

  /** Draw again, and keep the light moving for `seconds` more. */
  wake(seconds = 0) {
    this.until = Math.max(this.until, this.clock + seconds)
    this.dirty = true
    if (!this.seen) return
    awake.add(this)
    if (!raf) {
      before = 0
      raf = requestAnimationFrame(tick)
    }
  }

  /** One frame. False when there is nothing left to do. */
  frame(gap: number): boolean {
    this.changed = false
    if (!this.seen) return false
    if (!this.look) this.dress()
    const [w, h] = [this.root.clientWidth, this.root.clientHeight]
    if (!w || !h) return false
    const s = getStage()
    if (s === "lost") return false
    try {
      if (s !== "none" && !s.ready()) return true
    } catch {
      stage = "none"
    }
    if (!this.shown) {
      this.build()
      this.shown = true
      this.root.dataset.state = "ready"
      this.hintAt = this.clock + 3.4
      if (!this.o.covered && !this.still) this.turnAll((i) => this.rest(i), { speed: 1300 })
      this.wake(12)
    } else if (w !== this.w || h !== this.h) this.build()

    const dt = Math.min(0.1, gap / 1000)
    this.pace(gap)
    this.clock += dt
    this.haunt()
    if (this.healAt && this.clock > this.healAt && !this.ptr.down && !this.wave) {
      this.healAt = 0
      this.sweep((i) => this.on[i] !== this.rest(i) && this.turn(i, this.rest(i)), { speed: 1300, from: [this.ptr.x, this.ptr.y], rough: 0.2 })
    }
    if (this.wave) {
      const { at, fn, end } = this.wave
      for (let i = 0; i < this.n; i++)
        if (at[i] >= 0 && at[i] <= this.clock) {
          at[i] = -1
          fn(i)
        }
      if (this.clock > end) this.wave = null
    }
    const moving = this.spring(dt)
    const pending = Boolean(this.wave || this.ghost || this.healAt || (this.hints && this.o.hint && this.o.interactive && !this.still && !this.ptr.on))
    const lively = !this.still && (pending || this.ptr.on || this.clock < this.until)
    this.flow += ((lively ? 1 : 0) - this.flow) * (1 - Math.exp(-dt * (lively ? 3 : 1.1)))
    if (!lively && this.flow < 0.015) this.flow = 0
    this.drift += dt * this.flow
    this.tell()
    this.changed = this.dirty || moving || this.flow > 0
    this.dirty = false
    if (this.changed && (s === "none" || stage === "none")) this.drawFlat()
    // A mouse resting on the cloth doesn't keep it drawing for ever.
    if (this.ptr.on && !this.ptr.down && !this.ghost && this.clock > this.until + 6) this.leave()
    return this.changed || pending
  }

  private spring(dt: number) {
    const { ang, vel, lie, rnd } = this
    const steps = Math.max(1, Math.ceil(dt / 0.008))
    const h = dt / steps
    let moving = false
    for (let i = 0; i < this.n; i++) {
      const g = lie[i]
      let a = ang[i]
      let v = vel[i]
      if (a === g && v === 0) continue
      moving = true
      const k = 150 + 70 * rnd[i * 4 + 3]
      for (let s = 0; s < steps; s++) {
        v += (k * (g - a) - 9.5 * v) * h
        a += v * h
        if (a > 1) [a, v] = [1, -Math.abs(v) * 0.32]
        else if (a < 0) [a, v] = [0, Math.abs(v) * 0.32]
      }
      if (Math.abs(g - a) < 0.002 && Math.abs(v) < 0.05) [a, v] = [g, 0]
      ang[i] = a
      vel[i] = v
    }
    const p = this.ptr
    const follow = 1 - Math.exp(-dt * 16)
    if (p.on) {
      if (p.dent < 0.5) [p.sx, p.sy] = [p.x, p.y]
      p.sx += (p.x - p.sx) * follow
      p.sy += (p.y - p.sy) * follow
    }
    const want = !p.on || this.still ? 0 : p.down ? 30 : 13
    if (Math.abs(want - p.dent) > 0.05) {
      p.dent += (want - p.dent) * (1 - Math.exp(-dt * 9))
      moving = true
    } else p.dent = want
    return moving
  }

  /** A slow machine gets fewer pixels, not fewer frames. */
  private pace(gap: number) {
    if (this.clock < 3.5 || gap > 250 || stage === "none") return
    const s = this.slow
    s.sum += gap
    if (++s.n < 50) return
    s.bad = s.n / s.sum < 0.045 ? s.bad + 1 : 0
    s.sum = s.n = 0
    if (s.bad >= 2 && this.quality > 0.6 && this.dpr > 0.9) {
      this.quality *= 0.85
      s.bad = 0
      this.scale()
    }
  }

  // --- drawing -------------------------------------------------------------------------------------------------------

  get pixels(): [number, number] {
    return [this.canvas.width, this.canvas.height]
  }

  copy(sheet: HTMLCanvasElement, y: number) {
    const [w, h] = this.pixels
    this.ctx?.drawImage(sheet, 0, y, w, h, 0, 0, w, h)
  }

  private dropGpu() {
    const g = this.gpu
    this.gpu = null
    if (!g || g.stage !== stage) return
    g.stage.gl.deleteVertexArray(g.vao)
    for (const b of g.buffers) g.stage.gl.deleteBuffer(b)
  }

  private upload(s: Stage) {
    if (this.gpu?.stage === s) return this.gpu
    const { gl } = s
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    const at = (loc: number, b: WebGLBuffer | null, n: number, type: number, norm: boolean, each: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, n, type, norm, 0, 0)
      gl.vertexAttribDivisor(loc, each)
    }
    const [pos, rnd] = [s.buffer(this.pos), s.buffer(this.rnd)]
    const [ang, ca, cb] = [this.ang, this.ca, this.cb].map((d) => s.buffer(d, gl.DYNAMIC_DRAW))
    at(0, s.fan, 2, gl.FLOAT, false, 0)
    at(1, pos, 2, gl.FLOAT, false, 1)
    at(2, rnd, 4, gl.FLOAT, false, 1)
    at(3, ang, 1, gl.FLOAT, false, 1)
    at(4, ca, 4, gl.UNSIGNED_BYTE, true, 1)
    at(5, cb, 4, gl.UNSIGNED_BYTE, true, 1)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, s.fanIndex)
    gl.bindVertexArray(null)
    return (this.gpu = { stage: s, vao, buffers: [pos, rnd, ang, ca, cb], ang, ca, cb })
  }

  /** Draw the cloth on the sheet, `y` pixels from its bottom. */
  draw(s: Stage, y: number) {
    const { look, ptr, W, H } = this
    if (!look) return
    const { gl, program: P } = s
    const g = this.upload(s)
    const [pw, ph] = this.pixels
    // Sequins of a few pixels don't need sixteen sides.
    const seg = R * this.z * this.dpr < 5 ? SEG / 2 : SEG
    const T = s.targets(pw, ph, this.dpr > 1.2 ? 2 : 4)
    const folds = s.heights(this.cols, this.rows)
    const flat = look.finish.flat ? 1 : 0
    const linear = (c: Rgb, k = 1, add = 0) => c.map((v) => (v / 255) ** 2.2 * k + add)

    gl.bindBuffer(gl.ARRAY_BUFFER, g.ang)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ang)
    if (this.recolor) {
      gl.bindBuffer(gl.ARRAY_BUFFER, g.ca)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.ca)
      gl.bindBuffer(gl.ARRAY_BUFFER, g.cb)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.cb)
      this.recolor = false
    }

    const bind = ({ p, u }: Program) => {
      gl.useProgram(p)
      gl.uniform1f(u.uT, this.drift + 3)
      gl.uniform1f(u.uFold, W < 700 ? 0.72 : 1)
      gl.uniform1f(u.uCam, CAM)
      gl.uniform2f(u.uR, W, H)
      gl.uniform4f(u.uP, ptr.sx, -ptr.sy, ptr.dent, 64)
      return u
    }

    // the folds, one texel per sequin
    let u = bind(P.folds)
    gl.uniform4f(u.uGrid, CX, RP, this.ox, this.oy)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, folds.f)
    gl.viewport(0, 0, this.cols, this.rows)
    gl.bindVertexArray(s.quad)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    // the cloth and the sequins
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.frame)
    gl.viewport(0, 0, pw, ph)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    u = bind(P.base)
    gl.uniform3fv(u.uBase, flat ? linear(look.ink) : linear(look.front, 0.24, 0.004))
    gl.bindVertexArray(s.grid)
    gl.drawArrays(gl.TRIANGLES, 0, GRID[0] * GRID[1] * 6)
    u = bind(P.disc)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, s.room)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, folds.t)
    gl.uniform1i(u.uFolds, 0)
    gl.uniform1i(u.uRoom, 1)
    gl.uniform1i(u.uCols, this.cols)
    gl.uniform1f(u.uHalf, Math.PI / seg)
    gl.uniform1f(u.uS, R)
    const all = [...this.finishes, PRINT]
    gl.uniform4fv(
      u.uMat,
      all.flatMap((f) => [f.shape, f.metal, f.flat ? 1 : 0, f.scale]),
    )
    gl.uniform4fv(
      u.uFin,
      all.flatMap((f) => [f.cup, Math.min(f.facets, seg), f.rough, f.glint]),
    )
    gl.uniform3f(u.uLamp, ptr.on ? ptr.sx : W * (0.5 + 0.42 * Math.sin(this.drift * 0.37)), ptr.on ? 60 - ptr.sy : -H * 0.3, 300)
    gl.uniform2f(u.uNb, CX / 2 / R, RP / R)
    gl.uniform3fv(u.uInk, linear(look.ink))
    gl.bindVertexArray(g.vao)
    gl.drawElementsInstanced(gl.TRIANGLES, seg * 3, gl.UNSIGNED_BYTE, seg === SEG ? 0 : SEG * 3, this.n)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.frame)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.pic.f)
    gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT, gl.NEAREST)

    // what is brighter than white: a glow, and small stars on the strongest glints
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(s.quad)
    const pass = ({ p, u: v }: Program, from: Tex[], to: Tex | null, dx: number, dy: number, floor?: number) => {
      gl.useProgram(p)
      gl.bindFramebuffer(gl.FRAMEBUFFER, to?.f ?? null)
      gl.viewport(0, to ? 0 : y, to?.w ?? pw, to?.h ?? ph)
      from.forEach((t, i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, t.t)
      })
      gl.uniform1i(v.t, 0)
      gl.uniform2f(v.px, dx, dy)
      if (floor !== undefined) gl.uniform1f(v.th, floor)
      if (!to) {
        ;["b1", "b2", "s1", "s2"].forEach((name, i) => gl.uniform1i(v[name], i + 1))
        gl.uniform1f(v.uBloom, flat ? 0 : look.bloom)
        gl.uniform1f(v.uFlat, flat)
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (!flat) {
      pass(P.down, [T.pic], T.b, 1 / pw, 1 / ph, 1.05)
      pass(P.down, [T.b], T.d, 0.75 / T.b.w, 0.75 / T.b.h, 0)
      pass(P.star, [T.b], T.s, 1.1 / T.b.w, 0)
      pass(P.star, [T.b], T.v, 0, 1.1 / T.b.h)
      pass(P.blur, [T.b], T.b2, 1 / T.b.w, 0)
      pass(P.blur, [T.b2], T.b, 0, 1 / T.b.h)
      pass(P.blur, [T.d], T.d2, 1.3 / T.d.w, 0)
      pass(P.blur, [T.d2], T.d, 0, 1.3 / T.d.h)
    }
    pass(P.final, [T.pic, T.b, T.d, T.s, T.v], null, 0, 0)
    gl.activeTexture(gl.TEXTURE0)
  }

  /** Without WebGL 2: the same sequins, drawn flat with a little of the folds' light. */
  private drawFlat() {
    const { ctx: x, look } = this
    if (!x || !look) return
    const k = this.dpr * this.z
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.fillStyle = `rgb(${look.front.map((v) => v * 0.45).join(" ")})`
    x.fillRect(0, 0, this.canvas.width, this.canvas.height)
    x.setTransform(k, 0, 0, k, 0, 0)
    for (let i = this.n - 1; i >= 0; i--) {
      const [px, py] = [this.pos[i * 2], this.pos[i * 2 + 1] + R * 0.84]
      const c = this.ang[i] > 0.5 ? this.cb : this.ca
      const light = 0.86 + 0.16 * Math.sin((px * 0.86 - py * 0.51) / 196 + this.drift * 0.3) + 0.14 * (this.rnd[i * 4 + 3] - 0.5)
      const open = Math.max(0.12, Math.abs(Math.cos(this.ang[i] * Math.PI)))
      const tone = (m: number) => `rgb(${Math.min(255, c[i * 4] * m)} ${Math.min(255, c[i * 4 + 1] * m)} ${Math.min(255, c[i * 4 + 2] * m)})`
      x.fillStyle = tone(light * 0.7)
      x.beginPath()
      x.ellipse(px, py, R, R * open, 0, 0, 7)
      x.fill()
      x.fillStyle = tone(light)
      x.beginPath()
      x.ellipse(px, py - 0.7, R * 0.88, R * 0.88 * open, 0, 0, 7)
      x.fill()
    }
  }
}

/** How much to add to the letters' strokes (px) so that the thin parts of a serif still catch a row of sequins. */
function thicken(d: Uint8ClampedArray, w: number, h: number, r: number) {
  const thin = (runs: number[]) => (runs.length ? runs.sort((a, b) => a - b)[Math.floor(runs.length * 0.22)] : Infinity)
  const scan = (outer: number, inner: number, at: (a: number, b: number) => number) => {
    const runs: number[] = []
    for (let a = 0; a < outer; a += 3)
      for (let b = 0, run = 0; b <= inner; b++) {
        if (b < inner && d[at(a, b) * 4 + 3] > 127) run++
        else {
          if (run > 1) runs.push(run)
          run = 0
        }
      }
    return thin(runs)
  }
  return Math.max(0, r * 3 - scan(h, w, (y, x) => y * w + x), r * 2.3 - scan(w, h, (x, y) => y * w + x))
}

export function FlipSequins({
  text,
  as: Tag = "span",
  image,
  alt,
  focus,
  covered = false,
  onUncover,
  coverLabel = "Show what is under the sequins",
  colors,
  size,
  heal,
  hint = true,
  interactive = true,
  className,
  style,
}: FlipSequinsProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const cloth = useRef<Cloth | null>(null)
  // Opened from the keyboard, until `covered` changes.
  const [opened, setOpened] = useState(false)
  const [was, setWas] = useState(covered)
  if (was !== covered) {
    setWas(covered)
    setOpened(false)
  }
  const hidden = covered && !opened
  // It keeps announcing what comes up after it has been uncovered.
  const [live] = useState(covered)
  const virtual = useRef(false)

  useEffect(() => {
    if (!root.current || !canvas.current || !label.current) return
    const c = new Cloth(root.current, canvas.current, label.current)
    cloth.current = c
    return () => {
      cloth.current = null
      c.dispose()
    }
  }, [])
  useEffect(() => {
    cloth.current?.set({ text, image, focus, covered: hidden, onUncover, colors, size, heal: heal ?? 4.5, hint, interactive })
  })

  return (
    <div
      ref={root}
      data-slot="flip-sequins"
      className={cn("relative isolate block h-80 w-full touch-pan-y overflow-hidden bg-muted select-none", interactive && "cursor-grab active:cursor-grabbing", className)}
      style={style}
    >
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full opacity-0 transition-opacity duration-300 in-data-[state=ready]:opacity-100" />
      {/* Never read or seen: it wears the theme's heading face, for the cloth to copy. */}
      <span
        ref={label}
        aria-hidden="true"
        className="invisible absolute"
        style={{ fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }}
      />
      <div aria-live={live ? "polite" : undefined} className="sr-only">
        {hidden ? null : image ? alt ? <span role="img" aria-label={alt} /> : null : text ? <Tag>{text}</Tag> : null}
      </div>
      {hidden && interactive ? (
        <button
          type="button"
          aria-label={coverLabel}
          // A click that comes with a stroke is the hand on the cloth. One without is a key or a screen reader, whose
          // taps have no size or no pressure.
          onPointerDown={(e) => {
            virtual.current = (e.width === 0 && e.height === 0) || (e.width === 1 && e.height === 1 && e.pressure === 0)
          }}
          onClick={(e) => {
            if (e.detail > 0 && !virtual.current) return
            setOpened(true)
            onUncover?.(1)
          }}
          className="absolute inset-0 cursor-[inherit] rounded-[inherit] outline-none focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-inset"
        />
      ) : null}
    </div>
  )
}
