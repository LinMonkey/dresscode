"use client"

// A launch checklist that signs itself off as you scroll: each review gets its stamp, the last one turns the button
// on, and a big one lands on the release with a jolt. Scrolling back lifts them off again. useScrollProgress measures
// the tall outer section; the content inside stays put (sticky) while the stamps land.
import { useRef } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Stamp, useScrollProgress } from "@/registry/dresscode/components/stamp/ui/stamp"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

/** Each review, the stamp it gets, and how far down the page it lands. */
const REVIEWS = [
  { title: "Design review", who: "Ines, design", word: "Approved", tilt: -7, at: 0.1 },
  { title: "Legal", who: "Sam, counsel", word: "Cleared", tilt: 5, at: 0.24 },
  { title: "Security review", who: "Tom, platform", word: "Approved", tilt: -3, at: 0.38 },
  { title: "Pricing page", who: "Ada, growth", word: "Signed off", tilt: 8, at: 0.52 },
]
const READY = 0.6
const SHIPPED = 0.7

const JOLT: Keyframe[] = [
  { transform: "none" },
  { transform: "translate(-2px, 2px)", offset: 0.15 },
  { transform: "translate(2px, -1px)", offset: 0.35 },
  { transform: "translate(-1px, 1px)", offset: 0.55 },
  { transform: "translate(1px, 0)", offset: 0.75 },
  { transform: "none" },
]

export default function StampChecklist() {
  const section = useRef<HTMLElement>(null)
  const pinned = useRef<HTMLDivElement>(null)
  const progress = useScrollProgress(section)
  const done = REVIEWS.filter((r) => progress >= r.at).length
  const ready = progress >= READY
  const shipped = progress >= SHIPPED

  return (
    <section ref={section} className="relative h-[380svh] w-full motion-reduce:h-auto">
      <div ref={pinned} className="sticky top-0 flex min-h-svh flex-col justify-center overflow-hidden motion-reduce:static">
        <div className="mx-auto grid w-full max-w-6xl gap-x-16 gap-y-4 px-1 py-4 sm:gap-y-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="grid content-center gap-4 sm:gap-8">
            <div>
              <p className="mb-3 text-[13px] text-muted-foreground motion-reduce:hidden sm:mb-4 sm:text-sm">
                <span className="sm:hidden">Scroll to sign it off.</span>
                <span className="max-sm:hidden">Scroll down to sign it off, and back up to lift the stamps.</span> <span className="tabular-nums text-foreground">{done}</span> of{" "}
                {REVIEWS.length} signed off.
              </p>
              <h2 className="leading-[1.02]" style={{ ...display, fontSize: "clamp(1.75rem, 5.2vw, 4.6rem)" }}>
                Launch day, signed off.
              </h2>
              <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-muted-foreground max-sm:hidden">
                Four reviews stand between the new week view and your customers. Each one gets its stamp, and the last one turns the button on.
              </p>
            </div>

            <Card className="relative max-w-[560px] gap-0 overflow-visible p-4 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[13px] text-muted-foreground max-sm:hidden">Release</div>
                  <div className="text-2xl leading-tight sm:mt-1 sm:text-[28px]" style={display}>
                    The new week view
                  </div>
                  <div className="mt-1.5 text-sm text-muted-foreground max-sm:hidden">Goes to every workspace at once.</div>
                </div>
                <Badge variant={shipped ? "default" : "outline"} className="mt-1 shrink-0">
                  {shipped ? "Live" : ready ? "Ready" : `${REVIEWS.length - done} to go`}
                </Badge>
              </div>
              <div className="mt-4 flex items-center gap-3 sm:mt-6">
                <Button disabled={!ready} className="h-10 px-5">
                  {shipped ? "Launched" : "Launch"}
                </Button>
                <span className="text-[13px] text-muted-foreground">{ready ? "Every review is in." : "Waiting for the reviews."}</span>
              </div>
              <Stamp
                stamped={shipped}
                caption="Weekplan launch team"
                ring={["Weekplan", "Launch day"]}
                size={300}
                tilt={-9}
                delay={0.1}
                onLand={() => pinned.current?.animate(JOLT, { duration: 500, easing: "ease-out" })}
                className="top-[66%] left-[70%] max-sm:scale-[0.72]"
              >
                Shipped
              </Stamp>
            </Card>
          </div>

          <Card className="relative gap-0 self-center overflow-visible py-0">
            <div className="flex items-center justify-between px-5 pt-3 pb-2.5 sm:px-6 sm:pt-4 sm:pb-3">
              <span className="text-[15px] font-medium">Launch checklist</span>
              <span className="text-[13px] text-muted-foreground">Week view</span>
            </div>
            {REVIEWS.map((r) => {
              const on = progress >= r.at
              return (
                <div key={r.title} className="relative flex items-center gap-4 border-t px-5 py-2 sm:px-7 sm:py-6">
                  <Checkbox checked={on} readOnly aria-label={`${r.title} signed off`} />
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-medium sm:text-[17px]">{r.title}</div>
                    <div className="text-[13px] text-muted-foreground">
                      {r.who}
                      {/* On phones the stamp takes the right side, so the state moves under the name. */}
                      <span className="sm:hidden"> · {on ? "Signed off" : "Waiting"}</span>
                    </div>
                  </div>
                  <Badge variant={on ? "secondary" : "outline"} className="shrink-0 max-sm:hidden">
                    {on ? "Signed off" : "Waiting"}
                  </Badge>
                  <Stamp stamped={on} ring={["Weekplan", "Launch review"]} size={184} tilt={r.tilt} className="left-[62%] max-sm:left-[77%] max-sm:scale-[0.66]">
                    {r.word}
                  </Stamp>
                </div>
              )
            })}
          </Card>
        </div>
      </div>
    </section>
  )
}
