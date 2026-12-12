"use client"

// Tag input: a text field that turns what people type into tags. Enter or a comma makes a tag, pasting
// "red, green; blue" makes three, Backspace in the empty field reaches back to the last one, and each tag
// has its own remove button. The value is a plain string[]; for picking several values from a fixed
// list, use a multi select instead.
//
//   <TagInput value={tags} onValueChange={setTags} placeholder="Add a tag" />
//
// Rules: transform cleans each tag (default: trims it), validate returns a message to refuse one (shown
// under the field and read out), max caps how many, and duplicates are refused unless allowDuplicates
// (case is ignored when comparing; the tag already there flashes). suggestions shows a list as people
// type, on Base UI's Autocomplete; choosing one adds it. With a name, each tag is posted as its own hidden
// input, so FormData.getAll(name) gives the array.
//
// Keyboard: Enter or a delimiter adds the text as a tag. With the field empty, Backspace or ArrowLeft
// moves to the last tag's remove button; there ArrowLeft and ArrowRight move between tags, Backspace or
// Delete removes the tag, and ArrowRight past the last one (or typing) goes back to the field. Each add,
// remove and refusal is announced in a polite live region. Reads only shadcn/ui's theme variables.
import * as React from "react"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type TagInputTagState = { index: number; flash: boolean; disabled: boolean }

type TagInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "size" | "max"> & {
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (tags: string[]) => void
  /** The text not yet made into a tag. */
  inputValue?: string
  onInputValueChange?: (text: string) => void
  /** Keys that turn the text into a tag, besides Enter. Default: [","]. */
  delimiters?: string[]
  /** Pasted text is split on this into several tags. Default: commas, semicolons, tabs and new lines. false keeps it whole. */
  pasteSplit?: RegExp | false
  /** Cleans the text before it becomes a tag. Default: trims it. An empty result adds nothing. */
  transform?: (text: string) => string
  /** Return a message to refuse a tag, or nothing to accept it. */
  validate?: (tag: string, tags: string[]) => string | null | undefined
  /** The most tags; past it, the field says so instead of adding. */
  max?: number
  allowDuplicates?: boolean
  /** Suggestions shown as people type; the ones already added are left out. */
  suggestions?: string[]
  /** Draw a tag yourself, usually a TagInputTag with your own classes. */
  renderTag?: (tag: string, state: TagInputTagState) => React.ReactNode
  /** The list of tags' accessible name. Default: "Tags". */
  tagsLabel?: string
  /** Marks the field invalid from outside, such as a form's own check. */
  invalid?: boolean
  /** Classes for the box (className goes on the wrapper around the box and its message). */
  boxClassName?: string
  /** Classes for the text field inside the box. */
  inputClassName?: string
  /** Words read out after each change; replace them to translate. */
  messages?: Partial<TagInputMessages>
}

type TagInputMessages = {
  added: (tags: string[], total: number) => string
  removed: (tag: string, total: number) => string
  duplicate: (tag: string) => string
  max: (max: number) => string
  skipped: (count: number) => string
}

const MESSAGES: TagInputMessages = {
  added: (tags, total) => `Added ${tags.length === 1 ? tags[0] : `${tags.length} tags`}. ${total} in all.`,
  removed: (tag, total) => `Removed ${tag}. ${total} left.`,
  duplicate: (tag) => `${tag} is already added.`,
  max: (max) => `You can add up to ${max}.`,
  skipped: (count) => `${count} skipped.`,
}

const PASTE_SPLIT = /[,;\t\n\r]+/

/** The place of the tag whose remove button an event came from, or null. */
function tagIndexOf(target: EventTarget) {
  const button = target instanceof Element ? target.closest('[data-slot="tag-input-remove"]') : null
  const index = button?.closest("li")?.getAttribute("data-index")
  return index == null ? null : Number(index)
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(defaultValue)
  const current = value === undefined ? own : value
  const set = (next: T) => {
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  return [current, set] as const
}

function TagInput({
  value: valueProp,
  defaultValue = [],
  onValueChange,
  inputValue: inputValueProp,
  onInputValueChange,
  delimiters = [","],
  pasteSplit = PASTE_SPLIT,
  transform = (text) => text.trim(),
  validate,
  max,
  allowDuplicates = false,
  suggestions,
  renderTag,
  tagsLabel = "Tags",
  invalid = false,
  name,
  disabled = false,
  className,
  boxClassName,
  inputClassName,
  messages: messagesProp,
  id: idProp,
  onKeyDown,
  onPaste,
  placeholder,
  "aria-describedby": describedBy,
  ...props
}: TagInputProps) {
  const [tags, setTags] = useControllable(valueProp, defaultValue, onValueChange)
  const [text, setText] = useControllable(inputValueProp, "", onInputValueChange)
  const [error, setError] = React.useState<string | null>(null)
  const [flash, setFlash] = React.useState<string | null>(null)
  const [said, setSaid] = React.useState("")
  const [highlighted, setHighlighted] = React.useState(false)
  const messages = { ...MESSAGES, ...messagesProp }
  const box = React.useRef<HTMLDivElement>(null)
  const input = React.useRef<HTMLInputElement>(null)
  const autoId = React.useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const full = max !== undefined && tags.length >= max

  React.useEffect(() => {
    if (!flash) return
    const timer = window.setTimeout(() => setFlash(null), 900)
    return () => window.clearTimeout(timer)
  }, [flash])

  const same = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0

  /** Tries each piece in turn; returns whether all of them were added. */
  function add(pieces: string[]) {
    const next = [...tags]
    const added: string[] = []
    let refusal: string | null = null
    let skipped = 0
    for (const piece of pieces) {
      const tag = transform(piece)
      if (!tag) continue
      let reason: string | null = null
      const existing = allowDuplicates ? undefined : next.find((t) => same(t, tag))
      if (existing !== undefined) {
        reason = messages.duplicate(existing)
        setFlash(existing)
      } else if (max !== undefined && next.length >= max) reason = messages.max(max)
      else reason = validate?.(tag, next) ?? null
      if (reason) {
        refusal ??= reason
        skipped++
        continue
      }
      next.push(tag)
      added.push(tag)
    }
    if (added.length) setTags(next)
    setSaid([added.length ? messages.added(added, next.length) : "", refusal ?? "", added.length && skipped ? messages.skipped(skipped) : ""].filter(Boolean).join(" "))
    setError(refusal ? (added.length ? `${refusal} ${messages.skipped(skipped)}` : refusal) : null)
    return refusal === null
  }

  /** Focuses a tag's remove button, by the tag's place in the list. */
  function focusTag(index: number) {
    box.current?.querySelectorAll<HTMLButtonElement>('[data-slot="tag-input-remove"]')[index]?.focus()
  }

  function remove(index: number, focusAfter: boolean) {
    const tag = tags[index]
    if (tag === undefined || disabled) return
    const next = tags.filter((_, i) => i !== index)
    setTags(next)
    setError(null)
    setSaid(messages.removed(tag, next.length))
    if (focusAfter) {
      // The tag before it, or the field when it was the first.
      window.requestAnimationFrame(() => (index > 0 ? focusTag(index - 1) : input.current?.focus()))
    }
  }

  function commit() {
    if (!text.trim()) return
    if (add([text])) setText("")
  }

  /**
   * New text in the field. Phone keyboards often type a comma without a key event, so a delimiter that
   * arrives in the text also ends a tag: what comes before it is added, what follows stays.
   */
  function changeText(next: string) {
    setError(null)
    const chars = delimiters.filter((key) => key.length === 1 && next.includes(key))
    if (!chars.length) return setText(next)
    const pieces = next.split(new RegExp(`[${chars.map((char) => char.replace(/[\\\]^-]/g, "\\$&")).join("")}]`))
    const rest = pieces.pop() ?? ""
    setText(add(pieces) ? rest : pieces.join(chars[0]) + rest)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.nativeEvent.isComposing) return
    // With a suggestion highlighted, Enter belongs to the list: it adds that suggestion.
    if (event.key === "Enter" && highlighted) return
    if (event.key === "Enter" || delimiters.includes(event.key)) {
      if (event.key === "Enter" && !text.trim()) return
      event.preventDefault()
      commit()
      return
    }
    // An email or number field has no caret position to read, so an empty field counts as the start.
    const field = event.currentTarget
    const caretAtStart = !field.value || (field.selectionStart === 0 && field.selectionEnd === 0)
    if ((event.key === "Backspace" || event.key === "ArrowLeft") && caretAtStart && tags.length) {
      event.preventDefault()
      focusTag(tags.length - 1)
    }
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    onPaste?.(event)
    if (event.defaultPrevented || !pasteSplit) return
    const pasted = event.clipboardData.getData("text")
    const pieces = pasted.split(pasteSplit)
    if (pieces.filter((piece) => piece.trim()).length < 2) return
    event.preventDefault()
    add([text + pieces[0], ...pieces.slice(1)])
    setText("")
  }

  function handleTagKeyDown(event: React.KeyboardEvent, index: number) {
    if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault()
      remove(index, true)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      focusTag(Math.max(0, index - 1))
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      if (index < tags.length - 1) focusTag(index + 1)
      else input.current?.focus()
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Typing goes to the field.
      input.current?.focus()
    }
  }

  const describedByAll = [describedBy, error ? messageId : null].filter(Boolean).join(" ") || undefined
  const fieldProps = {
    ...props,
    "data-slot": "tag-input-field",
    id,
    ref: input,
    disabled,
    placeholder: full ? undefined : placeholder,
    // Wide enough for the placeholder, so it wraps to its own line instead of being cut off.
    style: { minWidth: placeholder && !full ? `min(100%, ${Math.ceil(placeholder.length * 0.9) + 2}ch)` : undefined, ...props.style },
    "aria-invalid": invalid || error ? true : undefined,
    "aria-describedby": describedByAll,
    onKeyDown: handleKeyDown,
    onPaste: handlePaste,
    className: cn("h-6 min-w-20 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm", inputClassName),
  }

  const field = suggestions ? (
    <AutocompletePrimitive.Input {...fieldProps} />
  ) : (
    <input {...fieldProps} value={text} onChange={(event) => changeText(event.target.value)} autoComplete="off" />
  )

  const body = (
    <div
      ref={box}
      data-slot="tag-input-box"
      data-disabled={disabled || undefined}
      onPointerDown={(event) => {
        // A press on the box's empty space puts the caret in the field.
        if (event.target === event.currentTarget) {
          event.preventDefault()
          input.current?.focus()
        }
      }}
      className={cn(
        "flex min-h-8 w-full min-w-0 cursor-text flex-wrap items-center gap-1 rounded-lg border border-input px-1 py-[3px] transition-colors dark:bg-input/30",
        "has-[[data-slot=tag-input-field]:focus-visible]:border-ring has-[[data-slot=tag-input-field]:focus-visible]:ring-3 has-[[data-slot=tag-input-field]:focus-visible]:ring-ring/50",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
        "data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:data-disabled:bg-input/80",
        boxClassName,
      )}
    >
      {tags.length > 0 && (
        <ul
          role="list"
          aria-label={tagsLabel}
          className="contents"
          // The remove buttons' clicks and keys land here, and each button's list item says which tag it is.
          onClick={(event) => {
            const index = tagIndexOf(event.target)
            if (index !== null) remove(index, true)
          }}
          onKeyDown={(event) => {
            const index = tagIndexOf(event.target)
            if (index !== null) handleTagKeyDown(event, index)
          }}
        >
          {tags.map((tag, index) => {
            const state: TagInputTagState = { index, flash: flash === tag, disabled }
            return (
              <li key={`${tag}-${index}`} data-index={index} className="flex max-w-full min-w-0">
                <TagInputContext.Provider value={state}>{renderTag ? renderTag(tag, state) : <TagInputTag>{tag}</TagInputTag>}</TagInputContext.Provider>
              </li>
            )
          })}
        </ul>
      )}
      {field}
    </div>
  )

  return (
    <div data-slot="tag-input" className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      {suggestions ? (
        <AutocompletePrimitive.Root
          items={suggestions.filter((item) => allowDuplicates || !tags.some((tag) => same(tag, item)))}
          value={text}
          onValueChange={(next, details) => {
            if (details.reason === "item-press") return
            changeText(next)
          }}
          onItemHighlighted={(item) => setHighlighted(item !== undefined)}
          disabled={disabled}
        >
          {body}
          <AutocompletePrimitive.Portal>
            <AutocompletePrimitive.Positioner anchor={box} sideOffset={6} align="start" className="isolate z-50">
              <AutocompletePrimitive.Popup
                data-slot="tag-input-suggestions"
                className="max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-empty:hidden data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
              >
                <AutocompletePrimitive.List className="max-h-64 scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0">
                  {(item: string) => (
                    <AutocompletePrimitive.Item
                      key={item}
                      value={item}
                      onClick={() => {
                        if (add([item])) setText("")
                      }}
                      className="relative flex w-full cursor-default items-center rounded-md px-1.5 py-1 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                    >
                      {item}
                    </AutocompletePrimitive.Item>
                  )}
                </AutocompletePrimitive.List>
              </AutocompletePrimitive.Popup>
            </AutocompletePrimitive.Positioner>
          </AutocompletePrimitive.Portal>
        </AutocompletePrimitive.Root>
      ) : (
        body
      )}
      {error && (
        <p id={messageId} data-slot="tag-input-message" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {name && tags.map((tag, index) => <input key={`${tag}-${index}`} type="hidden" name={name} value={tag} disabled={disabled} />)}
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  )
}

type TagInputContextValue = TagInputTagState

const TagInputContext = React.createContext<TagInputContextValue | null>(null)

type TagInputTagProps = React.ComponentProps<typeof Badge> & {
  /** The remove button's accessible name. Default: "Remove" and the tag's text. */
  removeLabel?: string
}

/**
 * One tag: a Badge with a remove button. Use it inside renderTag to change its look; the TagInput around
 * it handles the remove button's clicks and keys, and flashes the tag when someone adds it again.
 */
function TagInputTag({ className, children, removeLabel, variant = "secondary", ...props }: TagInputTagProps) {
  const context = React.useContext(TagInputContext)
  const label = removeLabel ?? (typeof children === "string" ? `Remove ${children}` : "Remove")
  return (
    <Badge
      data-slot="tag-input-tag"
      data-flash={context?.flash || undefined}
      variant={variant}
      className={cn("h-6 max-w-full min-w-0 gap-1 rounded-md pr-0.5 pl-2 transition-shadow data-flash:ring-2 data-flash:ring-ring", className)}
      {...props}
    >
      {typeof children === "string" ? <span className="truncate">{children}</span> : children}
      <Button
        data-slot="tag-input-remove"
        type="button"
        variant="ghost"
        size="icon-xs"
        tabIndex={-1}
        aria-label={label}
        disabled={context?.disabled}
        className="size-5 rounded-sm text-current opacity-60 hover:bg-foreground/10 hover:text-current hover:opacity-100 focus-visible:opacity-100 active:not-aria-[haspopup]:translate-y-0"
      >
        <XIcon />
      </Button>
    </Badge>
  )
}

export { TagInput, TagInputTag }
export type { TagInputMessages, TagInputProps, TagInputTagState }
