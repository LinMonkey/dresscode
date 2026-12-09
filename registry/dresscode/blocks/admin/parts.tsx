"use client"

// The working parts the screens share: a filter whose marker glides to the picked option, a search box, a
// select from a list, a column head that sorts, a labeled field, the pager under a list, a number that
// counts to its new value, a reader for one value of the query string, and a CSV download.
// Everything that moves stands still when the visitor asks for reduced motion.
import { ArrowDown, ArrowUp, ArrowUpDown, Search, X } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense, useLayoutEffect, useRef, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TableHead } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

const stillMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * One marker that slides to the pressed item of a group. Put `group` on the group and `frame` on an
 * empty <span> inside it; the span gets --x, --y, --w and --h from the item with aria-pressed="true".
 * It is measured again whenever `key` changes or the group changes size, and an item that is off the
 * edge of a group that scrolls sideways is brought into view.
 */
export function useGlide(key: unknown) {
  const group = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const el = group.current
    const fr = frame.current
    if (!el || !fr) return
    const place = () => {
      const item = el.querySelector<HTMLElement>('[aria-pressed="true"]')
      fr.hidden = !item
      if (!item) return null
      fr.style.setProperty("--x", `${item.offsetLeft}px`)
      fr.style.setProperty("--y", `${item.offsetTop}px`)
      fr.style.setProperty("--w", `${item.offsetWidth}px`)
      fr.style.setProperty("--h", `${item.offsetHeight}px`)
      el.dataset.frame = "on"
      return item
    }
    const item = place()
    if (item && el.scrollWidth > el.clientWidth) {
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0
      const behavior = stillMotion() || !fr.dataset.ready ? "instant" : "smooth"
      if (item.offsetLeft < el.scrollLeft + pad) el.scrollTo({ left: item.offsetLeft - pad, behavior })
      else if (item.offsetLeft + item.offsetWidth > el.scrollLeft + el.clientWidth - pad) el.scrollTo({ left: item.offsetLeft + item.offsetWidth - el.clientWidth + pad, behavior })
    }
    // It slides only between picks: not into its first place, and not while the window is resized.
    let raf = requestAnimationFrame(() => {
      fr.dataset.ready = "on"
    })
    const resized = new ResizeObserver(() => {
      delete fr.dataset.ready
      place()
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        fr.dataset.ready = "on"
      })
    })
    resized.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      resized.disconnect()
    }
  }, [key])

  return { group, frame }
}

export type Option<T extends string> = { value: T; label: string; count?: number }

/** A row of filters, one of them picked, with a marker that glides to it. On a narrow screen the row scrolls. */
export function Segmented<T extends string>({
  value,
  onValueChange,
  options,
  label,
  className,
}: {
  value: T
  onValueChange: (value: T) => void
  options: Option<T>[]
  /** What the filters choose, for screen readers: "Order status". */
  label: string
  className?: string
}) {
  const { group, frame } = useGlide(`${value} ${options.map((o) => o.count ?? "").join(" ")}`)
  return (
    <ToggleGroup
      ref={group}
      spacing={0}
      value={[value]}
      onValueChange={(v) => {
        if (v[0]) onValueChange(v[0] as T)
      }}
      aria-label={label}
      className={cn("ad-seg", className)}
    >
      {options.map((o) => (
        <ToggleGroupItem key={o.value} value={o.value} className="dc-flat ad-seg-item">
          {o.label}
          {o.count != null ? <span className="ad-seg-count">{o.count}</span> : null}
        </ToggleGroupItem>
      ))}
      <span ref={frame} className="ad-seg-glide" aria-hidden="true" hidden />
    </ToggleGroup>
  )
}

/** A number that counts to its new value when it changes. The page renders the value itself. */
export function Tween({ value, format = (n: number) => String(Math.round(n)), ms = 460 }: { value: number; format?: (n: number) => string; ms?: number }) {
  const el = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  const fmt = useRef(format)
  useLayoutEffect(() => {
    fmt.current = format
  })
  useLayoutEffect(() => {
    const node = el.current
    const from = shown.current
    shown.current = value
    if (!node || from === value || stillMotion()) return
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      node.textContent = fmt.current(from + (value - from) * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    node.textContent = fmt.current(from)
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      node.textContent = fmt.current(value)
    }
  }, [value, ms])
  return <span ref={el}>{format(value)}</span>
}

function ParamReader({ name, onValue }: { name: string; onValue: (value: string | null) => void }) {
  const value = useSearchParams().get(name)
  // The newest function is kept aside, so a screen may pass one written in place: only a new value calls it.
  const latest = useRef(onValue)
  useLayoutEffect(() => {
    latest.current = onValue
  })
  useLayoutEffect(() => {
    latest.current(value)
  }, [value])
  return null
}

/**
 * Hands one value of the query string to `onValue`, now and whenever it changes. It renders nothing and
 * waits on its own, so a screen that opens on a default (the best seller, the first tab) is prerendered
 * whole and is not built twice.
 */
export function Param(props: { name: string; onValue: (value: string | null) => void }) {
  return (
    <Suspense fallback={null}>
      <ParamReader {...props} />
    </Suspense>
  )
}

/** Writes one value into the query string without a navigation, so a reload or a shared link keeps it. */
export function writeParam(name: string, value: string | null) {
  const url = new URL(window.location.href)
  if (value == null || value === "") url.searchParams.delete(name)
  else url.searchParams.set(name, value)
  window.history.replaceState(window.history.state, "", url)
}

/** "1 2 3 … 30" around the open page. */
function pagesAround(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages)
  const list = [...new Set(page <= 3 ? [1, 2, 3, 4, pages] : page >= pages - 2 ? [1, pages - 3, pages - 2, pages - 1, pages] : near)].sort((a, b) => a - b)
  return list.flatMap((n, i) => (i && n - list[i - 1] > 1 ? ["gap" as const, n] : [n]))
}

/** The foot of a list: how many rows are showing, and the pages. */
export function Pager({
  page,
  per,
  total,
  noun,
  onPage,
  children,
}: {
  page: number
  per: number
  total: number
  noun: string
  onPage: (page: number) => void
  children?: ReactNode
}) {
  const pages = Math.max(1, Math.ceil(total / per))
  const go = (n: number) => (e: { preventDefault: () => void }) => {
    e.preventDefault()
    if (n >= 1 && n <= pages && n !== page) onPage(n)
  }
  return (
    <div className="ad-foot">
      <p aria-live="polite">
        {total ? `${(page - 1) * per + 1}–${Math.min(total, page * per)} of ${total.toLocaleString("en-US")} ${noun}` : `No ${noun}`}
        {children}
      </p>
      {pages > 1 ? (
        <Pagination className="mx-0 w-auto justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#previous" className="dc-flat" aria-disabled={page === 1} data-off={page === 1 ? "" : undefined} onClick={go(page - 1)} />
            </PaginationItem>
            {pagesAround(page, pages).map((n, i) =>
              n === "gap" ? (
                <PaginationItem key={`gap-${i}`} className="ad-foot-num">
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={n} className="ad-foot-num">
                  <PaginationLink href={`#page-${n}`} className="dc-flat" isActive={n === page} aria-label={`Page ${n}`} onClick={go(n)}>
                    {n}
                  </PaginationLink>
                </PaginationItem>
              ),
            )}
            <PaginationItem>
              <PaginationNext href="#next" className="dc-flat" aria-disabled={page === pages} data-off={page === pages ? "" : undefined} onClick={go(page + 1)} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ) : null}
    </div>
  )
}

/** Saves rows as a CSV file the browser downloads. Cells with a comma, a quote or a line break are quoted. */
export function downloadCsv(name: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replaceAll('"', '""')}"` : String(v))
  const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(",")).join("\n")], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

/** A search box: a magnifier, the words, and a button that clears them. */
export function SearchBox({
  value,
  onChange,
  placeholder,
  label,
  className,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
  className?: string
}) {
  return (
    <InputGroup className={cn("ad-bar-search", className)}>
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="[&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" className="dc-flat rounded-full" aria-label="Clear the search" onClick={() => onChange("")}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  )
}

export type Choice<T extends string = string> = { value: T; label: string }
export const choices = <T extends string>(...labels: T[]): Choice<T>[] => labels.map((l) => ({ value: l, label: l }))

/** A select from a short list. `label` names it when there is no visible label. */
export function Pick<T extends string>({
  value,
  onChange,
  options,
  label,
  id,
  className,
  invalid,
}: {
  value: T
  onChange: (value: T) => void
  options: Choice<T>[]
  label?: string
  id?: string
  className?: string
  invalid?: boolean
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => v != null && onChange(v as T)}>
      <SelectTrigger id={id} aria-label={label} aria-invalid={invalid || undefined} className={cn("bg-card", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export type Sort<K extends string> = { key: K; dir: "asc" | "desc" }

/** A column head that sorts its list: once for descending, again for ascending. */
export function SortHead<K extends string>({
  sort,
  by,
  onSort,
  children,
  num,
  className,
}: {
  sort: Sort<K>
  by: K
  onSort: (sort: Sort<K>) => void
  children: ReactNode
  num?: boolean
  className?: string
}) {
  const on = sort.key === by
  const Icon = !on ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown
  return (
    <TableHead aria-sort={on ? (sort.dir === "asc" ? "ascending" : "descending") : undefined} data-num={num ? "" : undefined} className={className}>
      <Button
        variant="ghost"
        size="sm"
        data-on={on ? "" : undefined}
        className="dc-flat ad-sort"
        onClick={() => onSort({ key: by, dir: on && sort.dir === "desc" ? "asc" : "desc" })}
      >
        {children}
        <Icon aria-hidden="true" />
      </Button>
    </TableHead>
  )
}

/** A form field: its label, the control, and under it a hint or what is wrong. */
export function FormRow({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: string | null
  className?: string
  children: ReactNode
}) {
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", className)}>
      <FieldLabel htmlFor={htmlFor} className="text-[13px]">
        {label}
      </FieldLabel>
      {children}
      {error ? <FieldError className="text-[12.5px]">{error}</FieldError> : hint ? <FieldDescription className="text-[12.5px]">{hint}</FieldDescription> : null}
    </Field>
  )
}
