"use client"

// Search bar: the search field of a site header, a table toolbar or a help center, as a real search form.
// SearchBar is a <form role="search"> named by `label`, and it holds the text: `value` + `onValueChange`,
// or `defaultValue`. Enter (or SearchBarSubmit) calls `onSearch(query, formData)`; give the form an `action`
// instead and it submits there like any form, with the text as ?q=. For live filtering, `onQueryChange`
// gets the text as people type, after a pause of `debounce` ms if you set one; clearing calls it at once,
// and Enter runs a waiting call straight away (with neither onSearch nor action, that is all Enter does).
//
// Inside, SearchBarField draws the box (shadcn/ui's InputGroup) around the parts: SearchBarIcon,
// SearchBarInput (type="search", the browser's own clear button hidden), SearchBarClear (only while there
// is text), SearchBarSpinner, SearchBarShortcut (the ⌘K or Ctrl K hint, which also registers the key) and
// SearchBarSubmit. SearchBarAddon holds anything else. SearchBarTrigger is a button drawn like the bar, for
// a search that opens a dialog or command palette; useSearchBar() reads the bar from your own parts.
//
// Keyboard: Enter searches. Escape clears the text, and a second Escape leaves the field. The shortcut
// (⌘K on a Mac and Ctrl K elsewhere by default, or a single key such as "/") focuses the field and
// selects its text from anywhere on the page, but not while you type in another field. Clear puts focus
// back in the field. Built for shadcn/ui; reads only the theme's variables.
//
//   <SearchBar label="Search the docs" onSearch={(query) => router.push(`/search?q=${query}`)}>
//     <SearchBarField>
//       <SearchBarIcon />
//       <SearchBarInput placeholder="Search the docs" />
//       <SearchBarClear />
//       <SearchBarShortcut />
//     </SearchBarField>
//   </SearchBar>
import * as React from "react"
import { SearchIcon, XIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

type SearchBarContextValue = {
  /** The text in the field. */
  value: string
  /** Sets the text as if it was typed: onValueChange and onQueryChange run. */
  setValue: (value: string) => void
  /** Empties the field and puts focus back in it. */
  clear: () => void
  inputRef: React.RefObject<HTMLInputElement | null>
  label: string
  disabled: boolean
}

const SearchBarContext = React.createContext<SearchBarContextValue | null>(null)

/** The bar's text and controls, for your own parts inside a SearchBar. */
function useSearchBar() {
  const context = React.useContext(SearchBarContext)
  if (!context) throw new Error("SearchBar parts must be inside <SearchBar>.")
  return context
}

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") ref(node)
  else if (ref) (ref as React.RefObject<T | null>).current = node
}

// ---------------------------------------------------------------------------------------------
// Keyboard shortcuts: "mod+k" (⌘K on a Mac, Ctrl K elsewhere), "mod+shift+f", or one key such as "/".

type Shortcut = { key: string; mod: boolean; shift: boolean }

function parseShortcut(shortcut: string): Shortcut {
  const parts = shortcut.toLowerCase().split("+")
  const key = parts.pop() || "k"
  return { key, mod: parts.includes("mod"), shift: parts.includes("shift") }
}

const isMacAgent = () => /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
const subscribeNever = () => () => {}

/** ⌘ on Apple keyboards, Ctrl elsewhere. The server render says Ctrl; a Mac swaps in ⌘ after hydration. */
function useIsMac() {
  return React.useSyncExternalStore(subscribeNever, isMacAgent, () => false)
}

const keyName = (key: string) => (key.length === 1 ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1))

function shortcutKeys({ key, mod, shift }: Shortcut, mac: boolean) {
  return [mod ? (mac ? "⌘" : "Ctrl") : null, shift ? (mac ? "⇧" : "Shift") : null, keyName(key)].filter((k): k is string => k !== null)
}

/** The aria-keyshortcuts value: "Meta+K", "Control+K" or "/". */
function ariaShortcut({ key, mod, shift }: Shortcut, mac: boolean) {
  return [mod ? (mac ? "Meta" : "Control") : null, shift ? "Shift" : null, keyName(key)].filter(Boolean).join("+")
}

function matchesShortcut(event: KeyboardEvent, { key, mod, shift }: Shortcut, mac: boolean) {
  if (event.key.toLowerCase() !== key || event.altKey) return false
  if ((mac ? event.metaKey : event.ctrlKey) !== mod || (mac ? event.ctrlKey : event.metaKey)) return false
  // Shift counts for letters; "/" or "?" need it on some keyboard layouts just to type the key.
  return /^[a-z]$/.test(key) ? event.shiftKey === shift : true
}

const NOT_TEXT = new Set(["button", "checkbox", "color", "file", "image", "radio", "range", "reset", "submit"])

function isTypingField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true
  return target instanceof HTMLInputElement && !NOT_TEXT.has(target.type)
}

/** Listens for the shortcut on the document and calls onTrigger with the element it belongs to. */
function useShortcut<T extends HTMLElement>(shortcut: string | false, own: React.RefObject<T | null>, onTrigger: (element: T) => void) {
  const trigger = React.useEffectEvent(onTrigger)
  React.useEffect(() => {
    if (!shortcut) return
    const spec = parseShortcut(shortcut)
    const mac = isMacAgent()
    const onKeyDown = (event: KeyboardEvent) => {
      const element = own.current
      if (!element || event.defaultPrevented || event.isComposing || !matchesShortcut(event, spec, mac)) return
      // Typing in another field, or the element is hidden or behind an open modal dialog: leave the key alone.
      if (event.target !== element && isTypingField(event.target)) return
      if (!element.getClientRects().length) return
      const modal = event.target instanceof Element ? event.target.closest('[aria-modal="true"]') : null
      if (modal && !modal.contains(element)) return
      event.preventDefault()
      trigger(element)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [shortcut, own])
}

function ShortcutKeys({ keys }: { keys: string[] }) {
  return (
    <KbdGroup data-slot="search-bar-keys" aria-hidden="true">
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </KbdGroup>
  )
}

// ---------------------------------------------------------------------------------------------
// The parts

type SearchBarProps = Omit<React.ComponentProps<"form">, "defaultValue"> & {
  value?: string
  defaultValue?: string
  /** Every change of the text, as it happens. */
  onValueChange?: (value: string) => void
  /** The text as people type, after `debounce` ms without typing; at once when it is cleared or on Enter. */
  onQueryChange?: (query: string) => void
  /** Milliseconds to wait after the last keystroke before onQueryChange. 0 (the default) calls it on every change. */
  debounce?: number
  /** Enter or the submit button, with the trimmed text and the form's data (a Select's `name`, hidden inputs...). */
  onSearch?: (query: string, data: FormData) => void
  /** Names the search landmark and, unless you label it yourself, the input. */
  label?: string
  disabled?: boolean
}

/** The search form: holds the text and names the search landmark. Put SearchBarField inside it. */
function SearchBar({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onQueryChange,
  debounce = 0,
  onSearch,
  label = "Search",
  disabled = false,
  action,
  className,
  onSubmit,
  children,
  ...props
}: SearchBarProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const value = valueProp ?? uncontrolled
  const inputRef = React.useRef<HTMLInputElement | null>(null)
  const timer = React.useRef<number | undefined>(undefined)
  const waiting = React.useRef(false)

  React.useEffect(() => {
    const pending = timer
    return () => window.clearTimeout(pending.current)
  }, [])

  const emitQuery = (next: string, now = false) => {
    window.clearTimeout(timer.current)
    waiting.current = false
    if (!onQueryChange) return
    if (now || debounce <= 0 || next === "") {
      onQueryChange(next)
      return
    }
    waiting.current = true
    timer.current = window.setTimeout(() => {
      waiting.current = false
      onQueryChange(next)
    }, debounce)
  }

  const setValue = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
    emitQuery(next)
  }

  const clear = () => {
    setValue("")
    inputRef.current?.focus()
  }

  return (
    <SearchBarContext.Provider value={{ value, setValue, clear, inputRef, label, disabled }}>
      <form
        role="search"
        aria-label={props["aria-labelledby"] ? undefined : label}
        data-slot="search-bar"
        data-disabled={disabled || undefined}
        className={cn("w-full min-w-0", className)}
        action={action}
        onSubmit={(event) => {
          onSubmit?.(event)
          if (disabled) event.preventDefault()
          if (event.defaultPrevented) return
          // Enter doesn't wait for the debounce.
          if (waiting.current) emitQuery(value, true)
          if (onSearch) {
            event.preventDefault()
            onSearch(value.trim(), new FormData(event.currentTarget))
          } else if (!action) {
            // Nothing to search with and nowhere to go: don't reload the page.
            event.preventDefault()
          }
        }}
        {...props}
      >
        {children}
      </form>
    </SearchBarContext.Provider>
  )
}

/** The box that looks like an input (shadcn/ui's InputGroup): icon, input and buttons go inside. */
function SearchBarField({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <InputGroup
      data-slot="search-bar-field"
      className={cn(
        "has-[[data-slot=search-bar-input]:focus-visible]:border-ring has-[[data-slot=search-bar-input]:focus-visible]:ring-3 has-[[data-slot=search-bar-input]:focus-visible]:ring-ring/50",
        className,
      )}
      {...props}
    />
  )
}

/** A slot at the start or end of the field. A click on its empty space focuses the input. */
function SearchBarAddon({ align = "inline-start", onClick, ...props }: React.ComponentProps<typeof InputGroupAddon>) {
  const context = React.useContext(SearchBarContext)
  return (
    <InputGroupAddon
      data-slot="search-bar-addon"
      align={align}
      onClick={(event) => {
        onClick?.(event)
        const target = event.target as Element
        // Not for clicks on controls, nor for ones that bubble up from a portal (a Select's popup) through React.
        if (event.defaultPrevented || !event.currentTarget.contains(target) || target.closest("button, a, input, select, textarea, [role=combobox]")) return
        const input = context?.inputRef.current ?? event.currentTarget.parentElement?.querySelector("input")
        input?.focus()
      }}
      {...props}
    />
  )
}

/** The magnifier at the start of the field; pass children to show another icon. */
function SearchBarIcon({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <SearchBarAddon data-slot="search-bar-icon" align="inline-start" {...props}>
      {children ?? <SearchIcon aria-hidden="true" />}
    </SearchBarAddon>
  )
}

type SearchBarInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "type">

/** The text field: type="search", named "q", labelled by the bar's label unless you label it yourself. */
function SearchBarInput({ className, onChange, onKeyDown, ref, ...props }: SearchBarInputProps) {
  const { value, setValue, inputRef, label, disabled } = useSearchBar()
  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      assignRef(inputRef, node)
      assignRef(ref, node)
    },
    [inputRef, ref],
  )
  return (
    <InputGroupInput
      ref={setRefs}
      data-slot="search-bar-input"
      type="search"
      name="q"
      autoComplete="off"
      enterKeyHint="search"
      aria-label={props["aria-labelledby"] ? undefined : label}
      disabled={disabled}
      value={value}
      onChange={(event) => {
        onChange?.(event)
        setValue(event.target.value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Escape" || event.nativeEvent.isComposing) return
        if (value) {
          // Clear first. Also keeps the browser's own Escape-clear out of it, and a dialog around the bar open.
          event.preventDefault()
          event.stopPropagation()
          setValue("")
        } else {
          event.currentTarget.blur()
        }
      }}
      className={cn("[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none", className)}
      {...props}
    />
  )
}

/** Empties the field and puts focus back in it. Shows only while there is text. */
function SearchBarClear({ children, onClick, "aria-label": ariaLabel = "Clear search", ...props }: React.ComponentProps<typeof InputGroupButton>) {
  const { value, clear, disabled } = useSearchBar()
  if (!value || disabled) return null
  return (
    <SearchBarAddon align="inline-end">
      <InputGroupButton
        data-slot="search-bar-clear"
        size="icon-xs"
        aria-label={ariaLabel}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) clear()
        }}
        {...props}
      >
        {children ?? <XIcon aria-hidden="true" />}
      </InputGroupButton>
    </SearchBarAddon>
  )
}

type SearchBarSpinnerProps = React.ComponentProps<"svg"> & {
  /** Shows the spinner; false renders nothing. */
  loading?: boolean
  /** In place of the icon at the start, or at the end (default). */
  align?: "inline-start" | "inline-end"
}

/** A spinner for results that are on their way. */
function SearchBarSpinner({ loading = true, align = "inline-end", className, "aria-label": ariaLabel = "Searching", ...props }: SearchBarSpinnerProps) {
  if (!loading) return null
  return (
    <SearchBarAddon data-slot="search-bar-spinner" align={align}>
      <Spinner aria-label={ariaLabel} className={cn("text-muted-foreground", className)} {...props} />
    </SearchBarAddon>
  )
}

type SearchBarShortcutProps = React.ComponentProps<"div"> & {
  /** "mod+k" (default: ⌘K on a Mac, Ctrl K elsewhere), "mod+shift+f", or one key such as "/". */
  shortcut?: string
  /** Hide the hint while there is text, so SearchBarClear can take its place (default true). */
  hideWhenFilled?: boolean
}

/** Shows the shortcut and registers it: the keys focus the input and select its text from anywhere on the page. */
function SearchBarShortcut({ shortcut = "mod+k", hideWhenFilled = true, ...props }: SearchBarShortcutProps) {
  const { value, inputRef, disabled } = useSearchBar()
  const mac = useIsMac()
  useShortcut(disabled ? false : shortcut, inputRef, (input) => {
    input.focus()
    input.select()
  })
  // The input announces the shortcut, not this hint (which screen readers skip).
  React.useEffect(() => {
    const input = inputRef.current
    if (!input || disabled) return
    input.setAttribute("aria-keyshortcuts", ariaShortcut(parseShortcut(shortcut), mac))
    return () => {
      input.removeAttribute("aria-keyshortcuts")
    }
  }, [inputRef, shortcut, mac, disabled])
  if (hideWhenFilled && value) return null
  return (
    <SearchBarAddon data-slot="search-bar-shortcut" align="inline-end" aria-hidden="true" {...props}>
      <ShortcutKeys keys={shortcutKeys(parseShortcut(shortcut), mac)} />
    </SearchBarAddon>
  )
}

/** A submit button at the end of the field; "Search" unless you pass children (give an icon an aria-label). */
function SearchBarSubmit({ children, variant = "default", size = "xs", ...props }: Omit<React.ComponentProps<typeof InputGroupButton>, "type">) {
  const { disabled } = useSearchBar()
  return (
    <SearchBarAddon align="inline-end">
      <InputGroupButton data-slot="search-bar-submit" type="submit" variant={variant} size={size} disabled={disabled} {...props}>
        {children ?? "Search"}
      </InputGroupButton>
    </SearchBarAddon>
  )
}

type SearchBarTriggerProps = React.ComponentProps<"button"> & {
  /** The key that presses it from anywhere on the page: "mod+k" by default, "/" or false for none. */
  shortcut?: string | false
}

/**
 * A button drawn like the bar, for a search that opens elsewhere (a dialog, a command palette). Its children are
 * the placeholder-like label; the shortcut clicks it.
 */
function SearchBarTrigger({ className, children, shortcut = "mod+k", ref, ...props }: SearchBarTriggerProps) {
  const mac = useIsMac()
  const own = React.useRef<HTMLButtonElement | null>(null)
  const setRefs = React.useCallback(
    (node: HTMLButtonElement | null) => {
      assignRef(own, node)
      assignRef(ref, node)
    },
    [ref],
  )
  useShortcut(props.disabled ? false : shortcut, own, (button) => button.click())
  const spec = shortcut ? parseShortcut(shortcut) : null
  return (
    <button
      ref={setRefs}
      type="button"
      data-slot="search-bar-trigger"
      aria-haspopup="dialog"
      aria-keyshortcuts={spec ? ariaShortcut(spec, mac) : undefined}
      className={cn(
        "flex h-8 w-full min-w-0 items-center gap-2 rounded-lg border border-input bg-transparent px-2.5 text-sm has-data-[slot=search-bar-keys]:pr-1.5 text-muted-foreground transition-colors outline-none select-none hover:bg-muted/50 hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <SearchIcon aria-hidden="true" />
      <span data-slot="search-bar-trigger-label" className="min-w-0 flex-1 truncate text-left">
        {children ?? "Search…"}
      </span>
      {spec ? <ShortcutKeys keys={shortcutKeys(spec, mac)} /> : null}
    </button>
  )
}

export {
  SearchBar,
  SearchBarField,
  SearchBarAddon,
  SearchBarIcon,
  SearchBarInput,
  SearchBarClear,
  SearchBarSpinner,
  SearchBarShortcut,
  SearchBarSubmit,
  SearchBarTrigger,
  useSearchBar,
}
