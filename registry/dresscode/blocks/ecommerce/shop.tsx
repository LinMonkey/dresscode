"use client"

// A shop page (all products, a department or a collection): department chips with counts, filters on
// the left (department, price, color, material, availability), sort, 3 or 4 columns and "Load more".
// Every filter goes into the address bar, so a filtered page can be shared. On a phone the filters
// open in a sheet.
import { ChevronDown, LayoutGrid, Grid3x3, SlidersHorizontal, X } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMemo, useState, useSyncExternalStore, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { Photo, ProductCard } from "./cards"
import { CATEGORIES, FAMILIES, MATERIALS, PRODUCTS, type CategoryId, type Material, type Product, type Variant } from "./data"
import { bestSelling, categoryOf, familyOf, inCollection, inStock, productOf, shopPath, to, type ShopId } from "./site"
import { useRecent } from "./store"
import { BARE, CHOICE_LABEL, OUTLINE, TOGGLE } from "./styles"

const SORTS = { best: "Best selling", new: "Newest", "price-asc": "Price, low to high", "price-desc": "Price, high to low" } as const
type Sort = keyof typeof SORTS
const SORT_ITEMS = (Object.keys(SORTS) as Sort[]).map((value) => ({ value, label: SORTS[value] }))
const PAGE = 12
const PRICE_MAX = Math.ceil(Math.max(...PRODUCTS.map((p) => p.price)) / 50) * 50

type Filters = { cats: CategoryId[]; min: number; max: number; colors: string[]; materials: Material[]; stock: boolean; sale: boolean; sort: Sort; cols: 3 | 4 }

function parse(search: string): Filters {
  const q = new URLSearchParams(search)
  const list = <T extends string>(k: string, all: readonly T[]) => (q.get(k)?.split(",").filter((x): x is T => (all as readonly string[]).includes(x)) ?? [])
  return {
    cats: list("cat", CATEGORIES.map((c) => c.id)),
    min: Math.max(0, Number(q.get("min")) || 0),
    max: Math.max(0, Number(q.get("max")) || 0),
    colors: list("color", FAMILIES.map((f) => f.name)),
    materials: list("material", MATERIALS),
    stock: q.get("stock") === "1",
    sale: q.get("sale") === "1",
    sort: (q.get("sort") ?? "") in SORTS ? (q.get("sort") as Sort) : "best",
    cols: q.get("cols") === "4" ? 4 : 3,
  }
}

function query(f: Filters, drop: (keyof Filters)[] = []) {
  const q = new URLSearchParams()
  const on = (k: keyof Filters) => !drop.includes(k)
  if (on("cats") && f.cats.length) q.set("cat", f.cats.join(","))
  if (on("min") && f.min) q.set("min", String(f.min))
  if (on("max") && f.max) q.set("max", String(f.max))
  if (on("colors") && f.colors.length) q.set("color", f.colors.join(","))
  if (on("materials") && f.materials.length) q.set("material", f.materials.join(","))
  if (on("stock") && f.stock) q.set("stock", "1")
  if (on("sale") && f.sale) q.set("sale", "1")
  if (on("sort") && f.sort !== "best") q.set("sort", f.sort)
  if (on("cols") && f.cols === 4) q.set("cols", "4")
  const s = q.toString()
  return s ? `?${s}` : ""
}

const priceOk = (p: Product, f: Filters) => (!f.min || p.price >= f.min) && (!f.max || p.price <= f.max)

/** Everything but the department: the chips count with this. */
function matchesRest(p: Product, f: Filters) {
  return (
    priceOk(p, f) &&
    (!f.colors.length || p.colors.some((c) => f.colors.includes(familyOf(c)))) &&
    (!f.materials.length || (p.material && f.materials.includes(p.material))) &&
    (!f.stock || inStock(p)) &&
    (!f.sale || !!p.compareAt)
  )
}

function sortList(list: Product[], sort: Sort) {
  if (sort === "new") return [...list].sort((a, b) => b.added.localeCompare(a.added) || a.rank - b.rank)
  if (sort === "price-asc") return [...list].sort((a, b) => a.price - b.price || a.rank - b.rank)
  if (sort === "price-desc") return [...list].sort((a, b) => b.price - a.price || a.rank - b.rank)
  return bestSelling(list)
}

const noop = () => () => {}

function Group({ title, children, defaultOpen = true }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="group border-b border-border py-5 first:pt-0">
      <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between text-left text-[17px] font-semibold">
        {title}
        <ChevronDown className="size-4 transition-transform group-data-open:rotate-180" aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent hiddenUntilFound>
        <div className="mt-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <Label className={cn(CHOICE_LABEL, "py-1")}>
      <Checkbox checked={checked} onCheckedChange={(on) => onChange(on)} className="size-[18px] cursor-pointer rounded-[4px] [&_[data-slot=checkbox-indicator]>svg]:size-3.5" />
      {children}
    </Label>
  )
}

// The shadcn Switch at the size of the store's: a 44 × 24 track, a white 20 px thumb with a shadow.
const SWITCH =
  "h-6 w-11 cursor-pointer border-0 p-0.5 transition-colors data-[size=default]:h-6 data-[size=default]:w-11 dark:data-unchecked:bg-input [&_span[data-slot=switch-thumb]]:size-5 [&_span[data-slot=switch-thumb]]:bg-white [&_span[data-slot=switch-thumb]]:shadow [&_span[data-slot=switch-thumb][data-checked]]:translate-x-5"

function SwitchRow({ checked, onChange, label }: { checked: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <Label className={cn(CHOICE_LABEL, "justify-between gap-0 py-1.5")}>
      {label}
      <Switch checked={checked} onCheckedChange={(on) => onChange(on)} aria-label={label} className={SWITCH} />
    </Label>
  )
}

// The shadcn Slider with two thumbs, the thumbs' centres reaching the ends of the track: 20 px
// thumbs ringed in the primary colour, as the store's own range had.
const PRICE_SLIDER =
  "mx-2.5 flex h-5 w-auto items-center data-horizontal:w-auto [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:cursor-pointer [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-[color:var(--dc-primary)] [&_[data-slot=slider-thumb]]:bg-card [&_[data-slot=slider-thumb]]:transition-none [&_[data-slot=slider-thumb]]:hover:ring-0 [&_[data-slot=slider-thumb]]:active:ring-0"

function PriceRange({ f, set }: { f: Filters; set: (p: Partial<Filters>) => void }) {
  const max = f.max || PRICE_MAX
  return (
    <div>
      <Slider
        min={0}
        max={PRICE_MAX}
        step={5}
        minStepsBetweenValues={1}
        thumbAlignment="center"
        value={[f.min, max]}
        onValueChange={(v) => {
          const [lo, hi] = v as number[]
          set({ min: Math.min(lo, hi - 5), max: hi >= PRICE_MAX ? 0 : Math.max(hi, lo + 5) })
        }}
        aria-label="Price"
        className={PRICE_SLIDER}
      />
      <div className="mt-4 flex items-center gap-3">
        {(
          [
            ["min", f.min, "Lowest price"],
            ["max", max, "Highest price"],
          ] as const
        ).map(([k, v, label], i) => (
          <span key={k} className="contents">
            {i ? <span className="text-muted-foreground">–</span> : null}
            <Label className="flex h-10 min-w-0 flex-1 items-center gap-1 rounded-[var(--radius)] border border-[color:var(--input)] bg-card px-3 text-[15px] leading-[inherit] font-normal select-auto">
              <span className="text-muted-foreground">$</span>
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                max={PRICE_MAX}
                value={v}
                aria-label={label}
                onChange={(e) => {
                  const n = Math.max(0, Math.min(PRICE_MAX, Number(e.target.value) || 0))
                  set(k === "min" ? { min: n } : { max: n >= PRICE_MAX ? 0 : n })
                }}
                className="dc-num h-auto w-full min-w-0 rounded-none border-0 bg-transparent p-0 text-[1em] transition-none outline-none placeholder:text-current/50 focus-visible:ring-0 md:text-[1em] dark:bg-transparent"
              />
            </Label>
          </span>
        ))}
      </div>
    </div>
  )
}

function FilterPanel({ f, set, base, showCats, counts }: { f: Filters; set: (p: Partial<Filters>) => void; base: Product[]; showCats: boolean; counts: Record<string, number> }) {
  const toggle = <T,>(list: T[], x: T) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])
  const families = FAMILIES.filter((fam) => base.some((p) => p.colors.some((c) => familyOf(c) === fam.name)))
  const materials = MATERIALS.filter((m) => base.some((p) => p.material === m))
  return (
    <div>
      {showCats ? (
        <Group title="Category">
          {CATEGORIES.filter((c) => base.some((p) => p.category === c.id)).map((c) => (
            <Check key={c.id} checked={f.cats.includes(c.id)} onChange={() => set({ cats: toggle(f.cats, c.id) })}>
              {c.name} <span className="text-muted-foreground">({counts[c.id] ?? 0})</span>
            </Check>
          ))}
        </Group>
      ) : null}
      <Group title="Price">
        <PriceRange f={f} set={set} />
      </Group>
      {families.length ? (
        <Group title="Color">
          <ToggleGroup multiple value={f.colors} onValueChange={(colors) => set({ colors: colors as string[] })} aria-label="Color" className="grid w-auto grid-cols-5 items-stretch gap-x-1 gap-y-3 rounded-none">
            {families.map((fam) => {
              const on = f.colors.includes(fam.name)
              return (
                <ToggleGroupItem key={fam.name} value={fam.name} className={cn(TOGGLE, "group flex flex-col items-center gap-1 text-[12px]")}>
                  <span className={cn("grid size-9 place-items-center rounded-full transition-shadow", on ? "shadow-[0_0_0_2px_var(--background),0_0_0_4px_var(--dc-primary)]" : "group-hover:shadow-[0_0_0_2px_var(--background),0_0_0_3px_var(--border)]")}>
                    <span className="size-8 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.14)]" style={{ background: fam.hex }} />
                  </span>
                  <span className={cn("text-muted-foreground", on && "font-semibold text-foreground")}>{fam.name}</span>
                </ToggleGroupItem>
              )
            })}
          </ToggleGroup>
        </Group>
      ) : null}
      {materials.length > 1 ? (
        <Group title="Material">
          {materials.slice(0, 7).map((m) => (
            <Check key={m} checked={f.materials.includes(m)} onChange={() => set({ materials: toggle(f.materials, m) })}>
              {m}
            </Check>
          ))}
          {materials.length > 7 ? (
            <Collapsible className="group/more">
              <CollapsibleTrigger className="mt-1 block w-full cursor-pointer text-left text-[14px] font-medium text-[color:var(--dc-accent)] underline-offset-4 hover:underline group-data-open/more:hidden">+ {materials.length - 7} more</CollapsibleTrigger>
              <CollapsibleContent hiddenUntilFound>
              {materials.slice(7).map((m) => (
                <Check key={m} checked={f.materials.includes(m)} onChange={() => set({ materials: toggle(f.materials, m) })}>
                  {m}
                </Check>
              ))}
              </CollapsibleContent>
            </Collapsible>
          ) : null}
        </Group>
      ) : null}
      <Group title="Availability">
        <SwitchRow label="In stock only" checked={f.stock} onChange={(stock) => set({ stock })} />
        <SwitchRow label="On sale" checked={f.sale} onChange={(sale) => set({ sale })} />
      </Group>
    </div>
  )
}

export function ShopView({ base, id, look, title, lead }: { base: string; id: ShopId; look: Variant; title: string; lead: string }) {
  const pathname = usePathname()
  const search = useSyncExternalStore(noop, () => window.location.search, () => "")
  const [picked, setPicked] = useState<Filters | null>(null)
  const [shown, setShown] = useState(PAGE)
  const [hidden, setHidden] = useState(false)
  const f = picked ?? parse(search)
  const recent = useRecent()

  const set = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch }
    setPicked(next)
    setShown(PAGE)
    window.history.replaceState(window.history.state, "", pathname + query(next))
  }

  const isCategory = CATEGORIES.some((c) => c.id === id)
  const isCollection = !isCategory && id !== "all"
  // The products this page is about, before any filter.
  const base_ = useMemo(() => PRODUCTS.filter((p) => inCollection(p, id)), [id])
  const rest = base_.filter((p) => matchesRest(p, f))
  const counts: Record<string, number> = { all: rest.length }
  for (const c of CATEGORIES) counts[c.id] = rest.filter((p) => p.category === c.id).length
  const list = sortList(
    rest.filter((p) => !f.cats.length || f.cats.includes(p.category)),
    f.sort,
  )
  const visible = list.slice(0, shown)

  // On "Shop all" and a department page the chips go to the department pages; in a collection
  // (gifts, sale, new) they narrow the collection.
  const chipHref = (cat: CategoryId | "all") => {
    if (isCollection) return pathname + query({ ...f, cats: cat === "all" ? [] : [cat] })
    return to(base, cat === "all" ? "shop" : shopPath(cat)) + query(f, ["cats"])
  }
  const chipOn = (cat: CategoryId | "all") => (isCollection ? (cat === "all" ? !f.cats.length : f.cats.length === 1 && f.cats[0] === cat) : cat === "all" ? id === "all" : id === cat)
  const chips = [{ id: "all" as const, name: "All", photo: isCollection ? base_[0]?.photos[0] : "plates-sage" }, ...CATEGORIES.map((c) => ({ id: c.id, name: c.name, photo: PRODUCTS.find((p) => p.category === c.id && (!isCollection || inCollection(p, id)))?.photos[0] ?? c.photo }))].filter((c) => c.id === "all" || !isCollection || base_.some((p) => p.category === c.id))

  const active: { label: string; clear: Partial<Filters> }[] = [
    ...f.cats.map((c) => ({ label: categoryOf(c).name, clear: { cats: f.cats.filter((x) => x !== c) } })),
    ...(f.stock ? [{ label: "In stock", clear: { stock: false } }] : []),
    ...(f.sale ? [{ label: "On sale", clear: { sale: false } }] : []),
    ...(f.min || f.max ? [{ label: f.min && f.max ? `$${f.min}–$${f.max}` : f.max ? `Under $${f.max}` : `Over $${f.min}`, clear: { min: 0, max: 0 } }] : []),
    ...f.colors.map((c) => ({ label: c, clear: { colors: f.colors.filter((x) => x !== c) } })),
    ...f.materials.map((m) => ({ label: m, clear: { materials: f.materials.filter((x) => x !== m) } })),
  ]
  const clearAll = () => set({ cats: [], min: 0, max: 0, colors: [], materials: [], stock: false, sale: false })
  const recentList = recent.map(productOf).filter((p): p is Product => !!p).slice(0, 4)
  const panel = <FilterPanel f={f} set={set} base={base_} showCats={!isCategory} counts={counts} />

  return (
    <>
      <div className="pt-4 pb-5 sm:pt-5">
        <h1 className="ec-rise dc-h flex flex-wrap items-baseline gap-x-3 text-[clamp(2rem,4vw,3rem)] leading-[1.05]">
          {title}
          <span className="font-[family-name:var(--dc-font-body)] text-[17px] font-normal tracking-normal text-muted-foreground" aria-live="polite">
            {list.length} {list.length === 1 ? "result" : "results"}
          </span>
        </h1>
        <p className="ec-rise mt-2 max-w-[42em] text-[17px] text-muted-foreground">{lead}</p>
      </div>
      <ul className="ec-scroll -mx-1 flex gap-3 overflow-x-auto px-1 py-1" aria-label="Departments">
        {chips.map((c) => (
          <li key={c.id} className="shrink-0">
            <Link
              href={chipHref(c.id)}
              aria-current={chipOn(c.id) ? "page" : undefined}
              scroll={false}
              className="flex h-[68px] items-center gap-3 rounded-[var(--dc-radius-card)] border border-border bg-card pr-4 pl-2 text-[14px] whitespace-nowrap transition-colors hover:border-foreground/40 aria-[current=page]:border-[color:var(--dc-primary)] aria-[current=page]:shadow-[inset_0_0_0_1px_var(--dc-primary)]"
            >
              {c.photo ? (
                <span className="size-[52px] shrink-0 overflow-hidden rounded-full">
                  <Photo src={c.photo} alt="" />
                </span>
              ) : null}
              <span>
                {c.name} <span className="text-muted-foreground">({c.id === "all" ? counts.all : counts[c.id]})</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-y border-border py-3">
        <Button type="button" variant="link" onClick={() => setHidden(!hidden)} className={cn(BARE, "hidden h-9 cursor-pointer items-center gap-2 rounded-[var(--radius)] px-2 text-[15px] font-medium hover:bg-muted lg:inline-flex")} aria-expanded={!hidden} aria-controls="ec-filters">
          <SlidersHorizontal className="size-4" aria-hidden="true" /> {hidden ? "Show filters" : "Hide filters"}
        </Button>
        <Sheet>
          <SheetTrigger className={cn(OUTLINE, "h-9 px-3 text-[14px] lg:hidden")}>
            <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters{active.length ? ` (${active.length})` : ""}
          </SheetTrigger>
          <SheetContent side="left" className="w-[88%] gap-0 overflow-y-auto p-5 sm:max-w-sm">
            <SheetTitle className="dc-h mb-5 text-[24px]">Filters</SheetTitle>
            {panel}
            <p className="mt-5 text-[14px] text-muted-foreground">{list.length} results</p>
          </SheetContent>
        </Sheet>
        <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {active.map((a) => (
            <li key={a.label}>
              <Button type="button" variant="link" onClick={() => set(a.clear)} className={cn(BARE, "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] bg-muted pr-2 pl-3 text-[14px] hover:bg-foreground/10")} aria-label={`Remove filter ${a.label}`}>
                {a.label} <X className="size-3.5" aria-hidden="true" />
              </Button>
            </li>
          ))}
          {active.length ? (
            <li>
              <Button type="button" variant="link" onClick={clearAll} className={cn(BARE, "cursor-pointer px-1 text-[14px] font-medium text-[color:var(--dc-accent)] underline underline-offset-4 hover:no-underline")}>
                Clear all
              </Button>
            </li>
          ) : null}
        </ul>
        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[14px]">
            <span id="ec-sort-label" className="text-muted-foreground max-sm:sr-only">
              Sort by:
            </span>
            <Select value={f.sort} onValueChange={(sort) => set({ sort: sort as Sort })} items={SORT_ITEMS}>
              {/* As wide as the longest choice, like the select it replaced, so the bar doesn't move. */}
              <SelectTrigger
                aria-labelledby="ec-sort-label"
                className="h-9 w-auto cursor-pointer gap-1.5 rounded-[var(--radius)] border-0 bg-transparent py-0 pr-1.5 pl-1 text-[14px] font-semibold text-[color:var(--dc-accent)] transition-none hover:bg-muted data-[size=default]:h-9 dark:bg-transparent dark:hover:bg-muted [&>svg]:text-[color:var(--dc-accent)]"
              >
                <span className="grid">
                  <SelectValue className="col-start-1 row-start-1" />
                  {SORT_ITEMS.map((s) => (
                    <span key={s.value} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
                      {s.label}
                    </span>
                  ))}
                </span>
              </SelectTrigger>
              <SelectContent>
                {SORT_ITEMS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ToggleGroup value={[String(f.cols)]} onValueChange={(v) => v[0] && set({ cols: v[0] === "4" ? 4 : 3 })} aria-label="Columns" className="hidden w-auto gap-1 rounded-none lg:flex">
            {([3, 4] as const).map((n) => (
              <ToggleGroupItem key={n} value={String(n)} aria-label={`${n} columns`} className={cn(TOGGLE, "grid size-9 place-items-center rounded-[var(--radius)] text-muted-foreground hover:bg-muted hover:text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground")}>
                {n === 3 ? <LayoutGrid className="size-[18px]" aria-hidden="true" /> : <Grid3x3 className="size-[18px]" aria-hidden="true" />}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <div className={cn("mt-6 grid gap-8", !hidden && "lg:grid-cols-[250px_minmax(0,1fr)]")}>
        {!hidden ? (
          <aside id="ec-filters" aria-label="Filters" className="hidden lg:block">
            {panel}
          </aside>
        ) : null}
        <div>
          {visible.length ? (
            <ul className={cn("grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3", f.cols === 4 && "lg:grid-cols-4", hidden && f.cols === 3 && "xl:grid-cols-3")}>
              {visible.map((p, i) => (
                <li key={p.slug}>
                  <ProductCard base={base} p={p} look={look} priority={i < 6} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-[var(--dc-radius-card)] border border-dashed border-border px-6 py-16 text-center">
              <p className="dc-h text-[22px]">Nothing matches all of that</p>
              <p className="mt-2 text-[15px] text-muted-foreground">Try fewer filters, or a wider price range.</p>
              <Button type="button" variant="outline" onClick={clearAll} className={cn(OUTLINE, "mt-5 h-10 px-4 text-[14px]")}>
                Clear all filters
              </Button>
            </div>
          )}
          {list.length ? (
            <div className="mx-auto mt-10 flex max-w-[360px] flex-col items-center text-center">
              <p className="text-[14px] text-muted-foreground">
                Showing {visible.length} of {list.length}
              </p>
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(visible.length / list.length) * 100}%` }} />
              </div>
              {visible.length < list.length ? (
                <Button type="button" variant="outline" onClick={() => setShown(shown + PAGE)} className={cn(OUTLINE, "mt-4 h-10 min-w-[160px] border-[color:var(--dc-accent)] px-5 text-[15px] text-[color:var(--dc-accent)] hover:text-[color:var(--dc-accent)] dark:border-[color:var(--dc-accent)]")}>
                  Load more
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {recentList.length ? (
        <section aria-labelledby="ec-recent" className="mt-14 border-t border-border pt-8">
          <h2 id="ec-recent" className="dc-h text-[clamp(1.4rem,2.2vw,1.75rem)]">
            Recently viewed
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {recentList.map((p) => (
              <li key={p.slug}>
                <Link href={to(base, "products", p.slug)} className="dc-card flex items-center gap-4 overflow-hidden pr-4 hover:border-foreground/30">
                  <span className="h-16 w-24 shrink-0 overflow-hidden">
                    <Photo src={p.photos[0]} alt="" />
                  </span>
                  <span className="text-[15px] leading-snug">{p.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}
