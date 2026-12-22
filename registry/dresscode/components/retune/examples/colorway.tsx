"use client"

// A product in four colors: picking one repaints the whole page, and the static covers the change. The colors belong to
// the product; the type, the corners and the controls to your theme.
import { useState, type CSSProperties } from "react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { retune } from "@/registry/dresscode/components/retune/ui/retune"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

/** The product's own colors: the page, the text on it (5:1 or better) and the shell. */
const COLORS = [
  { id: "tomato", name: "Tomato", page: "#c7321f", ink: "#fff1e3", shell: "#ffc98f" },
  { id: "forest", name: "Forest", page: "#12382b", ink: "#e9f2dc", shell: "#f2b84b" },
  { id: "butter", name: "Butter", page: "#f7d96b", ink: "#2a1e05", shell: "#c7321f" },
  { id: "fog", name: "Fog", page: "#dce3ea", ink: "#17202b", shell: "#2f55d4" },
]

function Speaker({ shell, hole }: { shell: string; hole: string }) {
  return (
    <svg viewBox="0 0 260 360" className="h-[min(46svh,22rem)] w-auto max-md:h-56" role="img" aria-label="A tall speaker with two cones">
      <ellipse cx="130" cy="345" rx="104" ry="11" fill="#000" opacity=".22" />
      <rect x="28" y="8" width="204" height="334" rx="26" fill={shell} />
      <path d="M206 8h0a26 26 0 0 1 26 26v282a26 26 0 0 1-26 26h-10V8z" fill="#000" opacity=".12" />
      {[
        [96, 46],
        [232, 78],
      ].map(([y, r]) => (
        <g key={y}>
          <circle cx="124" cy={y} r={r + 6} fill="#000" opacity=".18" />
          <circle cx="124" cy={y} r={r} fill={hole} />
          <circle cx="124" cy={y} r={r * 0.8} fill="none" stroke={shell} strokeWidth="2" opacity=".5" />
          <circle cx="124" cy={y} r={r * 0.36} fill={shell} />
          <circle cx={124 - r * 0.1} cy={y - r * 0.12} r={r * 0.14} fill="#fff" opacity=".45" />
        </g>
      ))}
    </svg>
  )
}

export default function RetuneColorway() {
  const [id, setId] = useState("tomato")
  const at = COLORS.findIndex((c) => c.id === id)
  const color = COLORS[at]
  const pick = (next: string) => {
    const to = COLORS.findIndex((c) => c.id === next)
    if (to < 0 || to === at) return
    void retune(() => setId(next), { from: to > at ? "right" : "left" })
  }
  return (
    <div className="grid min-h-svh place-items-center px-6 py-10" style={{ background: color.page, color: color.ink } as CSSProperties}>
      <div className="grid w-full max-w-4xl items-center gap-x-14 gap-y-8 md:grid-cols-[auto_1fr]">
        <div className="justify-self-center">
          <Speaker shell={color.shell} hole="color-mix(in oklab, #0b0b10 88%, currentColor)" />
        </div>
        <div>
          <h2 className="text-[clamp(2.6rem,7vw,5rem)] leading-[0.95] text-balance" style={display}>
            {color.name}
          </h2>
          <p className="mt-4 max-w-sm leading-relaxed">Two cones, one plug, four colors. Pick one and see it fill the room.</p>
          <ToggleGroup value={[id]} onValueChange={(v) => v[0] && pick(v[0])} spacing={2} className="mt-6" aria-label="Color">
            {COLORS.map((c) => (
              <ToggleGroupItem key={c.id} value={c.id} aria-label={c.name} className="size-11 min-w-0 rounded-full p-0 hover:bg-current/10 aria-pressed:bg-current/20">
                <i className="size-7 rounded-full border-2" style={{ background: c.page, borderColor: color.ink }} />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button size="lg" className="mt-7 h-11 px-5" style={{ background: color.ink, color: color.page }}>
            Add to bag
          </Button>
        </div>
      </div>
    </div>
  )
}
