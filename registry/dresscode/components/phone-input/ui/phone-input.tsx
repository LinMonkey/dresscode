"use client"

// Phone number input for shadcn/ui. A country picker (the Combobox, searchable by country name, two-letter code
// or calling code) sits inside the field beside a tel input that formats the number as it is typed. The value is
// E.164, "+14155550132", the form SMS providers and most databases expect. Give it a name and a hidden input
// posts that value with the form.
//
// Formatting, country detection and the length check come from libphonenumber-js with its "min" metadata, about
// 37 KB gzipped. Min checks that a number has a possible length for its country; it does not check the digits
// against each country's number ranges. For that, import from "libphonenumber-js/max" instead (about 20 KB more
// gzipped) and call isValid() on the parsed number.
//
// Typing or pasting a number that starts with + switches the country to match: "+44 20 7946 0958" becomes the
// United Kingdom and "020 7946 0958". The placeholder is a sample mobile number for the chosen country.
//
// Flags are SVGs from country-flag-icons (MIT), not emoji: Windows shows emoji flags as two letters. All 245
// together are about 49 KB gzipped, so they load in a chunk of their own once a field is on screen; a plain
// swatch of the same size holds the space until then.
import * as React from "react"
import { AsYouType, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, validatePhoneNumberLength, type CountryCode } from "libphonenumber-js/min"
import metadata from "libphonenumber-js/min/metadata"
import examples from "libphonenumber-js/mobile/examples"
import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@/components/ui/combobox"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

/** "empty", or what libphonenumber-js says about the length: only "complete" is a number you can send to. */
type PhoneStatus = "empty" | "too-short" | "too-long" | "wrong-length" | "complete"

type PhoneInputDetails = {
  /** The chosen country. */
  country: CountryCode
  /** E.164, like "+14155550132". Partial while typing, "" when empty. */
  e164: string
  /** What the field shows, like "(415) 555-0132". */
  national: string
  status: PhoneStatus
}

type CountryOption = { code: CountryCode; name: string; dial: string }

const ALL_COUNTRIES = getCountries()
const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null

function countryName(code: CountryCode, labels?: Partial<Record<CountryCode, string>>) {
  return labels?.[code] ?? regionNames?.of(code) ?? code
}

/** Keeps digits, and a + only at the start. */
function clean(text: string) {
  const plus = /^\s*\+/.test(text)
  return (plus ? "+" : "") + text.replace(/\D/g, "")
}

const countDigits = (text: string) => text.replace(/[^\d+]/g, "").length

function describe(text: string, country: CountryCode): PhoneInputDetails {
  const input = clean(text)
  if (!input.replace("+", "")) return { country, e164: "", national: input, status: "empty" }
  const formatter = new AsYouType(country)
  let national = formatter.input(input)
  // Typed after "+44", a number comes without its national prefix ("20 7946 0958", not "020…"), and the national
  // format leaves it as one run of digits. Group it the international way instead.
  if (!input.startsWith("+") && /^\d{5,}$/.test(national)) {
    const code = `+${getCountryCallingCode(country)} `
    const grouped = new AsYouType().input(code + input)
    if (grouped.startsWith(code)) national = grouped.slice(code.length)
  }
  const length = validatePhoneNumberLength(input, country)
  const status: PhoneStatus = length === undefined ? "complete" : length === "TOO_LONG" ? "too-long" : length === "INVALID_LENGTH" ? "wrong-length" : "too-short"
  return { country, e164: formatter.getNumberValue() ?? "", national, status }
}

/** Shared calling codes (+1, +7, +44…): stay in the current country if it has the code, else take the code's main one. */
function countryForCallingCode(code: string, current: CountryCode, allowed: readonly CountryCode[]) {
  const shared = metadata.country_calling_codes[code] as CountryCode[] | undefined
  if (!shared) return undefined
  if (shared.includes(current) && allowed.includes(current)) return current
  return shared.find((c) => allowed.includes(c))
}

function fromE164(value: string, fallback: CountryCode) {
  if (!value) return { country: fallback, text: "" }
  const parsed = parsePhoneNumberFromString(value)
  // Some ranges, like the UK's 07700 900xxx kept for films, match no country's patterns: go by the calling code.
  const country = parsed ? (parsed.country ?? countryForCallingCode(parsed.countryCallingCode, fallback, ALL_COUNTRIES)) : undefined
  if (parsed && country) return { country, text: describe(parsed.formatNational(), country).national }
  return { country: fallback, text: value }
}

// Flags: one module with every flag, fetched once per page the first time a flag is drawn.
type FlagSet = Partial<Record<string, string>>
let flagSet: FlagSet | null = null
let flagRequest: Promise<void> | null = null
const flagListeners = new Set<() => void>()
const flagUrls = new Map<string, string>()

function subscribeFlags(listener: () => void) {
  flagListeners.add(listener)
  flagRequest ??= import("country-flag-icons/string/3x2").then((flags) => {
    flagSet = flags as unknown as FlagSet
    flagListeners.forEach((l) => l())
  })
  return () => {
    flagListeners.delete(listener)
  }
}

function flagUrl(code: string) {
  const svg = flagSet?.[code]
  if (!svg) return undefined
  let url = flagUrls.get(code)
  if (!url) {
    url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
    flagUrls.set(code, url)
  }
  return url
}

function CountryFlag({ country, className, style, ...props }: React.ComponentProps<"span"> & { country: CountryCode }) {
  const flags = React.useSyncExternalStore(
    subscribeFlags,
    () => flagSet,
    () => null,
  )
  const image = flags ? flagUrl(country) : undefined
  return (
    <span
      aria-hidden
      data-slot="country-flag"
      className={cn("inline-block aspect-[3/2] h-3.5 shrink-0 rounded-[2px] bg-muted bg-cover bg-center shadow-[0_0_0_1px_var(--border)]", className)}
      style={{ ...style, backgroundImage: image }}
      {...props}
    />
  )
}

type PhoneInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "size"> & {
  /** E.164, like "+14155550132". */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, details: PhoneInputDetails) => void
  country?: CountryCode
  defaultCountry?: CountryCode
  onCountryChange?: (country: CountryCode) => void
  /** Limit the picker, say to the countries you ship to. All 245 by default. */
  countries?: readonly CountryCode[]
  /** Country names in another language, like { DE: "Deutschland" }. English from Intl.DisplayNames otherwise. */
  labels?: Partial<Record<CountryCode, string>>
  /** Show only the flag in the picker button, not the calling code. */
  compact?: boolean
  /** Text for the search box in the picker. */
  searchPlaceholder?: string
}

function PhoneInput({
  value,
  defaultValue,
  onValueChange,
  country: countryProp,
  defaultCountry = "US",
  onCountryChange,
  countries = ALL_COUNTRIES,
  labels,
  compact = false,
  searchPlaceholder = "Country or code",
  name,
  className,
  disabled,
  placeholder,
  onKeyDown,
  ref,
  ...props
}: PhoneInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const pendingCaret = React.useRef<number | null>(null)
  const picked = React.useRef(false)
  const [state, setState] = React.useState(() => fromE164(value ?? defaultValue ?? "", countryProp ?? defaultCountry))
  const [seenValue, setSeenValue] = React.useState(value)
  const country = countryProp ?? state.country
  const current = describe(state.text, country)

  // A new value from the parent: show it, unless it is the number already in the field.
  if (value !== undefined && value !== seenValue) {
    setSeenValue(value)
    if (value !== current.e164) setState(fromE164(value, country))
  }
  // A new country from the parent: show the digits in its format.
  const [seenCountry, setSeenCountry] = React.useState(country)
  if (country !== seenCountry) {
    setSeenCountry(country)
    if (state.text && current.national !== state.text) setState({ country, text: current.national })
  }

  const options = React.useMemo<CountryOption[]>(
    () => countries.map((code) => ({ code, name: countryName(code, labels), dial: getCountryCallingCode(code) })).sort((a, b) => a.name.localeCompare(b.name, "en")),
    [countries, labels],
  )
  const selected = options.find((o) => o.code === country) ?? null
  const example = React.useMemo(() => getExampleNumber(country, examples)?.formatNational(), [country])

  function commit(text: string, nextCountry: CountryCode, caretDigits: number) {
    const next = describe(text, nextCountry)
    pendingCaret.current = caretDigits
    setState({ country: nextCountry, text: next.national })
    if (nextCountry !== country) onCountryChange?.(nextCountry)
    setSeenValue(next.e164)
    onValueChange?.(next.e164, next)
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const raw = event.target.value
    const caret = event.target.selectionStart ?? raw.length
    if (/^\s*\+/.test(raw)) {
      // An international number: find its country, then show the rest in that country's format.
      const intl = new AsYouType()
      intl.input(clean(raw))
      const code = intl.getCallingCode()
      const detected = intl.getCountry()
      const target = detected && countries.includes(detected) ? detected : code ? countryForCallingCode(code, country, countries) : undefined
      if (target) {
        const number = intl.getNumber()
        commit(number?.isPossible() ? number.formatNational() : clean(raw).slice(1 + (code?.length ?? 0)), target, Infinity)
        return
      }
    }
    commit(raw, country, countDigits(raw.slice(0, caret)))
  }

  // Backspace or Delete next to a space or bracket removes the nearest digit, not the formatting.
  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const { selectionStart: start, selectionEnd: end, value: text } = event.currentTarget
    if (start === null || start !== end) return
    if (event.key === "Backspace" && start > 0 && !/[\d+]/.test(text[start - 1])) {
      let i = start - 1
      while (i >= 0 && !/\d/.test(text[i])) i--
      if (i < 0) return
      event.preventDefault()
      commit(text.slice(0, i) + text.slice(i + 1), country, countDigits(text.slice(0, i)))
    } else if (event.key === "Delete" && start < text.length && !/[\d+]/.test(text[start])) {
      let i = start
      while (i < text.length && !/\d/.test(text[i])) i++
      if (i >= text.length) return
      event.preventDefault()
      commit(text.slice(0, i) + text.slice(i + 1), country, countDigits(text.slice(0, start)))
    }
  }

  // After formatting adds or removes spaces, put the caret back after the same number of digits.
  React.useLayoutEffect(() => {
    const want = pendingCaret.current
    const input = inputRef.current
    if (want === null || !input) return
    pendingCaret.current = null
    if (document.activeElement !== input) return
    let pos = 0
    if (want === Infinity) pos = input.value.length
    else for (let seen = 0; pos < input.value.length && seen < want; pos++) if (/[\d+]/.test(input.value[pos])) seen++
    input.setSelectionRange(pos, pos)
  })

  const setRefs = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )

  const label = selected ? `${selected.name}, +${selected.dial}` : country

  return (
    <InputGroup className={className} data-disabled={disabled ? true : undefined}>
      {/* The addon's own click handler focuses the first input inside the group, which would be the Combobox's
          hidden one; clicks from the picker (its popup too, through the portal) bubble here. Only a click on the
          addon's padding should reach the number field. */}
      <InputGroupAddon
        align="inline-start"
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus()
        }}
      >
        <Combobox
          items={options}
          value={selected}
          onValueChange={(option: CountryOption | null) => {
            if (!option) return
            picked.current = true
            commit(state.text, option.code, Infinity)
          }}
          itemToStringLabel={(o: CountryOption) => o.name}
          itemToStringValue={(o: CountryOption) => o.code}
          filter={(o: CountryOption, query: string) => {
            const q = query.trim().toLowerCase().replace(/^\+/, "")
            return !q || o.name.toLowerCase().includes(q) || o.code.toLowerCase() === q || o.dial.startsWith(q)
          }}
          onOpenChange={(open: boolean) => {
            if (open) picked.current = false
          }}
          // After picking a country, typing goes on in the number field. Escape goes back to the button.
          onOpenChangeComplete={(open: boolean) => {
            if (!open && picked.current) inputRef.current?.focus()
          }}
          disabled={disabled}
        >
          <ComboboxTrigger aria-label={`Country: ${label}`} render={<InputGroupButton variant="ghost" size="xs" className="gap-1.5 font-normal text-foreground tabular-nums" />}>
            <CountryFlag country={country} />
            {compact ? null : <span>+{selected?.dial ?? getCountryCallingCode(country)}</span>}
          </ComboboxTrigger>
          <ComboboxContent className="w-72">
            <ComboboxInput showTrigger={false} placeholder={searchPlaceholder} aria-label="Search countries">
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxEmpty>No country matches.</ComboboxEmpty>
            <ComboboxList>
              {(o: CountryOption) => (
                <ComboboxItem key={o.code} value={o}>
                  <CountryFlag country={o.code} />
                  <span className="min-w-0 flex-1 truncate">{o.name}</span>
                  <span className="text-muted-foreground tabular-nums">+{o.dial}</span>
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </InputGroupAddon>
      <InputGroupInput
        ref={setRefs}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder={placeholder ?? example}
        disabled={disabled}
        value={state.text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="tabular-nums"
        {...props}
      />
      {name ? <input type="hidden" name={name} value={current.e164} disabled={disabled} /> : null}
    </InputGroup>
  )
}

export { CountryFlag, PhoneInput, type PhoneInputDetails, type PhoneInputProps, type PhoneStatus }
