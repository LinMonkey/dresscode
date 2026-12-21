"use client"

// The beam on the things you want clicked: an invite card, the upgrade button and a "New" pill. Each light runs at
// the same pace round its own corners, in the theme's colors.
import { UserPlus } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Halo } from "@/registry/dresscode/components/halo/ui/halo"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

export default function HaloBeam() {
  return (
    <div className="mx-auto grid w-full max-w-3xl items-center gap-8 md:grid-cols-[1.15fr_1fr]">
      <Card className="relative gap-0 overflow-visible p-6">
        <Halo variant="beam" />
        <UserPlus className="size-5 text-primary" aria-hidden />
        <p className="mt-3 text-xl" style={display}>
          Invite your team
        </p>
        <p className="mt-1 text-sm text-muted-foreground">Projects are better shared. Bring in the people you build with, and they see what you see.</p>
        <div className="mt-5 flex gap-2">
          <Button>Send invites</Button>
          <Button variant="ghost">Later</Button>
        </div>
      </Card>
      <div className="grid justify-items-start gap-6">
        <Badge variant="outline" className="relative h-7 overflow-visible px-3 text-sm">
          New: shared projects
          <Halo variant="beam" />
        </Badge>
        <p className="max-w-[30ch] text-sm text-muted-foreground">Everything in Pro, for the people who ship the most.</p>
        <Button size="lg" className="relative overflow-visible">
          Upgrade to Pro
          <Halo variant="beam" />
        </Button>
      </div>
    </div>
  )
}
