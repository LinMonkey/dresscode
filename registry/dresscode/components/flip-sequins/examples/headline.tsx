"use client"

// A shop's opening screen: the headline is written in sequins, real text in the page (an h1), and the cloth is there
// to be stroked. The three edits below it change the words, and the whole cloth turns over to spell the new ones.
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FlipSequins } from "@/registry/dresscode/components/flip-sequins/ui/flip-sequins"

const EDITS = [
  { id: "party", label: "Party", words: "Dress up", line: "Forty pieces that catch the light, from the first drink to the last bus." },
  { id: "home", label: "At home", words: "Stay in", line: "Soft trousers, big sweaters and nothing with a zip." },
  { id: "gifts", label: "Gifts", words: "Give it", line: "Small things, wrapped the day you order them." },
]

export default function FlipSequinsHeadline() {
  const [id, setId] = useState("party")
  const edit = EDITS.find((e) => e.id === id) ?? EDITS[0]
  return (
    <section className="mx-auto w-full max-w-6xl">
      <FlipSequins as="h1" text={edit.words} className="h-[clamp(300px,56svh,560px)] rounded-[var(--dc-radius-card,var(--radius-xl))]" />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <p className="max-w-md text-lg text-muted-foreground" aria-live="polite">
          {edit.line}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={id} onValueChange={(v) => setId(String(v))}>
            <TabsList aria-label="Edit">
              {EDITS.map((e) => (
                <TabsTrigger key={e.id} value={e.id}>
                  {e.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button size="lg">Shop the edit</Button>
        </div>
      </div>
    </section>
  )
}
