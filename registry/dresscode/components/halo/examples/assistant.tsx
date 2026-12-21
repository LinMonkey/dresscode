"use client"

// An AI answer that wears the halo while it is being written, and lets it fade when the answer is done: the light
// says "working" without a spinner. The first answer starts once the card is in view; ask again to watch it come back.
import { Sparkles } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Halo } from "@/registry/dresscode/components/halo/ui/halo"

const ANSWER =
  "For eight people, Team is the better fit: shared projects, roles for who can publish, and one invoice for everyone. Pro is billed per person, so it suits you when one or two people do the shipping."
const WORDS = ANSWER.split(" ")

export default function HaloAssistant() {
  const card = useRef<HTMLDivElement>(null)
  const [question, setQuestion] = useState("Which plan fits a team of eight?")
  const [run, setRun] = useState(0)
  const [seen, setSeen] = useState(false)
  const [shown, setShown] = useState(0)
  const writing = shown < WORDS.length

  // The first answer waits until most of the card is on screen.
  useEffect(() => {
    const el = card.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!seen || shown >= WORDS.length) return
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 1100 : 90)
    return () => clearTimeout(t)
  }, [seen, shown, run])

  const ask = () => {
    setShown(0)
    setRun((r) => r + 1)
  }

  return (
    <div className="mx-auto grid w-full max-w-xl gap-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ask()
        }}
      >
        <Input value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Your question" />
        <Button type="submit" disabled={writing}>
          Ask
        </Button>
      </form>
      <Card ref={card} className="relative min-h-44 gap-3 overflow-visible p-5" aria-busy={writing}>
        <Halo active={writing} />
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="size-4 text-primary" aria-hidden />
          {writing ? "Writing the answer" : "Answer"}
        </div>
        <p className="text-[15px] leading-relaxed" aria-live="polite">
          {WORDS.slice(0, shown).join(" ")}
          {writing && shown > 0 ? <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse rounded-sm bg-primary align-baseline" aria-hidden /> : null}
        </p>
        {shown === 0 ? <p className="text-sm text-muted-foreground">Reading the plans…</p> : null}
      </Card>
    </div>
  )
}
