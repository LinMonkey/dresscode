"use client"

// Menu page (/menu — matching R-M editorial printed menu with category underline tabs, multi-select
// dietary/allergen filters, empty state, hairline-divided large dish names and flash-free sticky
// hovered dish preview), Dish detail (/menu/<slug> — photographic or pure typographic when no photo),
// and Printable menu (/menu/print, formatted for A4 & Letter).
import { ArrowLeft, Printer } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import {
  BRANDS,
  DIETARY_FILTERS,
  HALDEN_CATEGORIES,
  MENU_ITEMS,
  MORROW_CATEGORIES,
  type DietaryTag,
  type MenuItem,
  type Variant,
} from "./data"
import { PageFrame, WRAP } from "./shell"
import { menuItemOf, money, to } from "./site"
import { cart } from "./store"
import { Photo } from "./ui"

export function MenuPage({ base, variant }: { base: string; variant: Variant }) {
  const categories = variant === "cafe" ? MORROW_CATEGORIES : HALDEN_CATEGORIES
  const items = MENU_ITEMS.filter((m) => m.brand === variant)
  const photographedItems = items.filter((m): m is MenuItem & { photo: string } => Boolean(m.photo))

  const [activeCategory, setActiveCategory] = useState<string>("All")
  const [selectedDietary, setSelectedDietary] = useState<DietaryTag[]>([])
  const [hovered, setHovered] = useState<MenuItem>(items[0])

  const toggleDietary = (tag: DietaryTag) => {
    setSelectedDietary((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  const filtered = items.filter((item) => {
    if (activeCategory !== "All" && item.category !== activeCategory) return false
    if (selectedDietary.length && !selectedDietary.every((tag) => item.dietary.includes(tag))) return false
    return true
  })

  const activeItem = filtered.some((f) => f.slug === hovered.slug) ? hovered : (filtered[0] ?? items[0])
  const hasPhoto = Boolean(activeItem?.photo)

  return (
    <PageFrame base={base} variant={variant} current="menu">
      <section className={cn(WRAP, "pt-12 pb-20 sm:pt-16 sm:pb-28")}>
        {/* Top bar: categories + Print link */}
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-border pb-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2" role="tablist" aria-label="Menu categories">
            {["All", ...categories].map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "cursor-pointer pb-1.5 text-[14px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ring)]",
                    active
                      ? "border-b-2 border-foreground font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <Link
            href={to(base, "menu", "print")}
            className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Print the menu
          </Link>
        </div>

        {/* Multi-select dietary & allergen filter row */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
          <span className="text-muted-foreground">Filter:</span>
          {DIETARY_FILTERS.map((tag) => {
            const on = selectedDietary.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={on}
                onClick={() => toggleDietary(tag)}
                className={cn(
                  "cursor-pointer rounded-[var(--radius)] px-2.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--ring)]",
                  on
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {tag}
              </button>
            )
          })}
          {selectedDietary.length > 0 || activeCategory !== "All" ? (
            <button
              type="button"
              onClick={() => {
                setSelectedDietary([])
                setActiveCategory("All")
              }}
              className="ml-auto cursor-pointer text-[12px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Clear filters
            </button>
          ) : null}
        </div>

        {/* Two-column editorial layout: printed dish list left, sticky preview right */}
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-start lg:gap-16">
          <div>
            <h1 className="sr-only">{BRANDS[variant].name} Menu</h1>
            {filtered.length === 0 ? (
              <div className="border-y border-border py-16 text-center">
                <p className="dc-h text-[26px]">No dishes match every filter</p>
                <p className="mt-2 text-[14px] text-muted-foreground">
                  Our kitchen adapts many dishes on request—try clearing one filter or let us know your allergies when booking.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDietary([])
                    setActiveCategory("All")
                  }}
                  className="mt-5 cursor-pointer text-[13px] font-medium text-foreground underline underline-offset-4"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {filtered.map((item) => (
                  <li
                    key={item.slug}
                    onMouseEnter={() => setHovered(item)}
                    onFocus={() => setHovered(item)}
                    className="group py-6"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="min-w-0">
                        <Link
                          href={to(base, "menu", item.slug)}
                          className="dc-h text-[clamp(1.6rem,3.2vw,2.6rem)] leading-[1.06] transition-opacity group-hover:opacity-75 focus-visible:underline focus-visible:outline-none"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1.5 text-[14px] text-muted-foreground">{item.ingredients}</p>
                        {item.allergens.length > 0 || item.dietary.length > 0 ? (
                          <p className="mt-2 text-[12px] text-muted-foreground">
                            {item.dietary.slice(0, 3).join(" · ")}
                            {item.allergens.length ? ` — Contains: ${item.allergens.join(", ")}` : " — No major allergens"}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-2">
                        <span className="dc-num text-[16px] font-medium text-foreground">{money(item.price)}</span>
                        {item.orderable ? (
                          <button
                            type="button"
                            aria-label={`Add ${item.name} to order`}
                            onClick={() =>
                              cart.add(
                                { slug: item.slug, name: item.name, price: item.price, photo: item.photo },
                                1,
                                { open: true },
                              )
                            }
                            className="cursor-pointer text-[12px] text-muted-foreground underline underline-offset-4 hover:text-foreground"
                          >
                            + Add
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Sticky preview on desktop: preloaded stacked photos (zero flash) or pure typography when dish has no photo */}
          <aside className="hidden lg:sticky lg:top-28 lg:block" aria-label="Dish preview">
            {activeItem ? (
              hasPhoto ? (
                <>
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                    {photographedItems.map((d) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={d.slug}
                        src={photo(d.photo)}
                        alt={d.slug === activeItem.slug ? d.name : ""}
                        loading="eager"
                        decoding="async"
                        className={cn(
                          "absolute inset-0 size-full object-cover transition-opacity duration-150",
                          d.slug === activeItem.slug ? "opacity-100" : "pointer-events-none opacity-0",
                        )}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4">
                    <p className="text-[14px] font-medium text-foreground">{activeItem.name}</p>
                    <p className="dc-num text-[14px] text-muted-foreground">{money(activeItem.price)}</p>
                  </div>
                  <p className="mt-1 text-[13px] text-muted-foreground">{activeItem.ingredients}</p>
                </>
              ) : (
                <div className="rounded-[var(--dc-radius-card)] border border-border bg-card p-7">
                  <p className="text-[12px] text-muted-foreground">{activeItem.category}</p>
                  <div className="mt-2 flex items-baseline justify-between gap-4">
                    <p className="dc-h text-[28px] leading-tight text-foreground">{activeItem.name}</p>
                    <p className="dc-num shrink-0 text-[16px] text-foreground">{money(activeItem.price)}</p>
                  </div>
                  <p className="mt-2 text-[13px] text-muted-foreground">{activeItem.ingredients}</p>
                  <p className="mt-5 border-t border-border pt-4 text-[14px] leading-relaxed text-foreground/85">
                    {activeItem.description}
                  </p>
                  <p className="mt-4 text-[12px] text-muted-foreground">
                    Pairing: <span className="text-foreground">{activeItem.pairing.title}</span>
                  </p>
                </div>
              )
            ) : null}
          </aside>
        </div>
      </section>
    </PageFrame>
  )
}

/* Dish Detail Page (/menu/<slug>) --------------------------------------------------------------- */

export function DishDetailPage({ base, variant, slug }: { base: string; variant: Variant; slug: string }) {
  const item = menuItemOf(slug)
  if (!item) return null
  const related = MENU_ITEMS.filter((m) => m.brand === item.brand && m.slug !== item.slug && m.photo).slice(0, 3)

  const detailsBlock = (
    <div>
      <p className="text-[13px] text-muted-foreground">{item.category}</p>
      <div className="mt-2 flex items-baseline justify-between gap-4">
        <h1 className="dc-h text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.98]">{item.name}</h1>
        <span className="dc-num text-[22px] font-medium">{money(item.price)}</span>
      </div>
      <p className="mt-3 text-[15px] text-muted-foreground">{item.ingredients}</p>
      <p className="mt-6 max-w-[44em] text-[15px] leading-relaxed text-foreground/90">{item.description}</p>

      <dl className="mt-8 divide-y divide-border border-y border-border text-[13px]">
        <div className="flex justify-between gap-4 py-3.5">
          <dt className="text-muted-foreground">Dietary notes</dt>
          <dd className="text-right text-foreground">
            {item.dietary.length ? item.dietary.join(", ") : "Standard preparation"}
          </dd>
        </div>
        <div className="flex justify-between gap-4 py-3.5">
          <dt className="text-muted-foreground">Allergens</dt>
          <dd className="text-right text-foreground">
            {item.allergens.length ? item.allergens.join(", ") : "None of the major allergens"}
          </dd>
        </div>
        <div className="py-3.5">
          <dt className="text-muted-foreground">
            {item.brand === "cafe" ? "Coffee & bakery pairing" : "Sommelier pairing"}
          </dt>
          <dd className="mt-1 text-foreground">
            <strong className="font-medium">{item.pairing.title}</strong> — {item.pairing.note}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        {item.brand === "cafe" || item.orderable ? (
          <Button
            size="lg"
            className="h-11 px-6 text-[14px]"
            aria-label={`Add ${item.name} to order`}
            onClick={() =>
              cart.add(
                { slug: item.slug, name: item.name, price: item.price, photo: item.photo },
                1,
                { open: true },
              )
            }
          >
            Add to order · {money(item.price)}
          </Button>
        ) : null}
        {item.brand === "restaurant" ? (
          <Button
            size="lg"
            variant={item.orderable ? "outline" : "default"}
            className="h-11 px-6 text-[14px]"
            nativeButton={false}
            render={<Link href={to(base, "reserve")} />}
          >
            Reserve a table
          </Button>
        ) : null}
      </div>
    </div>
  )

  return (
    <PageFrame base={base} variant={variant} current="dish">
      <article className={cn(WRAP, "pt-10 pb-24 sm:pt-14")}>
        <Link
          href={to(base, "menu")}
          className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to menu
        </Link>

        {item.photo ? (
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start lg:gap-16">
            <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
              <Photo src={item.photo} alt={item.name} priority />
            </div>
            {detailsBlock}
          </div>
        ) : (
          /* Pure typographic layout for dishes without a dedicated photograph */
          <div className="mx-auto mt-10 max-w-[740px] border-t border-border pt-10">{detailsBlock}</div>
        )}

        <section aria-labelledby="more-dishes" className="mt-20 border-t border-border pt-12">
          <h2 id="more-dishes" className="text-[13px] text-muted-foreground">
            Also on the menu
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={to(base, "menu", r.slug)} className="group block">
                  {r.photo ? (
                    <div className="aspect-[3/2] overflow-hidden rounded-[var(--dc-radius-card)] bg-muted">
                      <Photo src={r.photo} alt={r.name} className="transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                  ) : null}
                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="text-[15px] font-medium group-hover:underline underline-offset-4">{r.name}</span>
                    <span className="dc-num text-[14px] text-muted-foreground">{money(r.price)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </PageFrame>
  )
}

/* Printable Menu (/menu/print) — A4 & Letter ready, nav hidden in @media print ------------------ */

export function PrintMenuPage({ base, variant }: { base: string; variant: Variant }) {
  const b = BRANDS[variant]
  const categories = variant === "cafe" ? MORROW_CATEGORIES : HALDEN_CATEGORIES
  const items = MENU_ITEMS.filter((m) => m.brand === variant)

  return (
    <div className="min-h-full bg-background text-foreground">
      {/* Screen-only toolbar */}
      <div className="border-b border-border bg-card print:hidden">
        <div className="mx-auto flex max-w-[780px] items-center justify-between gap-4 px-6 py-4">
          <Link
            href={to(base, "menu")}
            className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to {b.name}
          </Link>
          <Button size="sm" onClick={() => window.print()} className="h-9 gap-2 px-4 text-[13px]">
            <Printer className="size-3.5" aria-hidden="true" />
            Print menu
          </Button>
        </div>
      </div>

      {/* Printable sheet (works cleanly on both A4 210mm and US Letter 8.5in) */}
      <main id="main" className="mx-auto max-w-[740px] px-8 py-12 print:max-w-none print:px-0 print:py-0">
        <header className="border-b border-foreground/30 pb-6 text-center">
          <h1 className="dc-h text-[36px] leading-none print:text-[30px]">{b.name}</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            {b.address} · {b.phone}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {variant === "cafe" ? "Daily Bakehouse Menu" : "Autumn / Winter Dinner Menu"}
          </p>
        </header>

        <div className="mt-8 grid gap-8 sm:grid-cols-2 print:grid-cols-2 print:gap-x-10 print:gap-y-6">
          {categories.map((cat) => {
            const group = items.filter((m) => m.category === cat)
            if (!group.length) return null
            return (
              <section key={cat} className="break-inside-avoid">
                <h2 className="dc-h border-b border-border pb-1.5 text-[18px]">{cat}</h2>
                <ul className="mt-3 grid gap-3">
                  {group.map((dish) => (
                    <li key={dish.slug} className="flex items-baseline justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-medium text-foreground">{dish.name}</p>
                        <p className="text-[12px] text-muted-foreground">{dish.ingredients}</p>
                      </div>
                      <span className="dc-num shrink-0 text-[13px] text-foreground">{money(dish.price)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>

        <footer className="mt-10 border-t border-foreground/20 pt-4 text-center text-[11px] text-muted-foreground">
          Please inform your server of any food allergies. Menu changes daily with the harbor catch and regional harvest.
        </footer>
      </main>
    </div>
  )
}
