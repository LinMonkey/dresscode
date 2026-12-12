"use client"

// Number input: a number field for shadcn/ui on Base UI's NumberField. People type a number, press the
// arrow keys or the buttons, or drag a label sideways to change it; the value is a plain number (or null
// when the field is empty), shown however Intl.NumberFormat says: currency, percent, units, grouping.
//
//   <NumberInput>              the field's state: value, defaultValue, onValueChange, min, max, step,
//                              format, locale, name, required. A hidden input posts the value with `name`
//                              and checks min, max, step and required like <input type="number">.
//   <NumberInputGroup>         the box, which looks like shadcn/ui's Input; size="sm" for tables.
//   <NumberInputField>         the text box inside it.
//   <NumberInputDecrement>     a minus button, and <NumberInputIncrement> a plus one, on either side;
//   <NumberInputStepper>       or both as small up and down chevrons at the end.
//   <NumberInputScrubArea>     wraps a label so dragging it left or right changes the value.
//
// Keyboard: ArrowUp and ArrowDown step by `step`, with Shift by `largeStep` (10) and with Alt by
// `smallStep` (0.1); Home and End jump to min and max when they're set. Typing is kept to digits and
// the signs, separators and symbols the format uses, and the text is formatted again on blur. The
// buttons repeat while held and stay out of the tab order, since the arrow keys do the same.
// Inside our Form's FormField it takes the label, the hint and the error, and turns red when it fails.
// Reads only shadcn/ui's variables, so it wears the installed theme.
import * as React from "react"
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { ChevronDownIcon, ChevronUpIcon, MinusIcon, MoveHorizontalIcon, MoveVerticalIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function NumberInput({ className, ...props }: NumberFieldPrimitive.Root.Props) {
  return <NumberFieldPrimitive.Root data-slot="number-input" className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...props} />
}

type NumberInputGroupProps = NumberFieldPrimitive.Group.Props & { size?: "sm" | "default" }

function NumberInputGroup({ className, size = "default", ...props }: NumberInputGroupProps) {
  return (
    <NumberFieldPrimitive.Group
      data-slot="number-input-group"
      data-size={size}
      className={cn(
        "group/number-input-group relative flex h-8 w-full min-w-0 items-center gap-0.5 rounded-lg border border-input px-0.5 transition-colors dark:bg-input/30",
        "data-[size=sm]:h-7 data-[size=sm]:rounded-md",
        "has-[[data-slot=number-input-field]:focus-visible]:border-ring has-[[data-slot=number-input-field]:focus-visible]:ring-3 has-[[data-slot=number-input-field]:focus-visible]:ring-ring/50",
        "has-[[data-slot=number-input-field][aria-invalid=true]]:border-destructive has-[[data-slot=number-input-field][aria-invalid=true]]:ring-3 has-[[data-slot=number-input-field][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=number-input-field][aria-invalid=true]]:ring-destructive/40",
        "data-disabled:bg-input/50 data-disabled:opacity-50 dark:data-disabled:bg-input/80",
        className,
      )}
      {...props}
    />
  )
}

function NumberInputField({ className, ...props }: NumberFieldPrimitive.Input.Props) {
  return (
    <NumberFieldPrimitive.Input
      data-slot="number-input-field"
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent px-2 text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm",
        "group-data-[size=sm]/number-input-group:px-1.5 group-data-[size=sm]/number-input-group:text-sm",
        className,
      )}
      {...props}
    />
  )
}

const stepButtonClasses =
  "size-7 shrink-0 text-muted-foreground hover:text-foreground group-data-[size=sm]/number-input-group:size-6 disabled:pointer-events-none data-disabled:opacity-50"

function NumberInputDecrement({ className, children, ...props }: NumberFieldPrimitive.Decrement.Props) {
  return (
    <NumberFieldPrimitive.Decrement
      data-slot="number-input-decrement"
      render={<Button type="button" variant="ghost" size="icon-sm" />}
      className={cn(stepButtonClasses, className)}
      {...props}
    >
      {children ?? <MinusIcon />}
    </NumberFieldPrimitive.Decrement>
  )
}

function NumberInputIncrement({ className, children, ...props }: NumberFieldPrimitive.Increment.Props) {
  return (
    <NumberFieldPrimitive.Increment
      data-slot="number-input-increment"
      render={<Button type="button" variant="ghost" size="icon-sm" />}
      className={cn(stepButtonClasses, className)}
      {...props}
    >
      {children ?? <PlusIcon />}
    </NumberFieldPrimitive.Increment>
  )
}

const chevronClasses = "h-1/2 w-5 rounded-sm text-muted-foreground hover:text-foreground active:not-aria-[haspopup]:translate-y-0 data-disabled:opacity-40"

/** Small up and down chevrons at the end of the box, like a native number input's spinner. */
function NumberInputStepper({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="number-input-stepper" className={cn("flex h-full shrink-0 flex-col justify-center py-0.5", className)} {...props}>
      <NumberFieldPrimitive.Increment render={<Button type="button" variant="ghost" size="icon-xs" />} className={chevronClasses}>
        <ChevronUpIcon />
      </NumberFieldPrimitive.Increment>
      <NumberFieldPrimitive.Decrement render={<Button type="button" variant="ghost" size="icon-xs" />} className={chevronClasses}>
        <ChevronDownIcon />
      </NumberFieldPrimitive.Decrement>
    </div>
  )
}

/**
 * Drag inside it (usually a label) to change the value: `step` for every `pixelSensitivity` pixels moved,
 * Shift and Alt for the large and small steps. While dragging, the pointer is hidden and a small arrow
 * follows instead, so the drag can go on past the edge of the screen (not in Safari, which shows its
 * own pointer).
 */
function NumberInputScrubArea({ className, children, direction = "horizontal", ...props }: NumberFieldPrimitive.ScrubArea.Props) {
  const Icon = direction === "vertical" ? MoveVerticalIcon : MoveHorizontalIcon
  return (
    <NumberFieldPrimitive.ScrubArea
      data-slot="number-input-scrub-area"
      direction={direction}
      className={cn("inline-flex touch-none items-center select-none", direction === "vertical" ? "cursor-ns-resize" : "cursor-ew-resize", className)}
      {...props}
    >
      {children}
      <NumberFieldPrimitive.ScrubAreaCursor className="text-foreground drop-shadow-[0_1px_1px_var(--background)]">
        <Icon className="size-4" />
      </NumberFieldPrimitive.ScrubAreaCursor>
    </NumberFieldPrimitive.ScrubArea>
  )
}

export { NumberInput, NumberInputDecrement, NumberInputField, NumberInputGroup, NumberInputIncrement, NumberInputScrubArea, NumberInputStepper }
