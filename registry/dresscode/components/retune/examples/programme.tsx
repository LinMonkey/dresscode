"use client"

// Not only for colors: any state can change behind the static. Here it is a cinema's evening, one film per screen;
// Next comes in from the right and Back from the left.
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { retune } from "@/registry/dresscode/components/retune/ui/retune"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const FILMS = [
  {
    time: "18:15",
    title: "The Glass Orchard",
    line: "Two sisters inherit a greenhouse and one very old grudge.",
    room: "Room 1",
    left: "31 seats left",
    page: "var(--dc-band, var(--foreground))",
    ink: "var(--dc-band-fg, var(--background))",
  },
  {
    time: "19:40",
    title: "Kilometre Zero",
    line: "A postman, a flat tyre and the longest shortcut in Portugal.",
    room: "Room 2",
    left: "12 seats left",
    page: "var(--dc-highlight, var(--secondary))",
    ink: "var(--dc-highlight-fg, var(--secondary-foreground))",
  },
  {
    time: "21:05",
    title: "Low Tide, High Heels",
    line: "A drag night on a sandbank, with four hours until the sea is back.",
    room: "Room 1",
    left: "Nearly full",
    page: "var(--dc-primary, var(--primary))",
    ink: "var(--dc-primary-fg, var(--primary-foreground))",
  },
  {
    time: "23:30",
    title: "Nobody Feeds the Moon",
    line: "Midnight show. Bring a jumper, the heating goes off at ten.",
    room: "Room 3",
    left: "40 seats left",
    page: "var(--dc-page, var(--background))",
    ink: "var(--dc-ink, var(--foreground))",
  },
]

export default function RetuneProgramme() {
  const [i, setI] = useState(0)
  const film = FILMS[i]
  const go = (d: 1 | -1) => void retune(() => setI((x) => (x + d + FILMS.length) % FILMS.length), { from: d > 0 ? "right" : "left" })
  return (
    <div className="flex min-h-svh flex-col justify-between gap-8 p-6 sm:p-10" style={{ background: film.page, color: film.ink }}>
      <div className="flex items-start justify-between gap-4">
        <span className="text-xl" style={display}>
          Rialto
        </span>
        <span className="text-right text-sm">
          Friday
          <br />
          {i + 1} of {FILMS.length}
        </span>
      </div>
      <div aria-live="polite">
        <p className="text-[clamp(4.5rem,21vw,13rem)] leading-[0.8] tabular-nums" style={display}>
          {film.time}
        </p>
        <h2 className="mt-6 text-[clamp(1.8rem,4.6vw,3rem)] leading-none text-balance" style={display}>
          {film.title}
        </h2>
        <p className="mt-3 max-w-md leading-relaxed">{film.line}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="h-8 border-current px-3 text-sm text-current">
          {film.room}
        </Badge>
        <Badge variant="outline" className="h-8 border-current px-3 text-sm text-current">
          {film.left}
        </Badge>
        <span className="ml-auto flex gap-2">
          <Button
            variant="outline"
            size="icon-lg"
            className="size-11 border-current bg-transparent text-current hover:bg-current/15 hover:text-current dark:bg-transparent"
            aria-label="Earlier film"
            onClick={() => go(-1)}
          >
            <ChevronLeftIcon className="size-5" />
          </Button>
          <Button
            variant="outline"
            size="icon-lg"
            className="size-11 border-current bg-transparent text-current hover:bg-current/15 hover:text-current dark:bg-transparent"
            aria-label="Later film"
            onClick={() => go(1)}
          >
            <ChevronRightIcon className="size-5" />
          </Button>
        </span>
      </div>
    </div>
  )
}
