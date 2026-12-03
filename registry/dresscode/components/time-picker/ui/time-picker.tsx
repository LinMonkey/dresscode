"use client"

// Time picker: a time field you type into segment by segment, and the same field with a list of
// times in a popover. Values are plain 24-hour strings, "15:30" (or "15:30:45" with seconds), so they
// go straight into a form, an API or an <input type="time">; null means no time (or a half-typed one).
//
//   <TimeField />    hours, minutes, optional seconds and AM/PM, each its own spin button, in a box
//                    that looks like shadcn/ui's Input. min/max mark times outside them as invalid, and
//                    a hidden input posts the value with `name` and takes part in form validation.
//   <TimePicker />   a TimeField with a clock button that opens a list of times every `step` minutes
//                    (within min/max), the current one selected and scrolled into view.
//   <TimeList />     that list on its own (a listbox), for your own popover or panel.
//   formatTime, parseTime, getTimeOptions, isTimeInRange, timeToSeconds, secondsToTime: the helpers.
//
// Keyboard, following the WAI-ARIA spin button pattern for each segment: digits fill a segment and
// move on once it is full; ArrowUp/ArrowDown step it (minuteStep and secondStep set the step) and
// wrap around; PageUp/PageDown take bigger steps; Home/End go to its first and last value;
// ArrowLeft/ArrowRight and Tab move between segments; Backspace clears a segment, and in an empty one
// moves back; A or P sets AM or PM; ":" jumps to the next segment; pasting "2:30 pm" or "14:30" fills
// every segment; Enter submits the form it is in. In TimePicker, Alt+ArrowDown opens the list; there
// ArrowUp/ArrowDown, Home/End and PageUp/PageDown move, typing jumps to a time, Enter or Space picks it
// and Escape closes the list. On phones a number segment brings up the number pad, and tapping a
// focused AM/PM swaps it.
// Label it with aria-labelledby (your label's id): each segment is announced as "Hours, <label>".
// Built for shadcn/ui on Base UI's Popover; reads only the theme's variables.
import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { CheckIcon, ClockIcon } from "lucide-react"

import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------------------------
// Helpers

type HourCycle = 12 | 24
type TimeFormatOptions = { hourCycle?: HourCycle; seconds?: boolean }

const DAY = 86_400
const pad = (n: number) => String(n).padStart(2, "0")

/** "15:30" or "15:30:45" → seconds after midnight, or null when it isn't a time. */
function timeToSeconds(value: string | null | undefined): number | null {
  const match = value ? /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim()) : null
  if (!match) return null
  const [h, m, s] = [Number(match[1]), Number(match[2]), Number(match[3] ?? 0)]
  return h < 24 && m < 60 && s < 60 ? h * 3600 + m * 60 + s : null
}

/** Seconds after midnight → "15:30", or "15:30:45" with seconds. Wraps past midnight. */
function secondsToTime(total: number, seconds = false): string {
  const t = ((Math.round(total) % DAY) + DAY) % DAY
  const hm = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}`
  return seconds ? `${hm}:${pad(t % 60)}` : hm
}

/** "15:30" → "3:30 PM", or "15:30" with hourCycle 24. An empty string when there is no time. */
function formatTime(value: string | null | undefined, { hourCycle = 12, seconds = false }: TimeFormatOptions = {}): string {
  const t = timeToSeconds(value)
  if (t === null) return ""
  const h = Math.floor(t / 3600)
  const rest = `${pad(Math.floor(t / 60) % 60)}${seconds ? `:${pad(t % 60)}` : ""}`
  return hourCycle === 24 ? `${pad(h)}:${rest}` : `${h % 12 || 12}:${rest} ${h < 12 ? "AM" : "PM"}`
}

/**
 * Reads a time the way people type or paste it: "2:30 pm", "2.30p", "2pm", "14:30", "1430" or
 * "14:30:05". Returns "HH:mm" ("HH:mm:ss" with seconds), or null when it isn't a time.
 */
function parseTime(text: string, { seconds = false }: { seconds?: boolean } = {}): string | null {
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?(?:[:.]?(\d{2}))?\s*(?:([ap])\.?\s*m?\.?)?$/.exec(text.normalize("NFKC").trim().toLowerCase())
  if (!match) return null
  let hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  const second = Number(match[3] ?? 0)
  if (match[4]) {
    if (hour < 1 || hour > 12) return null
    hour = (hour % 12) + (match[4] === "p" ? 12 : 0)
  }
  if (hour > 23 || minute > 59 || second > 59) return null
  return secondsToTime(hour * 3600 + minute * 60 + second, seconds)
}

/**
 * Whether a time is between min and max, both included. When min is later than max the range wraps
 * past midnight (22:00 to 02:00 is a night shift).
 */
function isTimeInRange(value: string | null | undefined, min?: string | null, max?: string | null): boolean {
  const t = timeToSeconds(value)
  if (t === null) return false
  const lo = timeToSeconds(min)
  const hi = timeToSeconds(max)
  if (lo !== null && hi !== null && lo > hi) return t >= lo || t <= hi
  return (lo === null || t >= lo) && (hi === null || t <= hi)
}

/** Times from min (default midnight) to max (default the end of the day), every `step` minutes. */
function getTimeOptions({
  step = 30,
  min,
  max,
  seconds = false,
}: { step?: number; min?: string | null; max?: string | null; seconds?: boolean } = {}): string[] {
  const every = Math.max(1, Math.round(step * 60))
  const lo = timeToSeconds(min) ?? 0
  let hi = timeToSeconds(max) ?? DAY - 1
  if (hi < lo) hi += DAY
  const times: string[] = []
  for (let t = lo; t <= hi && t < lo + DAY; t += every) times.push(secondsToTime(t, seconds))
  return times
}

function rangeMessage(min: string | undefined, max: string | undefined, options: TimeFormatOptions) {
  const from = formatTime(min, options)
  const to = formatTime(max, options)
  return from && to ? `Choose a time from ${from} to ${to}.` : from ? `Choose ${from} or later.` : `Choose ${to} or earlier.`
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

// ---------------------------------------------------------------------------------------------
// The segments: what each key does, as a pure function of the field's state

type SegmentType = "hour" | "minute" | "second" | "period"
type NumberSegment = Exclude<SegmentType, "period">
type Period = "AM" | "PM"
/** hour is 1–12 with hourCycle 12 and 0–23 with 24. */
type Segments = { hour: number | null; minute: number | null; second: number | null; period: Period | null }
/** The digits typed so far into a segment that isn't full yet. */
type Typed = { type: SegmentType; text: string }
type Edit = { segments: Segments; typed: Typed | null; focus: SegmentType }
type SegmentConfig = { hourCycle: HourCycle; order: SegmentType[]; minuteStep: number; secondStep: number }

const EMPTY: Segments = { hour: null, minute: null, second: null, period: null }
const LABELS: Record<SegmentType, string> = { hour: "Hours", minute: "Minutes", second: "Seconds", period: "AM/PM" }
const PLACEHOLDER = "––"

function toSegments(value: string | null | undefined, hourCycle: HourCycle): Segments {
  const t = timeToSeconds(value)
  if (t === null) return EMPTY
  const [hour, minute, second] = [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60]
  return hourCycle === 24 ? { hour, minute, second, period: null } : { hour: hour % 12 || 12, minute, second, period: hour < 12 ? "AM" : "PM" }
}

function fromSegments(s: Segments, hourCycle: HourCycle, seconds: boolean): string | null {
  if (s.hour === null || s.minute === null || (seconds && s.second === null) || (hourCycle === 12 && s.period === null)) return null
  const hour = hourCycle === 24 ? s.hour : (s.hour % 12) + (s.period === "PM" ? 12 : 0)
  return `${pad(hour)}:${pad(s.minute)}${seconds ? `:${pad(s.second ?? 0)}` : ""}`
}

function bounds(type: NumberSegment, hourCycle: HourCycle): [number, number] {
  return type === "hour" ? (hourCycle === 12 ? [1, 12] : [0, 23]) : [0, 59]
}

/** Steps a number up or down `count` steps on the grid of `step`, wrapping around; empty starts at an end. */
function stepNumber(current: number | null, direction: 1 | -1, step: number, [lo, hi]: [number, number], count = 1) {
  const last = lo + Math.floor((hi - lo) / step) * step
  if (current === null) return direction > 0 ? lo : last
  let next = current
  for (let i = 0; i < count; i++) {
    const offset = next - lo
    if (direction > 0) next = lo + (Math.floor(offset / step) + 1) * step
    else next = offset % step ? lo + Math.floor(offset / step) * step : next - step
    if (next > hi) next = lo
    if (next < lo) next = last
  }
  return next
}

/** What `key` does to the field; null when the key isn't the field's (Tab, Escape, shortcuts). */
function applyKey(edit: Edit, key: string, config: SegmentConfig): Edit | null {
  const { segments, typed, focus: type } = edit
  const { order, hourCycle } = config
  const index = order.indexOf(type)
  const set = (value: number | Period | null, nextTyped: Typed | null = null): Edit => ({
    segments: { ...segments, [type]: value },
    typed: nextTyped,
    focus: type,
  })
  const moveTo = (to: SegmentType | undefined): Edit => ({ segments, typed: null, focus: to ?? type })

  if (key === "ArrowLeft") return moveTo(order[index - 1])
  if (key === "ArrowRight") return moveTo(order[index + 1])
  if (hourCycle === 12 && /^[ap]$/i.test(key)) return { segments: { ...segments, period: /a/i.test(key) ? "AM" : "PM" }, typed: null, focus: type }
  if (key === ":" || key === "." || key === "," || key === " ") return segments[type] !== null ? moveTo(order[index + 1]) : edit
  if (key === "Backspace" || key === "Delete") {
    if (segments[type] !== null || typed?.type === type) return set(null)
    return key === "Backspace" ? moveTo(order[index - 1]) : edit
  }

  if (type === "period") {
    const swapped: Period = segments.period === "AM" ? "PM" : "AM"
    if (key === "ArrowUp" || key === "PageUp") return set(segments.period ? swapped : "AM")
    if (key === "ArrowDown" || key === "PageDown") return set(segments.period ? swapped : "PM")
    if (key === "Home") return set("AM")
    if (key === "End") return set("PM")
    return key.length === 1 ? edit : null
  }

  const range = bounds(type, hourCycle)
  const step = type === "minute" ? config.minuteStep : type === "second" ? config.secondStep : 1
  const page = type === "hour" ? 2 : Math.max(2, Math.round(15 / step))
  const current = segments[type]
  switch (key) {
    case "ArrowUp":
      return set(stepNumber(current, 1, step, range))
    case "ArrowDown":
      return set(stepNumber(current, -1, step, range))
    case "PageUp":
      return set(stepNumber(current, 1, step, range, page))
    case "PageDown":
      return set(stepNumber(current, -1, step, range, page))
    case "Home":
      return set(range[0])
    case "End":
      return set(stepNumber(null, -1, step, range))
  }
  if (/^\d$/.test(key)) {
    const max = range[1]
    let text = (typed?.type === type ? typed.text : "") + key
    if (Number(text) > max) text = key
    const n = Number(text)
    // Full once two digits are in, or when no second digit could follow ("3" in hours, "7" in minutes).
    const full = text.length >= 2 || n * 10 > max
    const next = set(type === "hour" && hourCycle === 12 && n === 0 ? null : n, full ? null : { type, text })
    return full ? { ...next, focus: order[index + 1] ?? type } : next
  }
  return key.length === 1 ? edit : null
}

function segmentText(type: SegmentType, segments: Segments, typed: Typed | null) {
  if (typed?.type === type) return typed.text.padStart(2, "0")
  const value = segments[type]
  if (value === null) return PLACEHOLDER
  return typeof value === "number" ? pad(value) : value
}

// ---------------------------------------------------------------------------------------------
// TimeField

type TimeFieldProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** "HH:mm" ("HH:mm:ss" with seconds), or null for no time. Pass it to control the field. */
  value?: string | null
  defaultValue?: string | null
  /** Called with the new time once every segment is filled, and with null when one is cleared. */
  onValueChange?: (value: string | null) => void
  /** 12 shows 1–12 and an AM/PM segment, 24 shows 00–23. The value is 24-hour either way. Default 12. */
  hourCycle?: HourCycle
  /** Adds a seconds segment; the value becomes "HH:mm:ss". */
  seconds?: boolean
  /** How far ArrowUp/ArrowDown move the minutes, e.g. 15. Typing still takes any minute. Default 1. */
  minuteStep?: number
  secondStep?: number
  /** Earliest allowed time, "HH:mm". A time outside min/max is marked invalid and blocks form submit. */
  min?: string
  max?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
  /** Posts the value under this name with the form ("" while empty). */
  name?: string
  /** Goes on the hidden input, so <Label htmlFor={id}> focuses the field when clicked. */
  id?: string
}

const fieldClass = cn(
  "group/time-picker-field relative flex h-8 w-full min-w-0 cursor-text items-center rounded-lg border border-input bg-transparent px-2 text-base transition-colors outline-none md:text-sm dark:bg-input/30",
  "has-[[data-slot=time-picker-segment]:focus]:border-ring has-[[data-slot=time-picker-segment]:focus]:ring-3 has-[[data-slot=time-picker-segment]:focus]:ring-ring/50",
  "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 dark:data-invalid:border-destructive/50 dark:data-invalid:ring-destructive/40",
  "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:data-disabled:bg-input/80",
)

/** A time typed segment by segment: hours, minutes, optional seconds and AM/PM. */
function TimeField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  hourCycle = 12,
  seconds = false,
  minuteStep = 1,
  secondStep = 1,
  min,
  max,
  disabled = false,
  readOnly = false,
  required = false,
  name,
  id,
  className,
  children,
  ref,
  onFocus,
  onBlur,
  onPaste,
  onPointerDown,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  ...props
}: TimeFieldProps) {
  const baseId = React.useId()
  const groupId = `${baseId}field`
  const groupRef = React.useRef<HTMLDivElement | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const segmentRefs = React.useRef<Partial<Record<SegmentType, HTMLDivElement | null>>>({})
  const periodWasFocused = React.useRef(false)

  const controlled = valueProp !== undefined
  const [ownValue, setOwnValue] = React.useState<string | null>(defaultValue)
  const current = controlled ? valueProp : ownValue

  // The segments can hold a half-typed time (value null); they follow `value` whenever it changes
  // to something other than what the field itself last sent.
  const syncKey = `${hourCycle}|${current ?? ""}`
  const [synced, setSynced] = React.useState(syncKey)
  const [segments, setSegments] = React.useState(() => toSegments(current, hourCycle))
  if (synced !== syncKey) {
    setSynced(syncKey)
    setSegments(toSegments(current, hourCycle))
  }
  const [typed, setTyped] = React.useState<Typed | null>(null)
  const [focusWithin, setFocusWithin] = React.useState(false)

  const order: SegmentType[] = ["hour", "minute"]
  if (seconds) order.push("second")
  if (hourCycle === 12) order.push("period")
  const config: SegmentConfig = { hourCycle, order, minuteStep: Math.max(1, minuteStep), secondStep: Math.max(1, secondStep) }

  const filled = order.some((type) => segments[type] !== null)
  const incomplete = current === null && filled
  const outOfRange = current !== null && (!!min || !!max) && !isTimeInRange(current, min, max)
  const invalid = ariaInvalid === true || ariaInvalid === "true" || outOfRange || (incomplete && !focusWithin)
  const validity = incomplete ? "Enter a complete time." : outOfRange ? rangeMessage(min, max, { hourCycle, seconds }) : ""
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(validity)
  }, [validity])

  const setGroupRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      groupRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  const focusSegment = (type: SegmentType) => segmentRefs.current[type]?.focus()

  const commit = (next: Segments) => {
    const nextValue = fromSegments(next, hourCycle, seconds)
    setSegments(next)
    setSynced(`${hourCycle}|${nextValue ?? ""}`)
    if (!controlled) setOwnValue(nextValue)
    if (nextValue !== current) onValueChange?.(nextValue)
  }

  const apply = (next: Edit, from: SegmentType) => {
    if (next.segments !== segments) commit(next.segments)
    setTyped(next.typed)
    if (next.focus !== from) focusSegment(next.focus)
  }

  const onSegmentKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, type: SegmentType) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === "Enter") {
      event.preventDefault()
      inputRef.current?.form?.requestSubmit()
      return
    }
    if (readOnly && event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    const next = applyKey({ segments, typed, focus: type }, event.key, config)
    if (!next) return
    event.preventDefault()
    apply(next, type)
  }

  // Phones and input methods type through `beforeinput` (keydown says "Unidentified"): the number
  // segments are contentEditable so a keyboard comes up, and every edit is cancelled and replayed as keys.
  const restoreText = () => {
    for (const type of order) {
      const el = segmentRefs.current[type]
      const text = segmentText(type, segments, typed)
      if (el && el.textContent !== text) el.textContent = text
    }
  }
  const typeText = (text: string, type: SegmentType) => {
    let edit: Edit = { segments, typed, focus: type }
    for (const char of text.normalize("NFKC")) edit = applyKey(edit, char, config) ?? edit
    apply(edit, type)
  }
  const onNativeBeforeInput = React.useEffectEvent((event: InputEvent) => {
    const el = (event.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-slot=time-picker-segment]")
    const type = el?.dataset.type as SegmentType | undefined
    if (!type) return
    event.preventDefault()
    if (disabled || readOnly) return
    if (event.inputType.startsWith("delete")) {
      const next = applyKey({ segments, typed, focus: type }, "Backspace", config)
      if (next) apply(next, type)
    } else if (event.inputType === "insertText" || event.inputType === "insertReplacementText") {
      typeText(event.data ?? "", type)
    }
  })
  const onNativeCompositionEnd = React.useEffectEvent((event: CompositionEvent) => {
    const type = (event.target as HTMLElement | null)?.closest?.<HTMLElement>("[data-slot=time-picker-segment]")?.dataset.type as SegmentType | undefined
    restoreText()
    if (type && !disabled && !readOnly) typeText(event.data ?? "", type)
  })
  const onNativeInput = React.useEffectEvent((event: InputEvent) => {
    if (!event.isComposing) restoreText()
  })
  React.useEffect(() => {
    const group = groupRef.current
    if (!group) return
    const beforeInput = (event: Event) => onNativeBeforeInput(event as InputEvent)
    const compositionEnd = (event: Event) => onNativeCompositionEnd(event as CompositionEvent)
    const input = (event: Event) => onNativeInput(event as InputEvent)
    group.addEventListener("beforeinput", beforeInput)
    group.addEventListener("compositionend", compositionEnd)
    group.addEventListener("input", input)
    return () => {
      group.removeEventListener("beforeinput", beforeInput)
      group.removeEventListener("compositionend", compositionEnd)
      group.removeEventListener("input", input)
    }
  }, [])

  const named = !!(ariaLabel || ariaLabelledby)
  const firstEmpty = () => order.find((type) => segments[type] === null) ?? order[0]

  return (
    <div
      {...props}
      ref={setGroupRef}
      role="group"
      id={groupId}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledby}
      aria-describedby={ariaDescribedby}
      aria-disabled={disabled || undefined}
      data-slot="time-picker-field"
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-empty={!filled || undefined}
      className={cn(fieldClass, className)}
      onFocus={(event) => {
        onFocus?.(event)
        setFocusWithin(true)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        setTyped(null)
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusWithin(false)
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || disabled || event.button !== 0) return
        if ((event.target as HTMLElement).closest("[data-slot=time-picker-segment], button, a, input")) return
        // A click on the box's padding or a colon focuses the nearest segment.
        event.preventDefault()
        let nearest = order[0]
        let distance = Infinity
        for (const type of order) {
          const rect = segmentRefs.current[type]?.getBoundingClientRect()
          if (!rect) continue
          const d = Math.abs(event.clientX - (rect.left + rect.right) / 2)
          if (d < distance) [nearest, distance] = [type, d]
        }
        focusSegment(nearest)
      }}
      onPaste={(event) => {
        onPaste?.(event)
        if (event.defaultPrevented || disabled || readOnly) return
        event.preventDefault()
        const pasted = parseTime(event.clipboardData.getData("text"), { seconds })
        if (pasted) {
          commit(toSegments(pasted, hourCycle))
          setTyped(null)
        }
      }}
    >
      <div data-slot="time-picker-segments" className="flex min-w-0 flex-1 items-center">
        {order.map((type, index) => {
          const value = segments[type]
          const range = type === "period" ? ([0, 1] as const) : bounds(type, hourCycle)
          const editable = !disabled && !readOnly && type !== "period"
          return (
            <React.Fragment key={type}>
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  data-slot="time-picker-literal"
                  className={cn("select-none group-data-empty/time-picker-field:text-muted-foreground", type === "period" && "w-1")}
                >
                  {type === "period" ? "" : ":"}
                </span>
              ) : null}
              <div
                ref={(node) => {
                  segmentRefs.current[type] = node
                }}
                id={`${baseId}${type}`}
                role="spinbutton"
                data-slot="time-picker-segment"
                data-type={type}
                data-placeholder={value === null && typed?.type !== type ? "" : undefined}
                tabIndex={disabled ? undefined : 0}
                contentEditable={editable || undefined}
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
                inputMode={type === "period" ? undefined : "numeric"}
                enterKeyHint="next"
                aria-label={LABELS[type]}
                aria-labelledby={named ? `${baseId}${type} ${groupId}` : undefined}
                aria-describedby={index === 0 ? ariaDescribedby : undefined}
                aria-valuemin={range[0]}
                aria-valuemax={range[1]}
                aria-valuenow={value === null ? undefined : type === "period" ? (value === "AM" ? 0 : 1) : (value as number)}
                aria-valuetext={value === null ? "Empty" : String(value)}
                aria-invalid={invalid || undefined}
                aria-required={required || undefined}
                aria-readonly={readOnly || undefined}
                aria-disabled={disabled || undefined}
                onKeyDown={(event) => onSegmentKeyDown(event, type)}
                onPointerDown={() => {
                  periodWasFocused.current = type === "period" && document.activeElement === segmentRefs.current.period
                }}
                onClick={() => {
                  // Tapping AM/PM again swaps it: the way to change it without a keyboard.
                  if (type !== "period" || !periodWasFocused.current || disabled || readOnly) return
                  apply({ segments: { ...segments, period: segments.period === "AM" ? "PM" : "AM" }, typed: null, focus: type }, type)
                }}
                className={cn(
                  "rounded-sm px-0.5 text-center tabular-nums caret-transparent outline-none focus:bg-accent focus:text-accent-foreground data-placeholder:text-muted-foreground focus:data-placeholder:text-accent-foreground",
                  type === "period" ? "min-w-[calc(2.75ch+--spacing(1))]" : "min-w-[calc(2ch+--spacing(1))]",
                )}
                // Text through innerHTML: an input method that writes into the segment can't desync React.
                dangerouslySetInnerHTML={{ __html: segmentText(type, segments, typed) }}
              />
            </React.Fragment>
          )
        })}
      </div>
      {children}
      <input
        ref={inputRef}
        id={id}
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        name={name}
        value={current ?? ""}
        onChange={() => {}}
        required={required}
        disabled={disabled}
        onFocus={() => focusSegment(firstEmpty())}
        className="sr-only"
      />
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// TimeList

type TimeListProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** The times to list, "HH:mm"; getTimeOptions({ step, min, max }) makes them. */
  options: readonly string[]
  value?: string | null
  /** Called with the time someone clicks or picks with Enter or Space. */
  onValueChange?: (time: string) => void
  hourCycle?: HourCycle
  seconds?: boolean
  /** Times that can't be picked, e.g. busy or booked ones. They stay in the list, dimmed. */
  isTimeDisabled?: (time: string) => boolean
  /** A muted note after a time, e.g. a duration: (time) => "45 min". */
  optionHint?: (time: string) => React.ReactNode
  /** Without a value, the time nearest to this one is highlighted first (TimePicker passes the time it opened at). */
  focusTime?: string | null
}

/** A listbox of times; focus stays on the list and the highlighted time is its active descendant. */
function TimeList({
  options,
  value = null,
  onValueChange,
  hourCycle = 12,
  seconds = false,
  isTimeDisabled,
  optionHint,
  focusTime,
  className,
  ref,
  onKeyDown,
  onFocus,
  ...props
}: TimeListProps) {
  const baseId = React.useId()
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const search = React.useRef({ text: "", timer: 0 })
  const centered = React.useRef(false)

  const labels = options.map((time) => formatTime(time, { hourCycle, seconds }))
  const keys = labels.map((label) => label.toLowerCase().replace(/^0/, ""))
  const enabled = (i: number) => i >= 0 && i < options.length && !isTimeDisabled?.(options[i])
  const target = timeToSeconds(value)
  const selected = target === null ? -1 : options.findIndex((time) => timeToSeconds(time) === target)
  const nearest = (time: string | null | undefined) => {
    const t = timeToSeconds(time)
    let best = -1
    let distance = Infinity
    if (t === null) return best
    options.forEach((option, i) => {
      const s = timeToSeconds(option)
      if (s === null || !enabled(i)) return
      const d = Math.min(Math.abs(s - t), DAY - Math.abs(s - t))
      if (d < distance) [best, distance] = [i, d]
    })
    return best
  }
  const [active, setActive] = React.useState(() => (selected >= 0 ? selected : value ? nearest(value) : nearest(focusTime)))

  /** The next enabled option `count` steps away in `direction`, or `from` when there is none. */
  const move = (from: number, direction: 1 | -1, count = 1) => {
    let found = from
    for (let i = from + direction, left = count; i >= 0 && i < options.length && left > 0; i += direction) {
      if (enabled(i)) [found, left] = [i, left - 1]
    }
    return found
  }

  React.useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>("[data-highlighted]") ?? list?.querySelector<HTMLElement>("[aria-selected=true]")
    if (!list || !el) return
    if (!centered.current) {
      centered.current = true
      list.scrollTop = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2
    } else if (el.offsetTop < list.scrollTop) {
      list.scrollTop = el.offsetTop - 4
    } else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 4
    }
  }, [active])

  const pick = (i: number) => {
    if (!enabled(i)) return
    setActive(i)
    onValueChange?.(options[i])
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    let next = active
    switch (event.key) {
      case "ArrowDown":
        next = move(active, 1)
        break
      case "ArrowUp":
        next = active < 0 ? move(options.length, -1) : move(active, -1)
        break
      case "Home":
        next = move(-1, 1)
        break
      case "End":
        next = move(options.length, -1)
        break
      case "PageDown":
        next = move(active, 1, 5)
        break
      case "PageUp":
        next = active < 0 ? move(options.length, -1) : move(active, -1, 5)
        break
      case "Enter":
      case " ":
        event.preventDefault()
        pick(active)
        return
      default: {
        if (event.key.length !== 1) return
        // Type-ahead: "9" jumps to 9:00, "93" or "9:3" to 9:30.
        const s = search.current
        window.clearTimeout(s.timer)
        s.text += event.key.toLowerCase()
        s.timer = window.setTimeout(() => (s.text = ""), 700)
        const start = s.text.length === 1 ? active + 1 : Math.max(active, 0)
        for (let k = 0; k < options.length; k++) {
          const i = (start + k) % options.length
          if (enabled(i) && (keys[i].startsWith(s.text) || keys[i].replace(":", "").startsWith(s.text))) {
            next = i
            break
          }
        }
      }
    }
    event.preventDefault()
    setActive(next)
  }

  return (
    <div
      {...props}
      ref={(node) => {
        listRef.current = node
        assignRef(ref, node)
      }}
      role="listbox"
      tabIndex={0}
      aria-activedescendant={active >= 0 ? `${baseId}${active}` : undefined}
      data-slot="time-picker-list"
      className={cn("relative max-h-64 scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none [scrollbar-width:thin]", className)}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        onFocus?.(event)
        if (active < 0) setActive(selected >= 0 ? selected : move(-1, 1))
      }}
    >
      {options.map((time, i) => {
        const disabled = !enabled(i)
        const hint = optionHint?.(time)
        return (
          <div
            key={time}
            id={`${baseId}${i}`}
            role="option"
            aria-selected={i === selected}
            aria-disabled={disabled || undefined}
            data-slot="time-picker-option"
            data-highlighted={i === active ? "" : undefined}
            data-selected={i === selected ? "" : undefined}
            data-disabled={disabled ? "" : undefined}
            onPointerMove={() => {
              if (!disabled && i !== active) setActive(i)
            }}
            onClick={() => pick(i)}
            className="relative flex cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-sm whitespace-nowrap tabular-nums select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground"
          >
            <span>{labels[i]}</span>
            {hint ? <span className="truncate text-muted-foreground">{hint}</span> : null}
            {i === selected ? <CheckIcon aria-hidden="true" className="pointer-events-none absolute right-2 size-4" /> : null}
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// TimePicker

type TimePickerProps = TimeFieldProps & {
  /** Minutes between the times in the list. Default 30. */
  step?: number
  /** Your own list of times instead of every `step` minutes between min and max. */
  options?: readonly string[]
  /** Dims times in the list (busy, booked) and marks the field invalid when one is typed. */
  isTimeDisabled?: (time: string) => boolean
  /** A muted note after each time in the list, e.g. a duration. */
  optionHint?: (time: string) => React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The clock button's accessible name; the picked time is added to it. Default "Show times". */
  triggerLabel?: string
  listClassName?: string
}

/** A TimeField with a clock button that opens a list of times. */
function TimePicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  step = 30,
  options,
  isTimeDisabled,
  optionHint,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerLabel = "Show times",
  listClassName,
  ref,
  onKeyDown,
  children,
  "aria-invalid": ariaInvalid,
  ...fieldProps
}: TimePickerProps) {
  const { hourCycle = 12, seconds = false, min, max, disabled, readOnly } = fieldProps
  const controlled = valueProp !== undefined
  const [ownValue, setOwnValue] = React.useState<string | null>(defaultValue)
  const current = controlled ? valueProp : ownValue
  const setValue = (next: string | null) => {
    if (!controlled) setOwnValue(next)
    onValueChange?.(next)
  }

  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const [openedAt, setOpenedAt] = React.useState<string | null>(null)
  const setOpen = (next: boolean) => {
    if (next) {
      const now = new Date()
      setOpenedAt(secondsToTime(now.getHours() * 3600 + now.getMinutes() * 60))
    }
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const anchorRef = React.useRef<HTMLDivElement | null>(null)
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const setFieldRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      anchorRef.current = node
      assignRef(ref, node)
    },
    [ref],
  )

  const times = options ?? getTimeOptions({ step, min, max, seconds })
  const unavailable = current !== null && !!isTimeDisabled?.(current)
  const label = formatTime(current, { hourCycle, seconds })
  const listLabel = fieldProps["aria-labelledby"] ? { "aria-labelledby": fieldProps["aria-labelledby"] } : { "aria-label": fieldProps["aria-label"] ?? "Times" }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <TimeField
        {...fieldProps}
        ref={setFieldRef}
        value={current}
        onValueChange={setValue}
        aria-invalid={unavailable || ariaInvalid}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || !event.altKey || event.key !== "ArrowDown" || disabled || readOnly) return
          event.preventDefault()
          setOpen(true)
        }}
      >
        {children}
        <PopoverPrimitive.Trigger
          data-slot="time-picker-trigger"
          aria-label={label ? `${triggerLabel}, ${label} selected` : triggerLabel}
          disabled={disabled || readOnly}
          className="-mr-1 ml-1 flex size-6 shrink-0 cursor-default items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none data-popup-open:bg-muted data-popup-open:text-foreground [&_svg]:size-4"
        >
          <ClockIcon aria-hidden="true" />
        </PopoverPrimitive.Trigger>
      </TimeField>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner anchor={anchorRef} side="bottom" align="start" sideOffset={4} className="isolate z-50">
          <PopoverPrimitive.Popup
            initialFocus={listRef}
            data-slot="time-picker-content"
            {...listLabel}
            className="flex max-h-(--available-height) w-max max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) flex-col overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <TimeList
              ref={listRef}
              {...listLabel}
              options={times}
              value={current}
              onValueChange={(time) => {
                setValue(time)
                setOpen(false)
              }}
              hourCycle={hourCycle}
              seconds={seconds}
              isTimeDisabled={isTimeDisabled}
              optionHint={optionHint}
              focusTime={openedAt}
              className={cn("min-h-0 flex-1", listClassName)}
            />
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

export {
  TimeField,
  TimeList,
  TimePicker,
  formatTime,
  getTimeOptions,
  isTimeInRange,
  parseTime,
  secondsToTime,
  timeToSeconds,
  type HourCycle,
  type TimeFieldProps,
  type TimeListProps,
  type TimePickerProps,
}
