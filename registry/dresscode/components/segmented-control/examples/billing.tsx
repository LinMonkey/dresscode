"use client"

// Monthly or yearly on a pricing table: the segment carries a small badge, and the prices and the
// billing note follow the choice.
import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"
import { cn } from "@/lib/utils"

const PLANS = [
  { name: "Free", monthly: 0, yearly: 0, body: "For your first few clients.", features: ["Up to 3 clients", "Unlimited invoices"] },
  { name: "Studio", monthly: 12, yearly: 10, body: "For freelancers and small studios.", features: ["Unlimited clients", "Recurring invoices"], featured: true },
  { name: "Agency", monthly: 39, yearly: 32, body: "For teams billing many clients.", features: ["5 seats and roles", "30 currencies"] },
]

export default function SegmentedControlBilling() {
  const [billing, setBilling] = React.useState<"monthly" | "yearly">("yearly")
  const yearly = billing === "yearly"

  return (
    <div className="grid w-full max-w-3xl justify-items-center gap-6">
      <SegmentedControl value={billing} onValueChange={(value) => setBilling(value as "monthly" | "yearly")} aria-label="Billing period" size="lg">
        <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
        <SegmentedControlItem value="yearly">
          Yearly
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            2 months free
          </Badge>
        </SegmentedControlItem>
      </SegmentedControl>
      <div className="grid w-full gap-3 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly
          return (
            <div key={plan.name} className={cn("grid content-start gap-3 rounded-xl border bg-card p-4", plan.featured && "border-primary ring-1 ring-primary")}>
              <div>
                <p className="font-medium">{plan.name}</p>
                <p className="text-sm text-muted-foreground">{plan.body}</p>
              </div>
              <p className="flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight tabular-nums">${price}</span>
                <span className="text-xs text-muted-foreground">{price ? (yearly ? "/ month, billed yearly" : "/ month") : "forever"}</span>
              </p>
              <ul className="grid gap-1.5 text-sm">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <CheckIcon className="size-4 text-primary" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button variant={plan.featured ? "default" : "outline"} className="w-full">
                {plan.monthly ? "Start a 14-day trial" : "Start free"}
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
