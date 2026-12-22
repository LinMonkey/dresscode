"use client"

// Something new, before it is out: the photograph is on the other side of the cloth, and people wipe the sequins to
// see it. The switch turns the whole cloth over for them, and back.
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { FlipSequins } from "@/registry/dresscode/components/flip-sequins/ui/flip-sequins"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

export default function FlipSequinsPicture() {
  const [shown, setShown] = useState(false)
  return (
    <Card className="w-full max-w-3xl gap-0 overflow-hidden py-0">
      <FlipSequins
        image="https://dresscodeui.com/portfolio/shutter/tidewater.webp"
        alt="A white ferry at its mooring, with a red and white post in front of it and the sea behind."
        focus={[0.6, 0.5]}
        covered={!shown}
        coverLabel="Show the photograph"
        className="h-[300px] sm:h-[420px]"
      />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl" style={display}>
              Tidewater
            </h2>
            <Badge variant="secondary">Out on Friday</Badge>
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">Twelve photographs from the island ferry. Wipe the cloth for the first one.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <Switch id="flip-sequins-picture" checked={shown} onCheckedChange={setShown} />
          <Label htmlFor="flip-sequins-picture">Show it all</Label>
        </div>
      </div>
    </Card>
  )
}
