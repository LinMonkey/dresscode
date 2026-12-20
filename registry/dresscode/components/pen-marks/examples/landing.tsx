"use client"

// A landing page's first screen, marked up once it comes into view: the key word circled, the promise highlighted,
// the detail underlined, the old price struck out with a note and an arrow to the new one, the list ticked and the
// button boxed. "Draw again" replays it.
import { Check, RotateCcw } from "lucide-react"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { Mark, PenMarks, type PenMarksHandle } from "@/registry/dresscode/components/pen-marks/ui/pen-marks"

// The theme's display face where there is one (a DressCode theme), the page's own font elsewhere.
const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

export default function PenMarksLanding() {
  const marks = useRef<PenMarksHandle>(null)
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <Button variant="ghost" size="sm" className="absolute -top-1 right-0 z-10" onClick={() => marks.current?.replay()}>
        <RotateCcw /> Draw again
      </Button>
      <PenMarks ref={marks} className="grid gap-10 pt-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-14">
        <div>
          <h2 className="text-balance leading-[1.02]" style={{ ...display, fontSize: "clamp(2.25rem, 5.4vw, 3.75rem)" }}>
            Write it once.{" "}
            <Mark kind="circle" order={0} className="mx-2">
              Everyone
            </Mark>{" "}
            reads the same page.
          </h2>
          <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Fieldnote turns the doc your team already writes into{" "}
            <Mark kind="highlight" order={1} className="text-foreground">
              the one page people actually open
            </Mark>
            . Comments sit{" "}
            <Mark kind="underline" order={2} className="text-foreground">
              next to the sentence they are about
            </Mark>
            , not in a thread nobody finds.
          </p>
        </div>
        <div className="grid content-start gap-7">
          <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[15px] font-medium">Team</span>
              <span className="text-sm text-muted-foreground">per seat, monthly</span>
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-3">
              <Mark kind="strike" order={3} className="text-[22px] text-muted-foreground tabular-nums">
                <del className="no-underline">$24</del>
              </Mark>
              <span id="pen-marks-landing-price" className="text-[44px] leading-none tabular-nums" style={display}>
                $18
              </span>
              <Mark
                kind="arrow"
                order={4}
                to="pen-marks-landing-price"
                className="ml-auto self-start whitespace-nowrap pt-1 text-lg italic"
                style={{ ...display, fontWeight: 400 }}
              >
                first three months
              </Mark>
            </div>
            <ul className="mt-5 grid gap-2.5 pl-7 text-[15px]">
              {["Works offline", "Exports to PDF", "Single sign-on"].map((x) => (
                <li key={x}>
                  <Mark kind="check" order={5}>
                    {x}
                  </Mark>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex justify-end pr-2">
            <Mark kind="box" order={6}>
              <Button size="lg">
                <Check /> Start writing
              </Button>
            </Mark>
          </div>
        </div>
      </PenMarks>
    </div>
  )
}
