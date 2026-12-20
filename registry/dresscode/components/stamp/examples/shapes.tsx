"use client"

// The three shapes side by side, set with the shape prop: a ruled box, a rounded box and a seal with its ring text.
// Left to itself a stamp takes the shape from the theme's card corners. These land one after another once they are
// in view; "Stamp again" lands them afresh.
import { RotateCcw } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Stamp, type StampShape } from "@/registry/dresscode/components/stamp/ui/stamp"

const SHAPES: { shape: StampShape; word: string; caption: string; ring: [string, string]; note: string }[] = [
  { shape: "box", word: "Checked", caption: "Quality desk", ring: ["Quality desk", "Batch 12"], note: "Sharp corners, under 12px" },
  { shape: "rounded", word: "Received", caption: "Front office", ring: ["Front office", "Main street"], note: "Soft corners, 12 to 16px" },
  { shape: "seal", word: "Certified", caption: "Fieldwork", ring: ["Fieldwork", "Since 2019"], note: "Round corners, 16px and up" },
]

export default function StampShapes() {
  const [round, setRound] = useState(0)
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-4 flex justify-end">
        <Button variant="ghost" size="sm" onClick={() => setRound((n) => n + 1)}>
          <RotateCcw /> Stamp again
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {SHAPES.map((s, i) => (
          <Card key={s.shape} className="gap-0 overflow-visible p-0">
            <div className="relative h-36 sm:h-40">
              <Stamp key={round} shape={s.shape} caption={s.caption} ring={s.ring} size={190} delay={i * 0.25} className="max-lg:scale-[0.86]">
                {s.word}
              </Stamp>
            </div>
            <div className="border-t px-5 py-3 text-sm">
              <code className="font-mono text-[13px]">shape=&quot;{s.shape}&quot;</code>
              <div className="text-muted-foreground">{s.note}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
