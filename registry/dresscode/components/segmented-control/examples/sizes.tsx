"use client"

// The three sizes, a full-width control, and a segment that can't be chosen yet.
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const SIZES = ["sm", "default", "lg"] as const

export default function SegmentedControlSizes() {
  return (
    <div className="grid w-full max-w-md gap-5">
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-xs text-muted-foreground">size=&quot;{size}&quot;</span>
          <SegmentedControl defaultValue="week" size={size} aria-label={`Calendar view, ${size} size`}>
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
        </div>
      ))}
      <div className="grid gap-2">
        <span className="font-mono text-xs text-muted-foreground">className=&quot;w-full&quot;, one disabled</span>
        <SegmentedControl defaultValue="xs" aria-label="Size" className="w-full">
          {["XS", "S", "M", "L"].map((label) => (
            <SegmentedControlItem key={label} value={label.toLowerCase()}>
              {label}
            </SegmentedControlItem>
          ))}
          <SegmentedControlItem value="xl" disabled>
            XL
          </SegmentedControlItem>
        </SegmentedControl>
      </div>
    </div>
  )
}
