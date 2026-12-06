"use client"

// The product page's moving parts: the photos (the thing on its own length of shelf when its photo has a
// cut-out, then a two-column wall, a swipe row on phones, a viewer),
// the buy box (color, size, sold-out sizes, notify me, size guide, quantity, add to cart, delivery
// date), "Pairs well with" and the reviews (fit, size filter, sort, write one).
import { ChevronDown, ChevronLeft, ChevronRight, Expand, Package, Ruler, Truck } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { cutOf } from "./assets"
import { Dot, Photo, Price, ProductBadge } from "./cards"
import { REVIEWS, STORE, type Product, type Review } from "./data"
import { Field } from "./forms"
import { CutThumb, ShelfStage } from "./shelf"
import { arrives, firstAvailable, formatDate, fromPrice, linePrice, money, photosOf, priceOf, productOf, stockOf, to } from "./site"
import { cart, markViewed, useToday } from "./store"
import { BARE, FIELD, OUTLINE, PRIMARY, SELECT, TEXTAREA, TOGGLE } from "./styles"
import { SaveButton, Stepper } from "./ui"

const noop = () => () => {}

/* Photos -------------------------------------------------------------------------------------------- */

function Gallery({ photos, name, model, price }: { photos: string[]; name: string; model?: string; price: string }) {
  const [view, setView] = useState<number | null>(null)
  const [at, setAt] = useState(0)
  // The first photo has a cut-out: the thing stands on the shelf, as wide as the wall.
  const stage = !!cutOf(photos[0])
  const rest = photos.length - (stage ? 1 : 0)
  const wide = (i: number) => (stage ? i === 0 || (rest % 2 === 1 && i === photos.length - 1) : photos.length % 2 === 1 && i === 0)
  return (
    <div>
      {/* Phones: a row to swipe. */}
      <div className="relative md:hidden">
        <ul
          className="ec-scroll -mx-4 flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          aria-label={`${name} photos`}
        >
          {photos.map((src, i) => (
            <li key={src + i} className="w-full shrink-0 snap-center px-4">
              <Button type="button" variant="link" onClick={() => setView(i)} className={cn(BARE, "block aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-[var(--dc-radius-card)]")} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
                {stage && i === 0 ? <ShelfStage src={src} price={price} /> : <Photo src={src} alt={i ? "" : name} priority={i === 0} />}
              </Button>
            </li>
          ))}
        </ul>
        <span className="dc-num absolute right-6 bottom-3 rounded-full bg-black/55 px-2.5 py-1 text-[12px] text-white">
          {at + 1} / {photos.length}
        </span>
      </div>
      {/* Wider: a wall of two columns. */}
      <ul className="hidden grid-cols-2 gap-3 md:grid">
        {photos.map((src, i) => (
          <li key={src + i} className={cn("relative", wide(i) && "col-span-2")}>
            <Button type="button" variant="link" onClick={() => setView(i)} className={cn(BARE, "group block w-full cursor-zoom-in overflow-hidden rounded-[var(--dc-radius-card)]", stage && i === 0 ? "aspect-[4/3]" : wide(i) ? "aspect-[5/4]" : "aspect-[4/5]")} aria-label={`Open photo ${i + 1} of ${photos.length}`}>
              {stage && i === 0 ? <ShelfStage src={src} price={price} /> : <Photo src={src} alt={i ? "" : name} priority={i < 2} imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />}
              <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-white/90 text-[#141414] opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
                <Expand className="size-4" />
              </span>
            </Button>
            {i === 0 && model && !stage ? <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[12px] text-[#141414]">{model}</span> : null}
          </li>
        ))}
      </ul>
      <Dialog open={view !== null} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent className="max-w-[min(1000px,calc(100%-2rem))] gap-0 bg-card p-2 sm:max-w-[1000px]">
          <DialogTitle className="sr-only">
            {name}, photo {(view ?? 0) + 1} of {photos.length}
          </DialogTitle>
          {view !== null ? (
            <div className="relative">
              <div className="aspect-[4/3] overflow-hidden rounded-[calc(var(--dc-radius-card)-4px)]">
                {stage && view === 0 ? (
                  // The thing on the shelf, larger: its cut-out, so it matches what stood there.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cutOf(photos[0])!.src} alt={name} className="size-full object-contain p-[6%]" />
                ) : (
                  <Photo src={photos[view]} alt={view ? "" : name} contain />
                )}
              </div>
              {photos.length > 1 ? (
                <>
                  <Button type="button" variant="link" onClick={() => setView((view + photos.length - 1) % photos.length)} className={cn(BARE, "absolute top-1/2 left-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-[#141414] shadow active:not-aria-[haspopup]:-translate-y-1/2")} aria-label="Previous photo">
                    <ChevronLeft className="size-5" aria-hidden="true" />
                  </Button>
                  <Button type="button" variant="link" onClick={() => setView((view + 1) % photos.length)} className={cn(BARE, "absolute top-1/2 right-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-[#141414] shadow active:not-aria-[haspopup]:-translate-y-1/2")} aria-label="Next photo">
                    <ChevronRight className="size-5" aria-hidden="true" />
                  </Button>
                </>
              ) : null}
              <p className="dc-num mt-2 text-center text-[13px] text-muted-foreground">
                {view + 1} / {photos.length}
              </p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* Size guide, notify me -------------------------------------------------------------------------- */

const SIZE_CHART: [string, string, string, string][] = [
  ["XS", "34–35", "25", "31"],
  ["S", "36–37", "26", "32"],
  ["M", "38–40", "27", "33"],
  ["L", "41–43", "28", "34"],
  ["XL", "44–46", "29", "35"],
  ["XXL", "47–49", "30", "36"],
]

function SizeGuide({ p, open, onOpenChange }: { p: Product; open: boolean; onOpenChange: (o: boolean) => void }) {
  const rows = SIZE_CHART.filter(([s]) => p.sizes?.some((x) => x.name === s))
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(560px,calc(100%-2rem))] gap-4 bg-card p-6 sm:max-w-[560px]">
        <DialogTitle className="dc-h text-[24px]">Size guide</DialogTitle>
        <DialogDescription className="text-[15px]">{p.name}. Body measurements in inches; {p.fitNote?.toLowerCase() ?? "fits true to size."}</DialogDescription>
        <table className="w-full text-left text-[15px]">
          <thead className="text-[13px] text-muted-foreground">
            <tr className="border-b border-border">
              <th className="py-2 font-medium">Size</th>
              <th className="py-2 font-medium">Chest</th>
              <th className="py-2 font-medium">Body length</th>
              <th className="py-2 font-medium">Sleeve</th>
            </tr>
          </thead>
          <tbody className="dc-num">
            {rows.map(([s, ...cells]) => (
              <tr key={s} className="border-b border-border last:border-0">
                <th scope="row" className="py-2 font-semibold">
                  {s}
                </th>
                {cells.map((c, i) => (
                  <td key={i} className="py-2">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[14px] text-muted-foreground">Between sizes? {p.model ? `${p.model}. ` : ""}Exchanges are free for {STORE.returnDays} days.</p>
      </DialogContent>
    </Dialog>
  )
}

function NotifyMe({ what, open, onOpenChange }: { what: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [email, setEmail] = useState("")
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter an email address like name@example.com.")
    // HOOK: save the request for a back-in-stock email.
    setDone(true)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setTimeout(() => setDone(false), 200)
      }}
    >
      <DialogContent className="max-w-[min(440px,calc(100%-2rem))] gap-4 bg-card p-6 sm:max-w-[440px]">
        <DialogTitle className="dc-h text-[22px]">{done ? "We'll let you know" : "Notify me"}</DialogTitle>
        {done ? (
          <p className="text-[15px] text-muted-foreground" role="status">
            We&apos;ll email {email} as soon as {what} is back. One email, then we forget your address.
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-4">
            <DialogDescription className="text-[15px]">{what} is sold out. Most sizes come back within three weeks.</DialogDescription>
            <Field label="Email" id="ec-notify-email" error={error}>
              <Input id="ec-notify-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} className={FIELD} />
            </Field>
            <Button type="submit" className={cn(PRIMARY, "h-11 text-[15px]")}>
              Email me when it&apos;s back
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

/* The buy box ---------------------------------------------------------------------------------------- */

const REVIEW_SORTS = [
  { value: "new", label: "Most recent" },
  { value: "old", label: "Oldest" },
]
// A select's field is as wide as its longest choice, as the native one was.
const SELECT_FIELD = "cursor-pointer justify-between gap-2 pr-1.5 data-[size=default]:h-11 dark:hover:bg-card [&>svg]:text-foreground"

/** The chosen label, in a box as wide as the longest of `labels`. */
function SizedValue({ labels }: { labels: string[] }) {
  return (
    <span className="grid">
      <SelectValue className="col-start-1 row-start-1" />
      {labels.map((l) => (
        <span key={l} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {l}
        </span>
      ))}
    </span>
  )
}

function Accordion({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <Collapsible defaultOpen={open} className="group border-b border-border">
      <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between py-3.5 text-left text-[16px] font-semibold">
        {title}
        <ChevronDown className="size-4 transition-transform group-data-open:rotate-180" aria-hidden="true" />
      </CollapsibleTrigger>
      <CollapsibleContent hiddenUntilFound>
        <div className="pb-4 text-[15px] text-muted-foreground">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export function ProductView({ p }: { p: Product }) {
  const pathname = usePathname()
  const search = useSyncExternalStore(noop, () => window.location.search, () => "")
  const today = useToday()
  const fromUrl = new URLSearchParams(search)
  const urlColor = p.colors.find((c) => c.name === fromUrl.get("color"))?.name
  const urlSize = p.sizes?.find((s) => s.name === fromUrl.get("size"))?.name
  const apparel = p.category === "apparel"
  const defaults = firstAvailable(p, urlColor)
  const [picked, setPicked] = useState<{ color?: string; size?: string } | null>(null)
  const color = picked?.color ?? urlColor ?? defaults.color
  const size = picked ? picked.size : (urlSize ?? (apparel ? undefined : defaults.size))
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [guide, setGuide] = useState(false)
  const [notify, setNotify] = useState<string | null>(null)

  useEffect(() => {
    markViewed(p.slug)
  }, [p.slug])

  const choose = (next: { color?: string; size?: string }) => {
    setPicked(next)
    setAdded(false)
    const q = new URLSearchParams()
    if (next.color && next.color !== p.colors[0]?.name) q.set("color", next.color)
    if (next.size) q.set("size", next.size)
    const s = q.toString()
    window.history.replaceState(window.history.state, "", pathname + (s ? `?${s}` : ""))
  }

  const photos = photosOf(p, color)
  const stock = size || !p.sizes?.length ? stockOf(p, color, size) : Infinity
  const out = stock <= 0
  const soldOutSizes = (p.sizes ?? []).filter((s) => stockOf(p, color, s.name) <= 0)
  const price = priceOf(p, size)
  const needsSize = !!p.sizes?.length && !size
  const add = () => {
    if (needsSize || out) return
    cart.add({ slug: p.slug, color, size, qty })
    setAdded(true)
  }
  const each = STORE.installments ? Math.round((price / STORE.installments) * 100) / 100 : 0
  const sizeLabel = p.sizeLabel ?? "Size"

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12">
      <Gallery key={color} photos={photos} name={`${p.name}${color ? ` in ${color}` : ""}`} model={p.model} price={size || !p.sizes?.length ? money(price) : fromPrice(p)} />
      <div className="lg:sticky lg:top-6 lg:self-start">
        <ProductBadge p={p} />
        <h1 className="dc-h mt-2 text-[clamp(1.9rem,3.2vw,2.6rem)] leading-[1.05]">{p.name}</h1>
        <p className="mt-2 text-[clamp(1.4rem,2vw,1.6rem)] font-semibold">
          <Price p={p} size={size} />
        </p>
        {each ? <p className="mt-1 text-[14px] text-muted-foreground">or {STORE.installments} interest-free payments of {money(each, Math.round(each) !== each)}</p> : null}
        <p className="mt-3 border-b border-border pb-5 text-[16px]">{p.summary}</p>

        {p.colors.length ? (
          <fieldset className="border-b border-border py-5">
            <legend className="float-left mb-3 w-full text-[15px] font-semibold">
              Color: <span className="font-normal">{color}</span>
            </legend>
            <ToggleGroup
              value={color ? [color] : []}
              onValueChange={(v) => v[0] && choose({ color: v[0], size: size && stockOf(p, v[0], size) > 0 ? size : undefined })}
              aria-label="Color"
              className="clear-both flex w-auto flex-wrap gap-3 rounded-none"
            >
              {p.colors.map((c) => {
                const on = c.name === color
                return (
                  <ToggleGroupItem
                    key={c.name}
                    value={c.name}
                    aria-label={c.name}
                    title={c.name}
                    className={cn(TOGGLE, "grid size-11 place-items-center rounded-full transition-shadow", on ? "shadow-[0_0_0_2px_var(--foreground)]" : "hover:shadow-[0_0_0_1px_var(--border)]")}
                  >
                    <Dot color={c} className="size-[34px]" />
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
          </fieldset>
        ) : null}

        {p.sizes?.length ? (
          <fieldset className="border-b border-border py-5">
            <legend className="float-left mb-3 flex w-full items-center justify-between text-[15px] font-semibold">
              <span>
                {sizeLabel}: <span className="font-normal">{size ?? "choose one"}</span>
              </span>
              {apparel ? (
                <Button type="button" variant="link" onClick={() => setGuide(true)} className={cn(BARE, "inline-flex cursor-pointer items-center gap-1.5 text-[14px] font-medium text-[color:var(--dc-accent)] underline underline-offset-4 hover:no-underline")}>
                  <Ruler className="size-4" aria-hidden="true" /> Size guide
                </Button>
              ) : null}
            </legend>
            <ToggleGroup
              value={size ? [size] : []}
              onValueChange={(v) => {
                const name = v[0]
                if (!name) return
                if (stockOf(p, color, name) <= 0) setNotify(`${name}${color ? ` in ${color}` : ""}`)
                else choose({ color, size: name })
              }}
              aria-label={sizeLabel}
              className="clear-both grid w-auto gap-2 rounded-none"
              style={{ gridTemplateColumns: `repeat(${p.sizes.length > 3 ? p.sizes.length : Math.max(2, p.sizes.length)}, minmax(0, 1fr))` }}
            >
              {p.sizes.map((s) => {
                const sold = stockOf(p, color, s.name) <= 0
                return (
                  <ToggleGroupItem
                    key={s.name}
                    value={s.name}
                    aria-label={sold ? `${s.name}, sold out` : s.name}
                    className={cn(
                      TOGGLE,
                      "relative block h-11 overflow-hidden rounded-[var(--radius)] border border-[color:var(--input)] px-2 text-[15px] transition-colors hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:font-semibold aria-pressed:text-primary-foreground",
                      sold && "bg-muted text-muted-foreground line-through decoration-1 hover:border-[color:var(--input)] hover:bg-muted hover:text-muted-foreground",
                    )}
                  >
                    {s.name}
                    {s.price && s.price !== p.price ? <span className="ml-1 text-[12px] opacity-80">{money(s.price)}</span> : null}
                  </ToggleGroupItem>
                )
              })}
            </ToggleGroup>
            {soldOutSizes.length ? (
              <p className="mt-3 text-[14px] text-muted-foreground">
                {soldOutSizes.map((s) => s.name).join(", ")}
                {color ? ` in ${color}` : ""} {soldOutSizes.length > 1 ? "are" : "is"} sold out —{" "}
                <Button type="button" variant="link" onClick={() => setNotify(`${soldOutSizes[0].name}${color ? ` in ${color}` : ""}`)} className={cn(BARE, "cursor-pointer font-medium text-[color:var(--dc-accent)] underline underline-offset-4 hover:no-underline")}>
                  Notify me
                </Button>
              </p>
            ) : null}
            {p.fitNote ? <p className="mt-2 text-[14px] text-muted-foreground">{p.fitNote}</p> : null}
          </fieldset>
        ) : null}

        <div className="flex gap-3 pt-5">
          <Stepper value={qty} onChange={(n) => setQty(Math.max(1, n))} label={p.name} size="lg" max={Math.max(1, Math.min(10, Number.isFinite(stock) ? stock : 10))} />
          <Button type="button" onClick={add} disabled={out} className={cn(PRIMARY, "h-12 flex-1 text-[16px]", needsSize && "opacity-90")} aria-describedby={needsSize ? "ec-need-size" : undefined}>
            {out ? "Sold out" : needsSize ? `Choose a ${sizeLabel.toLowerCase()}` : added ? "Added — add another?" : <>Add to cart — {money(price * qty)}</>}
          </Button>
          <SaveButton slug={p.slug} label={p.name} variant="square" />
        </div>
        {needsSize ? (
          <p id="ec-need-size" className="sr-only">
            Choose a {sizeLabel.toLowerCase()} first.
          </p>
        ) : null}
        {!out && Number.isFinite(stock) && stock <= STORE.lowStock ? (
          <p className="mt-2 text-[14px] font-medium text-[color:var(--dc-danger)]">
            Only {stock} left{[color, size].filter(Boolean).length ? ` in ${[color, size].filter(Boolean).join(" / ")}` : ""}
          </p>
        ) : null}

        <ul className="mt-5 divide-y divide-border rounded-[var(--dc-radius-card)] border border-border text-[15px]">
          <li className="flex items-center gap-3 px-4 py-3">
            <Truck className="size-5 shrink-0" aria-hidden="true" />
            <span>
              {price * qty >= STORE.freeShippingOver ? "Free shipping" : `Free shipping over ${money(STORE.freeShippingOver)}`} — order today, arrives {arrives(today, STORE.standardDays)}
            </span>
          </li>
          <li className="flex items-center gap-3 px-4 py-3">
            <Package className="size-5 shrink-0" aria-hidden="true" />
            <span>
              Free returns and exchanges within {STORE.returnDays} days{p.category === "bedding" ? `, or ${STORE.trialNights} nights on bedding` : ""}
            </span>
          </li>
        </ul>

        <div className="mt-5 border-t border-border">
          <Accordion title={p.category === "apparel" ? "Details & fit" : "Details"} open>
            <ul className="grid list-disc gap-1 pl-5 text-foreground marker:text-muted-foreground">
              {p.details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Accordion>
          <Accordion title="Materials & care">
            <ul className="grid list-disc gap-1 pl-5 marker:text-muted-foreground">
              {p.care.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Accordion>
          <Accordion title="Shipping & returns">
            <p>
              Standard shipping is free over {money(STORE.freeShippingOver)} ({money(STORE.standardShipping)} below) and arrives in {STORE.standardDays[0]}–{STORE.standardDays[1]} business days. Express is {money(STORE.expressShipping)}, {STORE.expressDays[0]}–{STORE.expressDays[1]} days. Return anything unused within {STORE.returnDays} days for a full refund; we email you the label.
            </p>
          </Accordion>
        </div>
      </div>
      {apparel ? <SizeGuide p={p} open={guide} onOpenChange={setGuide} /> : null}
      <NotifyMe what={notify ?? ""} open={notify !== null} onOpenChange={(o) => !o && setNotify(null)} />
    </div>
  )
}

/* Pairs well with -------------------------------------------------------------------------------------- */

function PairCard({ base, p }: { base: string; p: Product }) {
  const first = firstAvailable(p)
  const [size, setSize] = useState(p.category === "apparel" ? (p.sizes?.find((s) => s.name === "M")?.name ?? first.size) : first.size)
  const [done, setDone] = useState(false)
  return (
    <li className="dc-card flex items-center gap-4 p-3">
      <Link href={to(base, "products", p.slug)} className="size-24 shrink-0 overflow-hidden rounded-[calc(var(--dc-radius-card)-4px)]" tabIndex={-1} aria-hidden="true">
        <CutThumb src={p.photos[0]} />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={to(base, "products", p.slug)} className="block text-[15px] leading-snug font-semibold hover:underline">
          {p.name}
        </Link>
        <p className="text-[13px] text-muted-foreground">{first.color}</p>
        <p className="dc-num text-[15px] font-semibold">{money(linePrice({ slug: p.slug, size }))}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {p.sizes?.length ? (
            <Select value={size} onValueChange={(v) => setSize(String(v))} items={p.sizes.map((s) => ({ value: s.name, label: p.category === "apparel" ? `Size ${s.name}` : s.name }))}>
              <SelectTrigger aria-label={`${p.sizeLabel ?? "Size"} for ${p.name}`} className={SELECT}>
                <SizedValue labels={p.sizes.map((s) => (p.category === "apparel" ? `Size ${s.name}` : s.name))} />
              </SelectTrigger>
              <SelectContent>
                {p.sizes.map((s) => (
                  <SelectItem key={s.name} value={s.name} disabled={stockOf(p, first.color, s.name) <= 0}>
                    {p.category === "apparel" ? `Size ${s.name}` : s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              cart.add({ slug: p.slug, color: first.color, size }, { open: false })
              setDone(true)
            }}
            className={cn(OUTLINE, "h-9 px-4 text-[14px]")}
          >
            {done ? "Added" : "+ Add"}
          </Button>
        </div>
      </div>
    </li>
  )
}

export function PairsWellWith({ base, p }: { base: string; p: Product }) {
  const list = p.pairs.map(productOf).filter((x): x is Product => !!x)
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {list.map((x) => (
        <PairCard key={x.slug} base={base} p={x} />
      ))}
    </ul>
  )
}

/* Reviews ------------------------------------------------------------------------------------------------- */

function Scale({ label, ends, at }: { label: string; ends: [string, string, string]; at: number }) {
  return (
    <div>
      <p className="text-[16px] font-semibold">{label}</p>
      <div className="relative mt-4 h-px bg-border">
        <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" style={{ left: `${50 + at * 45}%` }} aria-hidden="true" />
      </div>
      <div className="mt-3 flex justify-between text-[13px] text-muted-foreground">
        {ends.map((e) => (
          <span key={e}>{e}</span>
        ))}
      </div>
      <p className="sr-only">{at === 0 ? ends[1] : at < 0 ? `Between ${ends[0]} and ${ends[1]}` : `Between ${ends[1]} and ${ends[2]}`}</p>
    </div>
  )
}

function Stars({ n }: { n: number }) {
  return (
    <span className="text-[14px] tracking-[0.1em] text-[color:var(--dc-accent)]" aria-label={`${n} out of 5`}>
      {"★★★★★".slice(0, n)}
      <span className="text-muted-foreground/40">{"★★★★★".slice(n)}</span>
    </span>
  )
}

function WriteReview({ p, open, onOpenChange }: { p: Product; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const next: Record<string, string> = {}
    if (!String(f.get("title")).trim()) next.title = "Give it a short title."
    if (String(f.get("body")).trim().length < 20) next.body = "A couple of sentences, please: what you like, and what you'd change."
    if (!String(f.get("name")).trim()) next.name = "How should we sign it?"
    setErrors(next)
    // HOOK: send the review to your reviews service; it appears once it's checked.
    if (!Object.keys(next).length) setDone(true)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) setTimeout(() => setDone(false), 200)
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-[min(560px,calc(100%-2rem))] gap-4 overflow-y-auto bg-card p-6 sm:max-w-[560px]">
        <DialogTitle className="dc-h text-[24px]">{done ? "Thank you" : "Write a review"}</DialogTitle>
        {done ? (
          <p className="text-[15px] text-muted-foreground" role="status">
            Your review of the {p.name} will appear after a quick check, usually within a day.
          </p>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-4">
            <DialogDescription className="text-[15px]">{p.name}. Reviews are from people who bought it; we post the good and the bad.</DialogDescription>
            {p.sizes?.length ? (
              <Field label={`${p.sizeLabel ?? "Size"} you bought`} id="ec-r-size">
                <Select name="size" defaultValue={p.sizes[0].name} items={p.sizes.map((s) => ({ value: s.name, label: s.name }))}>
                  <SelectTrigger id="ec-r-size" className={cn(FIELD, SELECT_FIELD)}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {p.sizes.map((s) => (
                      <SelectItem key={s.name} value={s.name}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            ) : null}
            {p.fit ? (
              <fieldset>
                <legend className="text-[14px] font-medium">How does it fit?</legend>
                <RadioGroup name="fit" defaultValue="True to size" aria-label="How does it fit?" className="mt-2 grid grid-cols-3 gap-2 text-[14px]">
                  {["Runs small", "True to size", "Runs large"].map((x) => (
                    <Label key={x} className="flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius)] border border-[color:var(--input)] px-2 py-2.5 text-[14px] leading-[inherit] font-normal select-auto has-[[data-checked]]:border-primary has-[[data-checked]]:bg-muted">
                      <RadioGroupItem value={x} className="sr-only absolute" />
                      {x}
                    </Label>
                  ))}
                </RadioGroup>
              </fieldset>
            ) : null}
            <Field label="Title" id="ec-r-title" error={errors.title}>
              <Input id="ec-r-title" name="title" maxLength={80} aria-invalid={!!errors.title} className={FIELD} />
            </Field>
            <Field label="Review" id="ec-r-body" error={errors.body}>
              <Textarea id="ec-r-body" name="body" rows={4} aria-invalid={!!errors.body} className={TEXTAREA} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" id="ec-r-name" error={errors.name} hint="First name and last initial.">
                <Input id="ec-r-name" name="name" placeholder="Sam R." aria-invalid={!!errors.name} className={FIELD} />
              </Field>
              <Field label="Email" id="ec-r-email" hint="To check your order. Never shown.">
                <Input id="ec-r-email" name="email" type="email" autoComplete="email" className={FIELD} />
              </Field>
            </div>
            <Button type="submit" className={cn(PRIMARY, "h-11 text-[15px]")}>
              Submit review
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function Reviews({ p }: { p: Product }) {
  const all = REVIEWS.filter((r) => r.product === p.slug)
  const sizes = [...new Set(all.map((r) => r.size).filter((s): s is string => !!s))].sort((a, b) => (p.sizes?.findIndex((x) => x.name === a) ?? 0) - (p.sizes?.findIndex((x) => x.name === b) ?? 0))
  const [size, setSize] = useState("")
  const [sort, setSort] = useState<"new" | "old">("new")
  const [write, setWrite] = useState(false)
  const list: Review[] = all.filter((r) => !size || r.size === size).sort((a, b) => (sort === "new" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
      <div className="lg:border-r lg:border-border lg:pr-12">
        {p.fit ? (
          <div className="grid gap-6">
            <Scale label="How it fits" ends={["Runs small", "True to size", "Runs large"]} at={p.fit.size} />
            <Scale label="Feels" ends={["Thin", "Just right", "Thick"]} at={p.fit.feel} />
          </div>
        ) : (
          <p className="text-[16px]">{all.length ? `${all.length} reviews from people who bought it.` : "No reviews yet."}</p>
        )}
        <p className="mt-6 text-[14px] text-muted-foreground">From verified buyers</p>
        <Button type="button" variant="outline" onClick={() => setWrite(true)} className={cn(OUTLINE, "mt-2 h-10 px-5 text-[15px]")}>
          Write a review
        </Button>
      </div>
      <div>
        {all.length ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {sizes.length > 1 ? (
                <ToggleGroup value={[size || "all"]} onValueChange={(v) => v[0] && setSize(v[0] === "all" ? "" : v[0])} aria-label="Size" className="flex w-auto flex-wrap gap-2 rounded-none">
                  {["all", ...sizes].map((s) => (
                    <ToggleGroupItem key={s} value={s} className={cn(TOGGLE, "h-8 rounded-full border border-[color:var(--input)] px-3.5 text-[14px] hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground")}>
                      {s === "all" ? "All sizes" : s}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              ) : null}
              <Select value={sort} onValueChange={(v) => setSort(v as "new" | "old")} items={REVIEW_SORTS}>
                <SelectTrigger aria-label="Sort reviews" className={cn(SELECT, "ml-auto")}>
                  <SizedValue labels={REVIEW_SORTS.map((s) => s.label)} />
                </SelectTrigger>
                <SelectContent>
                  {REVIEW_SORTS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <ul className="mt-4 divide-y divide-border">
              {list.map((r) => (
                <li key={r.name + r.date} className="py-4 first:pt-2">
                  {STORE.showRatings && r.rating ? <Stars n={r.rating} /> : null}
                  <p className="text-[16px] font-semibold">{r.title}</p>
                  <p className="mt-1 text-[15px]">{r.body}</p>
                  <p className="mt-1.5 text-[13px] text-muted-foreground">
                    {r.name} · Verified buyer · {r.variant} · {formatDate(r.date)}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="rounded-[var(--dc-radius-card)] border border-dashed border-border p-8 text-center">
            <p className="dc-h text-[20px]">Be the first to review it</p>
            <p className="mt-1 text-[15px] text-muted-foreground">Bought one? Tell the next person what it&apos;s like.</p>
          </div>
        )}
      </div>
      <WriteReview p={p} open={write} onOpenChange={setWrite} />
    </div>
  )
}
