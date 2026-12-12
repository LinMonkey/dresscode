"use client"

// Icon-only segments in an editor toolbar. Each one has a name for screen readers and a tooltip, and
// two controls sit side by side: text alignment and heading level.
import * as React from "react"
import { AlignCenterIcon, AlignJustifyIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const ALIGN = [
  { value: "left", label: "Align left", icon: AlignLeftIcon },
  { value: "center", label: "Align center", icon: AlignCenterIcon },
  { value: "right", label: "Align right", icon: AlignRightIcon },
  { value: "justify", label: "Justify", icon: AlignJustifyIcon },
] as const
type Align = (typeof ALIGN)[number]["value"]

const LEVELS = [
  { value: "p", label: "Body text", short: "Aa" },
  { value: "h2", label: "Heading 2", short: "H2" },
  { value: "h3", label: "Heading 3", short: "H3" },
] as const
type Level = (typeof LEVELS)[number]["value"]

export default function SegmentedControlToolbar() {
  const [align, setAlign] = React.useState<Align>("left")
  const [level, setLevel] = React.useState<Level>("h2")
  const Text = level

  return (
    <div className="grid w-full max-w-xl overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 p-2">
        <SegmentedControl value={level} onValueChange={(value) => setLevel(value as Level)} aria-label="Text style" size="sm">
          {LEVELS.map((item) => (
            <SegmentedControlItem key={item.value} value={item.value} aria-label={item.label} className="font-mono">
              {item.short}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <SegmentedControl value={align} onValueChange={(value) => setAlign(value as Align)} aria-label="Text alignment" size="sm">
          {ALIGN.map((item) => (
            <Tooltip key={item.value}>
              <TooltipTrigger render={<SegmentedControlItem value={item.value} aria-label={item.label} />}>
                <item.icon />
              </TooltipTrigger>
              <TooltipContent>{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </SegmentedControl>
      </div>
      <div className="p-5" style={{ textAlign: align }}>
        <Text className={level === "p" ? "text-sm" : level === "h2" ? "text-xl font-semibold tracking-tight" : "text-lg font-semibold"}>Washed linen, slept in</Text>
        <p className="mt-2 text-sm text-muted-foreground">
          Linen gets softer every time it goes through the wash. Ours is washed before it ships, so it starts soft and keeps going.
        </p>
      </div>
    </div>
  )
}
