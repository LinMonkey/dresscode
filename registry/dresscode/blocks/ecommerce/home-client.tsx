"use client"

// The home pages' moving parts: "Shop by department" (one shelf, and tabs that restock it with a
// department's things) and "Shop the room" (hotspots on the photo and one button for the whole bed).
import { Plus, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

import { Photo, Price } from "./cards"
import { CATEGORIES, HOME_DEPARTMENT, PRODUCTS, type CategoryId } from "./data"
import { Shelf } from "./shelf"
import { bestSelling, linePrice, money, productOf, shopPath, to } from "./site"
import { cart } from "./store"
import { BARE, OUTLINE, PRIMARY, TAB, WRAP } from "./styles"

export function DepartmentShelves({ base }: { base: string }) {
  const [tab, setTab] = useState<CategoryId>(CATEGORIES[0].id)
  const dept = CATEGORIES.find((c) => c.id === tab) ?? CATEGORIES[0]
  const list = bestSelling(PRODUCTS.filter((p) => p.category === dept.id))
  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as CategoryId)} render={<section aria-labelledby="ec-depts" />} className="block">
      <div className={cn(WRAP, "flex flex-wrap items-end justify-between gap-x-8 gap-y-2")}>
        <h2 id="ec-depts" className="dc-h text-[clamp(1.5rem,2.4vw,1.9rem)] leading-tight">
          Shop by department
        </h2>
        <TabsList
          variant="line"
          aria-label="Department"
          className="ec-scroll -mx-3 flex h-auto w-auto max-w-[calc(100%+1.5rem)] gap-1 overflow-x-auto rounded-none p-0 text-[15px] group-data-horizontal/tabs:h-auto"
        >
          {CATEGORIES.map((c) => (
            <TabsTrigger
              key={c.id}
              value={c.id}
              className={cn(
                TAB,
                "relative h-10 px-3 whitespace-nowrap text-muted-foreground hover:text-foreground data-active:font-semibold data-active:text-foreground dark:text-muted-foreground dark:hover:text-foreground dark:data-active:text-foreground",
                "after:bg-primary after:transition-none group-data-horizontal/tabs:after:inset-x-2 group-data-horizontal/tabs:after:-bottom-px group-data-horizontal/tabs:after:h-[3px]",
              )}
            >
              {c.short}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value={tab} className="mt-3 text-[1em]">
        <Shelf
          key={tab}
          base={base}
          products={list}
          label={dept.name}
          enter
          head={<p className="max-w-[40em] text-[15px] text-muted-foreground">{dept.blurb}</p>}
          aside={
            <Link href={to(base, shopPath(dept.id))} className="text-[15px] font-medium whitespace-nowrap underline underline-offset-4 hover:no-underline">
              Shop all {dept.short}
            </Link>
          }
        />
      </TabsContent>
    </Tabs>
  )
}

export function ShopTheRoom({ base }: { base: string }) {
  const room = HOME_DEPARTMENT.room
  const items = room.items.map((it) => ({ ...it, p: productOf(it.slug)! }))
  const [open, setOpen] = useState<number | null>(1)
  const [added, setAdded] = useState<string | null>(null)
  const total = items.reduce((n, it) => n + linePrice({ slug: it.slug, size: it.size }), 0)
  const add = (list: typeof items, key: string) => {
    cart.add(list.map((it) => ({ slug: it.slug, color: it.color, size: it.size })))
    setAdded(key)
    setTimeout(() => setAdded(null), 1600)
  }
  return (
    <section aria-labelledby="ec-room" className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center">
      <div className="relative z-[1] aspect-[3/2] lg:aspect-[16/9]">
        {/* The photo clips to its corners; the hotspots' cards may hang over the edge. */}
        <Photo
          src={room.photo}
          alt="A bed made with an oat linen duvet cover, a rust check wool throw and a lit candle on the nightstand"
          className="absolute inset-0 rounded-[var(--dc-radius-card)]"
        />
        {items.map((it, i) => (
          <div key={it.slug} className="absolute" style={{ left: `${it.at[0]}%`, top: `${it.at[1]}%` }}>
            <Button
              type="button"
              variant="link"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              aria-label={`${it.p.name}${it.color ? `, ${it.color}` : ""}`}
              className={cn(
                BARE,
                "grid size-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white text-[#141414] shadow-[0_0_0_6px_rgb(255_255_255/0.35)] transition-transform hover:scale-110 active:not-aria-[haspopup]:-translate-y-1/2",
              )}
            >
              {open === i ? <X className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
            </Button>
            {open === i ? (
              <div
                className={cn(
                  "absolute top-5 z-10 flex w-[248px] gap-3 rounded-[var(--dc-radius-card)] bg-white p-2.5 text-[#141414] shadow-[0_14px_34px_-14px_rgb(0_0_0/0.5)]",
                  it.at[0] > 55 ? "right-0" : "left-0",
                )}
              >
                <span className="size-16 shrink-0 overflow-hidden rounded-[var(--radius)] bg-[#f4f3f0]">
                  <Photo src={it.p.photos[0]} alt="" className="bg-transparent" />
                </span>
                <span className="min-w-0 flex-1">
                  <Link
                    href={`${to(base, "products", it.slug)}${it.color ? `?color=${encodeURIComponent(it.color)}` : ""}`}
                    className="block text-[13px] leading-snug font-medium hover:underline"
                  >
                    {it.p.name.replace(/, \d+ oz$/, "")}
                    {it.color ? ` · ${it.color}` : ""}
                  </Link>
                  <Price p={it.p} size={it.size} className="text-[13px] font-semibold [&_s]:text-black/50" />
                  <Button
                    type="button"
                    onClick={() => add([it], it.slug)}
                    className={cn(
                      BARE,
                      "mt-1.5 block h-7 w-full cursor-pointer rounded-[calc(var(--radius)-2px)] bg-[color:var(--dc-primary)] text-[12px] font-semibold text-[color:var(--dc-primary-fg)] hover:bg-[color:var(--dc-primary)] dark:bg-[#141414] dark:text-white dark:hover:bg-[#141414]",
                    )}
                  >
                    {added === it.slug ? "Added" : "Add to cart"}
                  </Button>
                </span>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div>
        <h2 id="ec-room" className="dc-h text-[clamp(1.6rem,2.6vw,2.1rem)] leading-tight">
          {room.title}
        </h2>
        <p className="mt-1 text-[15px] text-muted-foreground">{room.text}</p>
        <ul className="mt-4 divide-y divide-border rounded-[var(--dc-radius-card)] border border-border bg-card">
          {items.map((it) => (
            <li key={it.slug} className="flex items-center gap-3 p-3">
              <span className="size-14 shrink-0 overflow-hidden rounded-[var(--radius)]">
                <Photo src={it.p.photos[0]} alt="" />
              </span>
              <span className="min-w-0 flex-1">
                <Link href={to(base, "products", it.slug)} className="block text-[15px] leading-snug font-medium hover:underline">
                  {it.p.name.replace(/, \d+ oz$/, "")}
                </Link>
                <span className="block text-[13px] text-muted-foreground">{[it.color, it.size?.replace("Full/Queen", "Queen")].filter(Boolean).join(" · ") || "8 oz"}</span>
                <Price p={it.p} size={it.size} className="text-[14px] font-semibold" />
              </span>
              <Button
                type="button"
                variant="outline"
                onClick={() => add([it], it.slug)}
                className={cn(
                  OUTLINE,
                  "h-9 border-[color:var(--dc-accent)] px-4 text-[14px] text-[color:var(--dc-accent)] hover:text-[color:var(--dc-accent)] dark:border-[color:var(--dc-accent)]",
                )}
              >
                {added === it.slug ? "Added" : "Add"}
              </Button>
            </li>
          ))}
        </ul>
        <Button type="button" onClick={() => add(items, "all")} className={cn(PRIMARY, "mt-4 h-12 w-full text-[16px]")}>
          {added === "all" ? (
            "Added all 3"
          ) : (
            <>
              Add all {items.length} to cart · {money(total)}
            </>
          )}
        </Button>
      </div>
    </section>
  )
}
