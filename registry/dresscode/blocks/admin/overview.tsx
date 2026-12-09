"use client"

// The overview. A window shows the product that is picked: its photograph, what it sold and a way in. Under
// it a shelf holds the six best sellers; picking one changes the window, the chart of its days and the
// list of its orders. The four figures beside the window are the whole store's, and stay put.
// The pick lives in the URL (?product=), so a reload or a shared link opens on the same product.
import { ChartColumn, ListOrdered, Plus, TrendingDown, TrendingUp, X } from "lucide-react"
import Link from "next/link"
import { useMemo, useRef, useState, type CSSProperties } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

import { cutOf, photo } from "./assets"
import { useAdmin } from "./context"
import {
  DAILY,
  DAYS,
  PREVIOUS,
  STORES,
  TOP_PRODUCTS,
  TOTALS,
  change,
  customerById,
  dayLabel,
  money,
  ordersWith,
  productById,
  recentOrders,
  statOf,
  unitsPerDay,
  type Product,
  type ProductStat,
} from "./data"
import { Param, Tween, useGlide } from "./parts"
import { setStore } from "./store"
import { Card, EmptyScene, Page, Shot, StatusBadge, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

export function OverviewScreen() {
  const { store, href } = useAdmin()
  if (store !== STORES[0].id) {
    return (
      <Page title="Overview">
        <div className="ad-card">
          <EmptyScene
            cut="weekender-olive"
            title="Packed, and nowhere to go yet"
            body="This store has no sales so far. Add a product and it shows up here with what it sold, day by day. Orders, customers and messages follow once people start buying."
            actions={
              <>
                <Button nativeButton={false} render={<Link href={href("product")} />}>
                  <Plus /> Add a product
                </Button>
                <Button variant="outline" onClick={() => setStore(STORES[0].id)}>
                  Back to {STORES[0].name}
                </Button>
              </>
            }
          />
        </div>
      </Page>
    )
  }
  return (
    <Page title="Overview" actions={<p className="text-[13.5px] text-muted-foreground">The last 30 days, compared with the 30 days before</p>}>
      <Overview />
    </Page>
  )
}

function Overview() {
  // The page is prerendered with the best seller picked; ?product= is read in the browser.
  const [param, setParam] = useState<string | null>(null)
  // A pick shows at once; the URL follows it. When the URL changes on its own (back, a link), it wins again.
  const [picked, setPicked] = useState<string | null>(null)
  const [seen, setSeen] = useState(param)
  if (seen !== param) {
    setSeen(param)
    setPicked(null)
  }
  const id = [picked, param].find((x) => x && statOf(x)) ?? TOP_PRODUCTS[0].product.id
  const stat = statOf(id)!

  const select = (next: string) => {
    if (next === id) return
    setPicked(next)
    const url = new URL(window.location.href)
    url.searchParams.set("product", next)
    window.history.replaceState(window.history.state, "", url)
  }

  return (
    <>
      <Param name="product" onValue={setParam} />
      <div className="ad-hero">
        <ProductWindow stat={stat} />
        <Figures />
      </div>
      <Shelf selected={id} onSelect={select} />
      <div className="ad-detail">
        <DayChart stat={stat} />
        <RecentOrders stat={stat} />
      </div>
      <p className="sr-only" role="status">
        Showing {stat.product.name}: {stat.sold} sold, {money(stat.revenue)}
      </p>
    </>
  )
}

/* The window -------------------------------------------------------------------------------- */

const rankLine = (s: ProductStat) => (s.sold === 0 ? "No sales in the last 30 days" : s.rank === 1 ? "Best seller in the last 30 days" : `No. ${s.rank} in the last 30 days`)

function ProductWindow({ stat }: { stat: ProductStat }) {
  const { href } = useAdmin()
  const p = stat.product
  // Every best seller's picture is already in the window, so a pick only has to fade one in.
  const layers = TOP_PRODUCTS.some((s) => s.product.id === p.id) ? TOP_PRODUCTS : [...TOP_PRODUCTS, stat]
  return (
    <section className="ad-card ad-window" aria-label={`${p.name}: ${rankLine(stat)}`}>
      {layers.map((s) => (
        <WindowLayer key={s.product.id} product={s.product} on={s.product.id === p.id} />
      ))}
      {/* The line above and the name come in again with each pick; the figures count to their new values. */}
      <div className="ad-window-text" data-fit={p.scene ? p.scene.fit : "block"}>
        <p key={`${p.id}-rank`} className="ad-in ad-window-kicker" style={vars({ "--k": 0 })}>
          {rankLine(stat)}
        </p>
        <h2 key={p.id} className="dc-h ad-in ad-window-name" style={vars({ "--k": 1 })}>
          {p.name}
        </h2>
        <p className="ad-in ad-window-sum" style={vars({ "--k": 2 })}>
          <Tween value={stat.sold} /> sold · <Tween value={stat.revenue} format={(n) => money(Math.round(n))} />
        </p>
        <Button nativeButton={false} className="ad-in" render={<Link href={href("product", { id: p.id })} />} style={vars({ "--k": 3 })}>
          View product
        </Button>
      </div>
    </section>
  )
}

/** One product's picture: its scene, or without one its cut-out on a block of the theme's band color. */
function WindowLayer({ product, on }: { product: Product; on: boolean }) {
  const scene = product.scene
  const cut = cutOf(product.photo)
  if (!scene) {
    return (
      <div className="ad-window-layer" data-on={on} data-fit="block" aria-hidden="true">
        <span className="ad-window-disc" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="ad-window-cut" src={cut ? cut.src : photo(product.photo)} alt="" width={cut?.w ?? 512} height={cut?.h ?? 512} decoding="async" />
      </div>
    )
  }
  const at = `${scene.focus[0]}% ${scene.focus[1]}%`
  const src = photo(scene.photo)
  return (
    <div className="ad-window-layer" data-on={on} data-fit={scene.fit} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {scene.fit === "side" ? <img className="ad-window-blur" src={src} alt="" decoding="async" /> : null}
      <div className="ad-window-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={scene.w}
          height={scene.h}
          decoding="async"
          fetchPriority={on ? "high" : "low"}
          style={{ objectPosition: at, transformOrigin: at, transform: scene.zoom ? `scale(${scene.zoom})` : undefined }}
        />
      </div>
      <div className="ad-window-shade" />
    </div>
  )
}

/* The four figures --------------------------------------------------------------------------- */

const RECENT = DAILY.slice(-14)
const FIGURES: { label: string; value: string; change?: string; up?: boolean; note?: string; series: number[] }[] = [
  { label: "Sales", value: money(TOTALS.sales), change: change(TOTALS.sales, PREVIOUS.sales), up: TOTALS.sales >= PREVIOUS.sales, series: RECENT.map((d) => d.sales) },
  {
    label: "Orders",
    value: TOTALS.orders.toLocaleString("en-US"),
    change: change(TOTALS.orders, PREVIOUS.orders),
    up: TOTALS.orders >= PREVIOUS.orders,
    series: RECENT.map((d) => d.orders),
  },
  {
    label: "Average order",
    value: money(TOTALS.average, true),
    change: change(TOTALS.average, PREVIOUS.average),
    up: TOTALS.average >= PREVIOUS.average,
    series: RECENT.map((d) => d.average),
  },
  { label: "Refunds", value: money(TOTALS.refunds), note: `${TOTALS.refunded} orders`, series: RECENT.map((d) => d.refunds) },
]

function Figures() {
  return (
    <dl className="ad-card ad-figs" aria-label="The store in the last 30 days">
      {FIGURES.map((f) => {
        const max = Math.max(...f.series, 1)
        const top = f.series.lastIndexOf(Math.max(...f.series))
        return (
          <div key={f.label} className="ad-fig">
            <dt>{f.label}</dt>
            <dd className="contents">
              <span className="dc-h ad-fig-value">{f.value}</span>
              {f.change ? (
                <span className="ad-fig-change" data-dir={f.up ? "up" : "down"}>
                  {f.up ? <TrendingUp aria-hidden="true" /> : <TrendingDown aria-hidden="true" />}
                  {f.change}
                  <span className="sr-only"> against the 30 days before</span>
                </span>
              ) : (
                <span className="ad-fig-change" data-dir="flat">
                  {f.note}
                </span>
              )}
              {/* The last two weeks, a tick a day. */}
              <span className="ad-ticks" aria-hidden="true">
                {f.series.map((v, i) => (
                  <i key={i} data-top={i === top && v > 0 ? "" : undefined} style={vars({ "--v": (v / max).toFixed(3), "--i": i })} />
                ))}
              </span>
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/* The shelf --------------------------------------------------------------------------------- */

function Shelf({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  // The frame is one element that slides to the picked tile (useGlide measures it).
  const { group, frame } = useGlide(selected)
  const byKey = useRef(false)

  return (
    <section aria-labelledby="ad-shelf-title" className="grid min-w-0 gap-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
        <h2 id="ad-shelf-title" className="text-[15px] font-semibold">
          Top products
        </h2>
        <p className="text-[13px] text-muted-foreground">Pick one to see its days and its orders</p>
      </div>
      <div className="ad-shelf-wrap">
        <ToggleGroup
          ref={group}
          spacing={0}
          value={[selected]}
          onValueChange={(v) => {
            if (v[0]) onSelect(v[0])
          }}
          aria-labelledby="ad-shelf-title"
          className="ad-shelf"
          // Left and right move the focus (the group does that); the pick follows it.
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") byKey.current = true
          }}
          onKeyUp={() => {
            byKey.current = false
          }}
          onFocus={(e) => {
            if (!byKey.current) return
            byKey.current = false
            const next = (e.target as HTMLElement).closest<HTMLElement>("[data-product]")?.dataset.product
            if (next) onSelect(next)
          }}
        >
          {TOP_PRODUCTS.map((s) => (
            <ToggleGroupItem
              key={s.product.id}
              value={s.product.id}
              data-product={s.product.id}
              className={cn(flat, "ad-tile")}
              aria-label={`${s.product.name}: ${money(s.revenue)}, ${s.sold} sold`}
            >
              <Shot photo={s.product.photo} eager />
              <span className="ad-tile-text">
                <span className="ad-tile-name">{s.product.name}</span>
                <span className="dc-h ad-tile-sum">{money(s.revenue)}</span>
                <span className="ad-tile-sold">{s.sold} sold</span>
              </span>
            </ToggleGroupItem>
          ))}
          <span ref={frame} className="ad-frame" aria-hidden="true" hidden />
        </ToggleGroup>
      </div>
    </section>
  )
}

/* One product's days ------------------------------------------------------------------------- */

function DayChart({ stat }: { stat: ProductStat }) {
  const p = stat.product
  const units = useMemo(() => unitsPerDay(p.id), [p.id])
  const most = Math.max(...units)
  // The scale ends on an even number, so its middle line is a whole one.
  const top = Math.max(2, most + (most % 2))
  const peak = most > 0 ? units.lastIndexOf(most) : -1
  return (
    <Card
      icon={ChartColumn}
      label={`${p.name}: sold per day`}
      title={
        <>
          {p.name} <span className="font-normal text-muted-foreground">· sold per day</span>
        </>
      }
    >
      <div
        className="ad-dash"
        role="img"
        aria-label={
          most ? `${p.name} sold ${stat.sold} in the last 30 days. Its best day was ${dayLabel(peak)}, with ${most} sold.` : `${p.name} sold nothing in the last 30 days.`
        }
      >
        <div className="ad-dash-scale">
          <span>0</span>
          <span>{top / 2}</span>
          <span>{top}</span>
        </div>
        <div className="ad-dash-plot" style={vars({ "--n": DAYS })}>
          {units.map((u, day) => (
            <div
              key={day}
              className="ad-dash-col"
              data-peak={day === peak ? "" : undefined}
              data-zero={u === 0 ? "" : undefined}
              data-tip={day === peak ? undefined : `${dayLabel(day)} · ${u} sold`}
              data-side={day < 5 ? "left" : day > DAYS - 6 ? "right" : undefined}
              style={vars({ "--v": (u / top).toFixed(3), "--i": day })}
            >
              <i className="ad-dash-bar" />
              {day === peak ? (
                <span key={p.id} className="ad-dash-flag">
                  {dayLabel(day)} · {u} sold
                </span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="ad-dash-axis" style={vars({ "--n": DAYS })}>
          {[0, 7, 14, 21, 28].map((day) => (
            <span key={day} style={vars({ "--i": day })}>
              {dayLabel(day)}
            </span>
          ))}
        </div>
      </div>
      {/* The same numbers as a table, for screen readers. A table ignores the 1px box that hides it, so a div wears it. */}
      <div className="sr-only">
        <table>
          <caption>{p.name}: sold per day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Sold</th>
            </tr>
          </thead>
          <tbody>
            {units.map((u, day) => (
              <tr key={day}>
                <th scope="row">{dayLabel(day)}</th>
                <td>{u}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/* Its orders --------------------------------------------------------------------------------- */

const ROWS = 4

function RecentOrders({ stat }: { stat: ProductStat }) {
  const { href } = useAdmin()
  const p = stat.product
  // The list is this product's orders until the chip is closed; picking another product filters again.
  const [everyFor, setEveryFor] = useState<string | null>(null)
  const only = everyFor !== p.id
  const rows = useMemo(() => (only ? ordersWith(p.id).slice(0, ROWS) : recentOrders(ROWS)), [only, p.id])
  return (
    <Card
      icon={ListOrdered}
      title="Recent orders"
      side={
        only ? (
          <Badge className="ad-chip">
            <span>{p.name}</span>
            <Button variant="ghost" size="icon-xs" className={flat} aria-label="Show orders for every product" onClick={() => setEveryFor(p.id)}>
              <X />
            </Button>
          </Badge>
        ) : (
          <Button variant="ghost" size="sm" className={cn(flat, "h-7 px-2 text-[13px]")} onClick={() => setEveryFor(null)}>
            Only this product
          </Button>
        )
      }
    >
      {rows.length ? (
        <ul key={only ? p.id : "every"} className="ad-rows">
          {rows.map((o, i) => {
            const line = (only && o.lines.find((l) => l.product === p.id)) || o.lines[0]
            return (
              <li key={o.id} style={vars({ "--i": i })}>
                <Link href={href("order", { id: String(o.id) })} className="ad-row">
                  <Shot photo={productById(line.product)?.photo ?? p.photo} className="ad-thumb" />
                  <span className="ad-row-id">#{o.id}</span>
                  <span className="ad-row-who">{customerById(o.customer)?.name}</span>
                  <StatusBadge status={o.status} className="ad-row-status" />
                  <span className="ad-row-sum">{money(o.total, true)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="px-4 py-10 text-center text-[14px] text-muted-foreground">No orders for this product in the last 30 days.</p>
      )}
    </Card>
  )
}
