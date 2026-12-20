"use client"

// An editor's pass over a draft: a phrase struck out, the point highlighted, a word circled, notes in the margin
// with arrows to what they are about, and a tick on the line that can stay. On a phone the notes drop under their
// paragraph and the arrows hook up into the text instead.
import { Mark, PenMarks } from "@/registry/dresscode/components/pen-marks/ui/pen-marks"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }
const note = { ...display, fontWeight: 400 }

export default function PenMarksReview() {
  return (
    <PenMarks className="mx-auto w-full max-w-3xl">
      <p className="text-sm text-muted-foreground">Draft 3, for Friday</p>
      <h2 className="mt-2 text-balance text-3xl leading-tight sm:text-4xl" style={display}>
        Why our onboarding emails stopped working
      </h2>
      <div className="mt-8 grid gap-x-10 gap-y-6 text-base leading-relaxed sm:grid-cols-[minmax(0,1fr)_10rem]">
        <p>
          We send six emails in the first week, and most people open the first one.{" "}
          <Mark kind="highlight" order={0}>
            <span id="pen-marks-review-drop">After the second, hardly anyone opens them, and they rarely come back.</span>
          </Mark>
        </p>
        <Mark kind="arrow" order={1} to="pen-marks-review-drop" className="self-end text-lg italic text-primary" style={note}>
          Lead with this
        </Mark>
        <p>
          The second email is{" "}
          <Mark kind="strike" order={2} className="text-muted-foreground">
            <del className="no-underline">a long and very detailed tour of every single feature</del>
          </Mark>{" "}
          a feature tour. It asks for no reply, no click and no next step. In short, it asks for{" "}
          <Mark kind="circle" order={3} className="mx-2">
            <span id="pen-marks-review-nothing">nothing</span>
          </Mark>
          .
        </p>
        <Mark kind="arrow" order={4} to="pen-marks-review-nothing" className="self-end text-lg italic text-primary" style={note}>
          Ask for one thing
        </Mark>
        <p className="pl-7">
          <Mark kind="check" order={5}>
            <Mark kind="underline" order={5}>
              Next week we test a two line email with one link
            </Mark>
          </Mark>{" "}
          against the one we send now.
        </p>
      </div>
    </PenMarks>
  )
}
