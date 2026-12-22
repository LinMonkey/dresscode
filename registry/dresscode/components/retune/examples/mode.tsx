"use client"

// Light and dark, with the static between them. The button needs nothing else: it reads and sets the `dark` class on
// <html>. With next-themes, give it `dark` and `onDarkChange`.
import { ClockIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { RetuneToggle } from "@/registry/dresscode/components/retune/ui/retune"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const QUEUE = [
  { title: "How a lighthouse keeps time", by: "Mara Oyelaran", minutes: 9 },
  { title: "The last typewriter repair shop", by: "Jonas Lindqvist", minutes: 12 },
  { title: "Bread, water, patience", by: "Priya Raman", minutes: 6 },
]

export default function RetuneMode() {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-4xl flex-col px-6 py-5 sm:px-10">
      <header className="flex items-center gap-2">
        <span className="mr-auto text-xl" style={display}>
          Longhand
        </span>
        <Button variant="ghost" className="max-sm:hidden">
          Library
        </Button>
        <Button variant="ghost" className="max-sm:hidden">
          Saved
        </Button>
        <RetuneToggle size="icon-lg" />
      </header>
      <div className="grid flex-1 items-center gap-8 py-8 md:grid-cols-[1.15fr_1fr]">
        <div>
          <Badge>Tonight&apos;s long read</Badge>
          <h2 className="mt-4 text-[clamp(2.2rem,5.4vw,3.6rem)] leading-[1.02] text-balance" style={display}>
            The street that sleeps in shifts
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">Bakers at three, buses at five, one cat at all hours. A night on a road that never quite closes.</p>
          <div className="mt-6 flex items-center gap-3">
            <Button size="lg">Keep reading</Button>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <ClockIcon className="size-4" /> 14 min left
            </span>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg" style={display}>
              Up next
            </CardTitle>
            <CardDescription>Three pieces, 27 minutes</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {QUEUE.map((q, i) => (
              <div key={q.title} className="grid gap-1.5">
                <span className="flex justify-between gap-4 font-medium">
                  {q.title} <span className="shrink-0 text-sm font-normal text-muted-foreground">{q.minutes} min</span>
                </span>
                <span className="text-sm text-muted-foreground">{q.by}</span>
                {i === 0 && <Progress value={35} aria-label="35 percent read" className="mt-1" />}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
