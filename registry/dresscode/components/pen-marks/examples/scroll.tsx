"use client"

// A pinned section that marks itself up as you scroll through it, and rubs the marks out as you scroll back.
// useScrollProgress measures the tall outer section; the content inside stays put (sticky) while it is drawn.
import { FileText } from "lucide-react"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { Mark, PenMarks, useScrollProgress } from "@/registry/dresscode/components/pen-marks/ui/pen-marks"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }
const note = { ...display, fontWeight: 400 }

export default function PenMarksScroll() {
  const section = useRef<HTMLElement>(null)
  const progress = useScrollProgress(section)
  return (
    <section ref={section} className="relative h-[320svh] w-full motion-reduce:h-auto">
      <div className="sticky top-0 flex min-h-svh items-center motion-reduce:static">
        <PenMarks
          trigger="manual"
          progress={progress}
          className="mx-auto grid w-full max-w-5xl gap-6 px-1 py-6 sm:gap-8 sm:py-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12"
        >
          <div>
            <p className="mb-3 text-[13px] text-muted-foreground motion-reduce:hidden sm:mb-4 sm:text-sm">Scroll down to mark it up, and back up to rub it out.</p>
            <h2 className="text-balance leading-[1.04]" style={{ ...display, fontSize: "clamp(1.75rem, 4.6vw, 3.4rem)" }}>
              Most teams lose{" "}
              <Mark kind="circle" order={0} className="mx-2 whitespace-nowrap">
                a week
              </Mark>{" "}
              to every review.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
              Comments are spread over{" "}
              <Mark kind="underline" order={1} className="text-foreground">
                five tools
              </Mark>
              ,{" "}
              <Mark kind="highlight" order={2} className="text-foreground">
                nobody knows which version is final
              </Mark>
              , and the launch slips again.
            </p>
            <div className="mt-8 hidden pl-2 md:block">
              <Mark kind="box" order={6}>
                <Button size="lg">Try it on your next launch</Button>
              </Mark>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6">
            <div className="mb-4 hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <FileText className="size-4" /> Shared with the launch team
            </div>
            <div>
              <Mark kind="strike" order={3} className="text-muted-foreground">
                <del className="no-underline">launch-plan-v7-final-FINAL.docx</del>
              </Mark>
            </div>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:mt-2">
              <span id="pen-marks-scroll-doc" className="text-[22px] leading-tight sm:text-2xl" style={display}>
                Launch plan
              </span>
              <Mark kind="arrow" order={4} to="pen-marks-scroll-doc" className="ml-auto whitespace-nowrap text-lg italic text-primary" style={note}>
                one link, always current
              </Mark>
            </div>
            <ul className="mt-4 grid gap-2 pl-7 text-[15px] sm:mt-6 sm:gap-2.5">
              {["Every comment pinned to its sentence", "One place to approve", "Approved means approved"].map((x) => (
                <li key={x}>
                  <Mark kind="check" order={5}>
                    {x}
                  </Mark>
                </li>
              ))}
            </ul>
          </div>
          {/* On a phone the button comes after the card. */}
          <div className="pl-2 md:hidden">
            <Mark kind="box" order={6}>
              <Button size="lg">Try it on your next launch</Button>
            </Mark>
          </div>
        </PenMarks>
      </div>
    </section>
  )
}
