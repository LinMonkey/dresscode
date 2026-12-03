"use client"

// Autocomplete: a text field that suggests as you type. The value is the text in the field: suggestions help
// people type faster and spell things the same way, but anything can be typed and kept (for picking one value
// from a fixed set, use a combobox). Suggestions can be filtered for you or come from your server, sit in groups,
// show a status ("Searching…", "4 results") or an empty message, and complete in place (mode="both").
//
// Built on Base UI's Autocomplete and styled like shadcn/ui's combobox, so the keyboard follows the WAI-ARIA
// combobox pattern: focus stays in the input (role="combobox", aria-expanded, aria-activedescendant on the
// highlighted suggestion), ArrowDown opens the list and moves down, ArrowUp moves up, Enter puts the highlighted
// suggestion in the field (with nothing highlighted, Enter submits the form as usual), Escape closes the list and,
// when it is already closed, clears the field. Home and End move the caret. The clear button is skipped by Tab.
// Built for shadcn/ui; reads only the theme's variables.
//
//   <Autocomplete items={cities}>                       value / defaultValue / onValueChange hold the text
//     <AutocompleteInput placeholder="City" showClear />  the field (shadcn's InputGroup: add InputGroupAddon children)
//     <AutocompleteContent>                             the popup, as wide as the field
//       <AutocompleteEmpty>No suggestions.</AutocompleteEmpty>
//       <AutocompleteList>{(city) => <AutocompleteItem key={city} value={city}>{city}</AutocompleteItem>}</AutocompleteList>
//     </AutocompleteContent>
//   </Autocomplete>
//
// Also: AutocompleteGroup + AutocompleteGroupLabel + AutocompleteCollection for grouped items, AutocompleteStatus
// (a polite live region), AutocompleteSeparator, AutocompleteClear, AutocompleteValue (the text, for a render
// function), AutocompleteHighlight (bolds the typed text inside a suggestion) and useAutocompleteFilter (Base UI's
// locale-aware contains / startsWith / endsWith, for your own filter).
import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { XIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

/**
 * Holds the text (value, defaultValue, onValueChange), the suggestions (items, or filteredItems when you filter
 * yourself; filter={null} when your server does) and how they behave: mode "list" (default) filters them, "both"
 * also completes the highlighted one in the field, "inline" and "none" keep the list as given. Renders no element.
 */
const Autocomplete = AutocompletePrimitive.Root

/** The field's current text, given to a render function: <AutocompleteValue>{(text) => …}</AutocompleteValue>. */
function AutocompleteValue(props: AutocompletePrimitive.Value.Props) {
  return <AutocompletePrimitive.Value {...props} />
}

type AutocompleteClearProps = Omit<AutocompletePrimitive.Clear.Props, "className"> & { className?: string }

/** Empties the field and keeps focus in it. Shows only while there's text; Escape on a closed list does the same. */
function AutocompleteClear({ className, children, ...props }: AutocompleteClearProps) {
  return (
    <AutocompletePrimitive.Clear
      data-slot="autocomplete-clear"
      aria-label="Clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      {children ?? <XIcon className="pointer-events-none" />}
    </AutocompletePrimitive.Clear>
  )
}

type AutocompleteInputProps = Omit<AutocompletePrimitive.Input.Props, "className" | "children"> & {
  /** Classes for the field's box (shadcn's InputGroup), e.g. "w-full". */
  className?: string
  /** Show a clear button at the end while the field has text. */
  showClear?: boolean
  /** InputGroupAddon parts: an icon at the start, a spinner or a shortcut at the end. */
  children?: React.ReactNode
}

/**
 * The text field, drawn as shadcn's InputGroup so addons fit inside it. The whole box is the popup's anchor, so
 * the suggestions line up with its edges, icons included. `ref`, id, placeholder and aria-* go to the <input>;
 * name, required and disabled for the whole field go on Autocomplete.
 */
function AutocompleteInput({ className, children, showClear = false, disabled, ...props }: AutocompleteInputProps) {
  return (
    <AutocompletePrimitive.InputGroup data-slot="autocomplete-input" render={<InputGroup className={cn("w-auto", className)} />}>
      <AutocompletePrimitive.Input disabled={disabled} render={<InputGroupInput />} {...props} />
      {showClear ? (
        <InputGroupAddon align="inline-end">
          <AutocompleteClear disabled={disabled} />
        </InputGroupAddon>
      ) : null}
      {children}
    </AutocompletePrimitive.InputGroup>
  )
}

type AutocompleteContentProps = Omit<AutocompletePrimitive.Popup.Props, "className"> & { className?: string } & Pick<
    AutocompletePrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >

/**
 * The suggestions' popup, in a portal, as wide as the field. While it has nothing to show (no suggestion, no
 * empty message, no visible status) it takes no room and draws nothing, so a free-text field never shows an
 * empty box.
 */
function AutocompleteContent({ className, side = "bottom", sideOffset = 6, align = "start", alignOffset = 0, anchor, ...props }: AutocompleteContentProps) {
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner side={side} sideOffset={sideOffset} align={align} alignOffset={alignOffset} anchor={anchor} className="isolate z-50">
        <AutocompletePrimitive.Popup
          data-slot="autocomplete-content"
          className={cn(
            "group/autocomplete-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            // No suggestion and nothing visible to say: drop the ring and shadow, so the popup takes no room and
            // shows nothing, while an sr-only status inside it still reaches screen readers.
            "[&[data-empty]:not(:has([data-slot=autocomplete-empty]:not(:empty))):not(:has([data-slot=autocomplete-status]:not(:empty):not(.sr-only)))]:shadow-none [&[data-empty]:not(:has([data-slot=autocomplete-empty]:not(:empty))):not(:has([data-slot=autocomplete-status]:not(:empty):not(.sr-only)))]:ring-0",
            className,
          )}
          {...props}
        />
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}

type AutocompleteListProps = Omit<AutocompletePrimitive.List.Props, "className"> & { className?: string }

/** The listbox. Give it a function child to render each filtered item (or each group, for grouped items). */
function AutocompleteList({ className, ...props }: AutocompleteListProps) {
  return (
    <AutocompletePrimitive.List
      data-slot="autocomplete-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  )
}

type AutocompleteItemProps = Omit<AutocompletePrimitive.Item.Props, "className"> & { className?: string }

/** A suggestion. Choosing it puts its text in the field; onClick also runs for Enter on the highlighted one. */
function AutocompleteItem({ className, ...props }: AutocompleteItemProps) {
  return (
    <AutocompletePrimitive.Item
      data-slot="autocomplete-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

type AutocompleteGroupProps = Omit<AutocompletePrimitive.Group.Props, "className"> & { className?: string }

/** A group of suggestions; pass the group's items and render them with AutocompleteCollection. */
function AutocompleteGroup({ className, ...props }: AutocompleteGroupProps) {
  return <AutocompletePrimitive.Group data-slot="autocomplete-group" className={cn(className)} {...props} />
}

type AutocompleteGroupLabelProps = Omit<AutocompletePrimitive.GroupLabel.Props, "className"> & { className?: string }

function AutocompleteGroupLabel({ className, ...props }: AutocompleteGroupLabelProps) {
  return <AutocompletePrimitive.GroupLabel data-slot="autocomplete-group-label" className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)} {...props} />
}

/** Renders a group's filtered items; use inside AutocompleteGroup with a function child. */
function AutocompleteCollection(props: AutocompletePrimitive.Collection.Props) {
  return <AutocompletePrimitive.Collection {...props} />
}

type AutocompleteEmptyProps = Omit<AutocompletePrimitive.Empty.Props, "className"> & { className?: string }

/** Shows its children only when no suggestion matches. It stays mounted as a polite live region. */
function AutocompleteEmpty({ className, ...props }: AutocompleteEmptyProps) {
  return (
    <AutocompletePrimitive.Empty
      data-slot="autocomplete-empty"
      className={cn("flex w-full justify-center px-2 py-2 text-center text-sm text-muted-foreground empty:p-0", className)}
      {...props}
    />
  )
}

type AutocompleteStatusProps = Omit<AutocompletePrimitive.Status.Props, "className"> & { className?: string }

/**
 * A polite live region for "Searching…", an error or a result count. Keep it mounted and change its children;
 * className="sr-only" keeps it for screen readers only.
 */
function AutocompleteStatus({ className, ...props }: AutocompleteStatusProps) {
  return (
    <AutocompletePrimitive.Status
      data-slot="autocomplete-status"
      className={cn(
        "flex w-full items-center gap-2 px-2 py-2 text-sm text-muted-foreground empty:p-0 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  )
}

type AutocompleteSeparatorProps = Omit<AutocompletePrimitive.Separator.Props, "className"> & { className?: string }

function AutocompleteSeparator({ className, ...props }: AutocompleteSeparatorProps) {
  return <AutocompletePrimitive.Separator data-slot="autocomplete-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

// Case and accents don't count, as in Base UI's filter: "sao" finds "São Paulo".
const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

/** Splits text into the parts that match the query and the parts that don't. */
function splitMatches(text: string, query: string) {
  const q = fold(query.trim())
  if (!q) return [{ text, match: false }]
  // Fold one character at a time so a position in the folded text maps back to the original.
  let folded = ""
  const origin: number[] = []
  for (let i = 0; i < text.length; i++) {
    const f = fold(text[i])
    folded += f
    for (let j = 0; j < f.length; j++) origin.push(i)
  }
  const parts: { text: string; match: boolean }[] = []
  let last = 0
  let at = folded.indexOf(q)
  while (at !== -1) {
    const start = origin[at]
    const end = origin[at + q.length - 1] + 1
    if (start > last) parts.push({ text: text.slice(last, start), match: false })
    parts.push({ text: text.slice(start, end), match: true })
    last = end
    at = folded.indexOf(q, at + q.length)
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false })
  return parts
}

type AutocompleteHighlightProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The suggestion's text. */
  text: string
  /** What to look for. Defaults to the text in the field. */
  query?: string
}

/** A suggestion's text with every match of the typed text in bold. */
function AutocompleteHighlight({ text, query, className, ...props }: AutocompleteHighlightProps) {
  const render = (q: string) => (
    <span data-slot="autocomplete-highlight" className={cn("min-w-0", className)} {...props}>
      {splitMatches(text, q).map((part, i) =>
        part.match ? (
          <mark key={i} className="bg-transparent font-semibold text-current">
            {part.text}
          </mark>
        ) : (
          <React.Fragment key={i}>{part.text}</React.Fragment>
        ),
      )}
    </span>
  )
  if (query !== undefined) return render(query)
  return <AutocompletePrimitive.Value>{(value: string) => render(value)}</AutocompletePrimitive.Value>
}

/**
 * Base UI's matcher, built on Intl.Collator (case and accents ignored): contains, startsWith and endsWith, each
 * (item, query, itemToString?). Use it to write a filter that looks at several fields.
 */
const useAutocompleteFilter = AutocompletePrimitive.useFilter

export {
  Autocomplete,
  AutocompleteClear,
  AutocompleteCollection,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
  AutocompleteValue,
  useAutocompleteFilter,
  type AutocompleteContentProps,
  type AutocompleteInputProps,
}
