"use client"

// SegmentedControl: one choice out of a few, side by side, with a thumb that slides to the chosen one.
// Built on Base UI's RadioGroup, so it is a radio group to screen readers: Tab reaches the chosen
// segment, the arrow keys move and choose, and with `name` it posts its value with a form.
//
//   <SegmentedControl defaultValue="grid" aria-label="View">
//     <SegmentedControlItem value="grid"><LayoutGridIcon /> Grid</SegmentedControlItem>
//     <SegmentedControlItem value="list"><ListIcon /> List</SegmentedControlItem>
//   </SegmentedControl>
//
// Segments share the width equally (the widest one sets it); className="w-full" stretches them. size is
// sm, default or lg. The chosen segment is drawn by the browser before any script runs; once the page is
// interactive a single thumb takes over and slides between segments (at once with reduced motion).
// Reads only shadcn/ui's theme variables.
import * as React from "react"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const segmentedControlVariants = cva(
  "group/segmented relative inline-grid w-fit auto-cols-fr grid-flow-col items-stretch rounded-lg bg-muted p-[3px] text-muted-foreground data-disabled:opacity-50",
  {
    variants: {
      size: {
        sm: "h-8 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-9 text-sm [&_svg:not([class*='size-'])]:size-4",
        lg: "h-11 text-sm [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: { size: "default" },
  },
)

type Thumb = { x: number; y: number; width: number; height: number }

type SegmentedControlProps<Value> = RadioGroupPrimitive.Props<Value> & VariantProps<typeof segmentedControlVariants>

function SegmentedControl<Value>({ className, size = "default", children, ...props }: SegmentedControlProps<Value>) {
  const root = React.useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = React.useState<Thumb | null>(null)
  // The first position is placed, not animated; after that the thumb slides.
  const [slide, setSlide] = React.useState(false)

  React.useEffect(() => {
    const group = root.current
    if (!group) return
    const measure = () => {
      const checked = group.querySelector<HTMLElement>(':scope > [role="radio"][data-checked]')
      setThumb(checked ? { x: checked.offsetLeft, y: checked.offsetTop, width: checked.offsetWidth, height: checked.offsetHeight } : null)
    }
    measure()
    // A new choice (clicks, keys, or a controlled value) flips data-checked; sizes change with fonts and layout.
    const choices = new MutationObserver(() => {
      setSlide(true)
      measure()
    })
    choices.observe(group, { subtree: true, attributes: true, attributeFilter: ["data-checked"] })
    const sizes = new ResizeObserver(measure)
    sizes.observe(group)
    for (const item of group.querySelectorAll(':scope > [role="radio"]')) sizes.observe(item)
    return () => {
      choices.disconnect()
      sizes.disconnect()
    }
  }, [])

  return (
    <RadioGroupPrimitive
      ref={root}
      data-slot="segmented-control"
      data-size={size}
      data-thumb={thumb ? "" : undefined}
      className={cn(segmentedControlVariants({ size }), className)}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          className={cn(
            "pointer-events-none absolute top-0 left-0 rounded-md bg-background shadow-sm ring-1 ring-foreground/5 dark:bg-input/30 dark:ring-input",
            slide && "transition-[translate,width,height] duration-200 ease-out motion-reduce:transition-none",
          )}
          style={{ width: thumb.width, height: thumb.height, translate: `${thumb.x}px ${thumb.y}px` }}
        />
      )}
      {children}
    </RadioGroupPrimitive>
  )
}

function SegmentedControlItem<Value>({ className, ...props }: RadioPrimitive.Root.Props<Value>) {
  return (
    <RadioPrimitive.Root
      className={cn(
        "relative z-10 inline-flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 font-medium whitespace-nowrap outline-none select-none",
        "transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-checked:text-foreground",
        "data-disabled:pointer-events-none data-disabled:opacity-50 group-data-[size=sm]/segmented:px-2.5 group-data-[size=lg]/segmented:px-4",
        // Before the thumb is measured (and without JavaScript) the chosen segment draws its own background.
        "group-not-data-thumb/segmented:data-checked:bg-background group-not-data-thumb/segmented:data-checked:shadow-sm dark:group-not-data-thumb/segmented:data-checked:bg-input/30",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
      // After the props, so a wrapper that renders this item (a TooltipTrigger, say) keeps the slot name.
      data-slot="segmented-control-item"
    />
  )
}

export { SegmentedControl, SegmentedControlItem, segmentedControlVariants }
