"use client"

// Retune (DressCode UI): change the theme, the mode or anything else on the page the way an old set changes the
// station. A torn edge of static crosses the screen; on one side of it is the page as it was, on the other the page as
// it will be. `retune(update)` runs your state change inside a View Transition, tears the new picture in along a moving
// edge, and draws the snow over it on one small WebGL canvas, tinted with the primary color before and after.
// Without View Transitions the snow fills the screen for a moment instead; with reduced motion the change just happens.
import { MoonIcon, SunIcon } from "lucide-react"
import * as React from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"

export type RetuneOptions = {
  /** The side the new page comes in from. */
  from?: "left" | "right"
  /** How long the crossing takes, in ms. */
  duration?: number
  /** How much static there is, from 0 (only the torn edge) to 1. */
  amount?: number
}

/** The edge is this many strips tall. */
const ROWS = 72
/** How often the tears change, per second. */
const RATE = 24
const NAME = "retune-static"
const CSS = `
::view-transition-group(root),::view-transition-image-pair(root),::view-transition-old(root),::view-transition-new(root){animation:none}
::view-transition-image-pair(root){isolation:auto}
::view-transition-old(root),::view-transition-new(root){mix-blend-mode:normal;opacity:1}
::view-transition-new(root){clip-path:inset(0 0 0 100%)}
::view-transition-group(${NAME}){animation:none;z-index:2147483647}
::view-transition-new(${NAME}){animation:none;opacity:1}
::view-transition-old(${NAME}){display:none}`

const fract = (x: number) => x - Math.floor(x)
const hash = (a: number, b: number) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453)
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)

/** The edge at step `k` of `steps`: where each strip is cut, as a share of the width, from the top down. */
function edgeAt(k: number, steps: number, from: "left" | "right") {
  const p = ease(k / steps)
  const time = k / RATE
  const reach = 0.2
  const swing = Math.min(1, Math.sin(Math.PI * p) * 1.6 + 0.25)
  return Float32Array.from({ length: ROWS }, (_, r) => {
    const y = r / ROWS
    const wave = 0.042 * Math.sin(y * 8.5 + time * 6.5) * (1 + 0.5 * Math.sin(y * 3 - time * 2)) + 0.012 * Math.sin(y * 41 - time * 19)
    const tear = (hash(r, k) - 0.5) ** 3 * 0.6
    const jump = hash(r >> 2, k + 7) > 0.84 ? (hash(r >> 2, k + 3) - 0.5) * 0.2 : 0
    const x = 1 + reach - p * (1 + 2 * reach) + swing * (wave + tear + jump)
    return from === "right" ? x : 1 - x
  })
}

/** The part of the page on the new side of an edge. */
function clipOf(edge: Float32Array, from: "left" | "right") {
  const far = from === "right" ? "101%" : "-1%"
  const points = Array.from(edge, (x, r) => `${(x * 100).toFixed(2)}% ${((r / ROWS) * 100).toFixed(2)}%,${(x * 100).toFixed(2)}% ${(((r + 1) / ROWS) * 100).toFixed(2)}%`)
  return `polygon(${points.join(",")},${far} 100%,${far} 0%)`
}

const VERTEX = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FRAGMENT = `#version 300 es
precision highp float;uniform sampler2D rows;uniform vec2 res;uniform float t,amp,cut,grain;uniform vec3 was,now,ink,paper;out vec4 color;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
  vec2 px=floor(gl_FragCoord.xy/grain),q=gl_FragCoord.xy/res;float f=floor(t*30.);
  float d=q.x-texture(rows,vec2(.5,1.-q.y)).r,line=h(vec2(px.y,f)),lump=h(vec2(floor(px.y/6.),f+3.));
  // each line is smeared to the right by its own length, like a weak signal
  float len=1.+floor(14.*pow(line,5.)+3.*lump*lump);vec2 g=vec2(floor((px.x+floor(line*37.))/len),px.y);
  float a=h(g+f*17.13),b=h(g.yx+f*9.71+4.),core=exp(-pow(d/.03,2.)),wide=exp(-abs(d)/.05)*(.2+.8*lump),far=exp(-abs(d)/.16)*pow(line,9.);
  float some=cut>0.?(core*1.08+wide*.6+far*.6)*smoothstep(0.,.14,amp)+amp*(.007+.16*step(.994,lump)*line):amp*(.05+.97*amp*amp*amp);
  if(a>some)discard;
  vec3 c=b<.4?ink:b<.8?paper:b<.9?was:now;float o=mix(.74,1.,core);color=vec4(c*o,o);
}`

type Snow = {
  canvas: HTMLCanvasElement
  draw: (o: { edge: Float32Array | null; time: number; amp: number; was: number[]; now: number[]; ink: number[]; paper: number[]; grain: number }) => void
}

let made: Snow | null | undefined
/** One canvas for the whole page, made the first time and kept. */
function snow(): Snow | null {
  if (made !== undefined) return made
  const canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.dataset.slot = "retune-static"
  canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;pointer-events:none;image-rendering:pixelated;view-transition-name:${NAME}`
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return (made = null)
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.bindAttribLocation(program, 0, "p")
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return (made = null)
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST)
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const place = { res: at("res"), t: at("t"), amp: at("amp"), cut: at("cut"), grain: at("grain"), was: at("was"), now: at("now"), ink: at("ink"), paper: at("paper") }
  const none = new Float32Array(ROWS).fill(2)
  return (made = {
    canvas,
    draw({ edge, time, amp, was, now, ink, paper, grain }) {
      const w = Math.ceil(innerWidth / 2)
      const h = Math.ceil(innerHeight / 2)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, ROWS, 0, gl.RED, gl.FLOAT, edge ?? none)
      gl.uniform2f(place.res, w, h)
      gl.uniform1f(place.t, time)
      gl.uniform1f(place.amp, amp)
      gl.uniform1f(place.cut, edge ? 1 : 0)
      gl.uniform1f(place.grain, grain)
      gl.uniform3fv(place.was, was)
      gl.uniform3fv(place.now, now)
      gl.uniform3fv(place.ink, ink)
      gl.uniform3fv(place.paper, paper)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  })
}

/** Reads the theme's colors as they are right now, whatever notation they are written in. */
function colors() {
  const css = getComputedStyle(document.documentElement)
  const dot = document.createElement("canvas")
  dot.width = dot.height = 1
  const g = dot.getContext("2d", { willReadFrequently: true })
  const read = (name: string, fallback: string) => {
    if (!g) return [0.5, 0.5, 0.5]
    g.fillStyle = fallback
    g.fillStyle = css.getPropertyValue(name).trim() || fallback
    g.fillRect(0, 0, 1, 1)
    return [...g.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((x) => x / 255)
  }
  const light = (c: number[]) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11
  const pair = [read("--background", "#fff"), read("--foreground", "#111")].sort((a, b) => light(a) - light(b))
  return { primary: read("--primary", "#111"), ink: pair[0], paper: pair[1], grain: parseFloat(css.getPropertyValue("--dc-bw")) >= 2 ? 2 : 1 }
}

let running: { skipTransition: () => void } | null = null

/**
 * Runs `update` with the static crossing the page. Whatever state it sets is on the new side of the edge, so it works
 * for a theme, a color, a tab or a whole screen. Resolves once the page is still again.
 */
export async function retune(update: () => void, { from = "right", duration = 900, amount = 1 }: RetuneOptions = {}) {
  const apply = () => flushSync(update)
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible") return apply()
  running?.skipTransition()
  const layer = amount > 0 ? snow() : null
  const old = colors()
  let next = old
  const change = () => {
    apply()
    next = colors()
  }
  const paint = (edge: Float32Array | null, time: number, amp: number) =>
    layer?.draw({ edge, time, amp: amp * clamp(amount), was: old.primary, now: next.primary, ink: next.ink, paper: next.paper, grain: next.grain })

  if (!document.startViewTransition) {
    // The snow comes up until it covers the page, the page changes behind it, and it goes again.
    if (!layer) return change()
    document.body.appendChild(layer.canvas)
    let done = false
    await new Promise<void>((resolve) => {
      const start = performance.now()
      const frame = (now: number) => {
        const p = clamp((now - start) / duration)
        if (p >= 0.45 && !done) {
          done = true
          change()
        }
        paint(null, p * (duration / 1000), p < 0.45 ? p / 0.4 : (1 - p) / 0.5)
        if (p < 1) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
    layer.canvas.remove()
    return
  }

  const style = document.createElement("style")
  style.textContent = CSS
  document.head.appendChild(style)
  const steps = Math.max(6, Math.round((duration / 1000) * RATE))
  const edges = Array.from({ length: steps + 1 }, (_, k) => edgeAt(k, steps, from))
  const transition = document.startViewTransition(() => {
    change()
    if (layer) {
      paint(edges[0], 0, 0)
      document.body.appendChild(layer.canvas)
    }
  })
  running = transition
  let raf = 0
  transition.ready
    .then(() => {
      const wipe = document.documentElement.animate({ clipPath: edges.map((e) => clipOf(e, from)) }, { duration, pseudoElement: "::view-transition-new(root)", fill: "both" })
      const edge = new Float32Array(ROWS)
      const frame = () => {
        const p = clamp(Number(wipe.currentTime ?? 0) / duration)
        const k = Math.min(steps - 1, Math.floor(p * steps))
        const rest = p * steps - k
        for (let r = 0; r < ROWS; r++) edge[r] = edges[k][r] + (edges[k + 1][r] - edges[k][r]) * rest
        paint(edge, p * (duration / 1000), Math.sin(Math.PI * ease(p)) ** 0.6)
        if (p < 1) raf = requestAnimationFrame(frame)
      }
      frame()
    })
    .catch(() => {})
  await transition.finished.catch(() => {})
  cancelAnimationFrame(raf)
  style.remove()
  if (running === transition) {
    running = null
    layer?.canvas.remove()
  }
}

type RetuneToggleProps = Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> &
  RetuneOptions & {
    /** Whether the page is dark now. Leave it out and the button reads and sets the `dark` class on <html> itself. */
    dark?: boolean
    /** Called with the mode to change to, for next-themes or your own state. */
    onDarkChange?: (dark: boolean) => void
  }

/** The light and dark mode button, with the static between the two. */
export function RetuneToggle({ dark, onDarkChange, from, duration, amount, variant = "outline", size = "icon", ...props }: RetuneToggleProps) {
  // The canvas and its shader are made while nothing else is going on, so the first click does not wait for them.
  React.useEffect(() => {
    const id = window.setTimeout(snow, 1200)
    return () => window.clearTimeout(id)
  }, [])
  const flip = () => {
    const root = document.documentElement
    const next = !(dark ?? root.classList.contains("dark"))
    void retune(
      () => {
        if (onDarkChange) return onDarkChange(next)
        root.classList.toggle("dark", next)
        root.style.colorScheme = next ? "dark" : "light"
      },
      { from: from ?? (next ? "right" : "left"), duration, amount },
    )
  }
  return (
    <Button data-slot="retune-toggle" variant={variant} size={size} aria-label="Switch between light and dark" {...props} onClick={flip}>
      <SunIcon className="dark:hidden" />
      <MoonIcon className="hidden dark:block" />
    </Button>
  )
}
