"use client"

// A code to find: it waits under plain sequins until someone strokes them. Once about half of it shows, the rest of
// the cloth opens by itself and the code can be copied. A button does the same for anyone who can't, or won't, stroke.
import { Check, Copy } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FlipSequins } from "@/registry/dresscode/components/flip-sequins/ui/flip-sequins"

const CODE = "GLOW15"
const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

export default function FlipSequinsOffer() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE)
      setCopied(true)
    } catch {
      // No clipboard here (an insecure page or a refused permission): the code is on screen to type.
    }
  }
  return (
    <Card className="w-full max-w-md gap-0 overflow-hidden py-0">
      <FlipSequins text={CODE} covered={!open} onUncover={(part) => part > 0.5 && setOpen(true)} coverLabel="Show the code" className="h-56" />
      <div className="p-6">
        <h2 className="text-2xl" style={display}>
          15% off your first order
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">{open ? "Use it at checkout until Sunday." : "The code is under the sequins. Stroke them to find it."}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {open ? (
            <Button onClick={copy}>
              {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
              <span aria-live="polite">{copied ? "Copied" : `Copy ${CODE}`}</span>
            </Button>
          ) : (
            <Button onClick={() => setOpen(true)}>Show the code</Button>
          )}
          <Button
            variant="ghost"
            disabled={!open}
            onClick={() => {
              setOpen(false)
              setCopied(false)
            }}
          >
            Cover it again
          </Button>
        </div>
      </div>
    </Card>
  )
}
