"use client"

// A pricing table where the plan you'd recommend wears the halo: the theme's colors turning round its edge, with a
// soft bloom outside it. The other two plans stay plain, so the eye lands on the one in the middle.
import { Check } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Halo } from "@/registry/dresscode/components/halo/ui/halo"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 600)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

const PLANS = [
  { name: "Starter", monthly: 0, yearly: 0, line: "For trying it on one project.", points: ["One project", "Two people", "Community help"] },
  { name: "Pro", monthly: 24, yearly: 19, line: "For a person who ships every week.", points: ["Unlimited projects", "Custom domains", "Priority help"], pick: true },
  { name: "Team", monthly: 96, yearly: 79, line: "For up to ten people on one bill.", points: ["Everything in Pro", "Shared projects", "Roles and audit log"] },
]

export default function HaloPricing() {
  const [yearly, setYearly] = useState(false)
  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl" style={display}>
            Pick a plan
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Switch or cancel whenever you like.</p>
        </div>
        <Tabs value={yearly ? "yearly" : "monthly"} onValueChange={(v) => setYearly(v === "yearly")}>
          <TabsList>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="mt-8 grid items-start gap-5 md:grid-cols-3">
        {PLANS.map((p) => (
          <Card key={p.name} className="relative gap-0 overflow-visible p-6">
            {p.pick ? <Halo /> : null}
            <div className="flex items-center justify-between gap-3">
              <span className="text-lg" style={display}>
                {p.name}
              </span>
              {p.pick ? <Badge>Most popular</Badge> : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{p.line}</p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-4xl tabular-nums" style={display}>
                ${yearly ? p.yearly : p.monthly}
              </span>
              <span className="text-sm text-muted-foreground">a month{yearly && p.monthly ? ", billed yearly" : ""}</span>
            </div>
            <Button className="mt-5 w-full" variant={p.pick ? "default" : "outline"}>
              {p.monthly ? `Choose ${p.name}` : "Start free"}
            </Button>
            <ul className="mt-5 grid gap-2 text-sm">
              {p.points.map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <Check className="size-4 shrink-0 text-primary" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  )
}
