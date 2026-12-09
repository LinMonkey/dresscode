"use client"

// The products list, as a table or as a grid of cards. Filters by status (?status= in the URL), a search,
// a category and a stock filter, columns that sort. The switch on a row puts a product on sale or takes it
// off (state.ts keeps that, so the editor agrees), and ticked rows can be put on sale, taken off or archived
// together. A row opens the product's editor.
import { Archive, ArchiveRestore, Check, Download, MoreHorizontal, PencilLine, Plus, X, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState, type CSSProperties, type MouseEvent } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

import { useAdmin } from "./context"
import { CATEGORIES, STORES, categoryName, money, priceOf, statOf, stockLevel, totalStock, variantsOf, type CategoryId, type Product, type ProductStatus } from "./data"
import { Pager, Param, Pick, SearchBox, Segmented, SortHead, downloadCsv, writeParam, type Choice, type Sort } from "./parts"
import { setProductStatus, useProducts } from "./state"
import { setStore } from "./store"
import { EmptyScene, Page, Shot, StockBadge, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Tab = "all" | "active" | "draft" | "archived"
const TABS: { value: Tab; label: string; status?: ProductStatus }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "On sale", status: "Active" },
  { value: "draft", label: "Drafts", status: "Draft" },
  { value: "archived", label: "Archived", status: "Archived" },
]
const isTab = (v: string | null): v is Tab => TABS.some((t) => t.value === v)

type CategoryPick = "all" | CategoryId
const CATEGORY_CHOICES: Choice<CategoryPick>[] = [{ value: "all", label: "All categories" }, ...CATEGORIES.map((c) => ({ value: c.id, label: c.name }))]
type StockPick = "any" | "low" | "out"
const STOCK_CHOICES: Choice<StockPick>[] = [
  { value: "any", label: "Any stock" },
  { value: "low", label: "Low stock" },
  { value: "out", label: "Out of stock" },
]
type View = "table" | "grid"

const PER = 12
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`

/** "$36" for one price, "$36 – $98" when the sizes differ. */
export function priceRange(p: Product): string {
  const prices = variantsOf(p).map((v) => priceOf(p, v))
  const low = Math.min(...prices)
  const high = Math.max(...prices)
  return low === high ? money(low) : `${money(low)} – ${money(high)}`
}

const SHELF: Record<ProductStatus, { label: string; icon: LucideIcon; tone?: "new" }> = {
  Active: { label: "On sale", icon: Check },
  Draft: { label: "Draft", icon: PencilLine, tone: "new" },
  Archived: { label: "Archived", icon: Archive },
}

/** Whether a product is on sale, a draft or archived: a word with an icon. */
export function ShelfBadge({ status, className }: { status: ProductStatus; className?: string }) {
  const { label, icon: Icon, tone } = SHELF[status]
  return (
    <Badge variant="secondary" data-tone={tone} className={cn("ad-status", className)}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  )
}

export function ProductsScreen() {
  const { store, href } = useAdmin()
  const router = useRouter()
  const live = store === STORES[0].id
  const every = useProducts()
  const products = useMemo(() => (live ? every : []), [live, every])

  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<CategoryPick>("all")
  const [stock, setStock] = useState<StockPick>("any")
  const [view, setView] = useState<View>("table")
  const [sort, setSort] = useState<Sort<"name" | "stock" | "price" | "sold">>({ key: "sold", dir: "desc" })
  const [page, setPage] = useState(1)
  const [picked, setPicked] = useState<string[]>([])

  const q = query.trim().toLowerCase()
  const narrowed = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === "all" || p.category === category) &&
          (stock === "any" || stockLevel(p) === (stock === "low" ? "Low stock" : "Out of stock")) &&
          (!q || `${p.name} ${categoryName(p.category)} ${p.tags.join(" ")} ${p.colors.join(" ")}`.toLowerCase().includes(q)),
      ),
    [products, category, stock, q],
  )
  const rows = useMemo(() => {
    const status = TABS.find((t) => t.value === tab)!.status
    const dir = sort.dir === "asc" ? 1 : -1
    const by = { name: (p: Product) => p.name, stock: totalStock, price: (p: Product) => p.price, sold: (p: Product) => statOf(p.id)?.sold ?? 0 }[sort.key]
    return narrowed
      .filter((p) => !status || p.status === status)
      .sort((a, b) => {
        const x = by(a)
        const y = by(b)
        return dir * (typeof x === "string" ? x.localeCompare(y as string) : x - (y as number)) || a.name.localeCompare(b.name)
      })
  }, [narrowed, tab, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const at = Math.min(page, pages)
  const shown = rows.slice((at - 1) * PER, at * PER)

  const refine =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setPage(1)
      setPicked([])
    }
  const pickTab = (t: Tab) => {
    refine(setTab)(t)
    writeParam("status", t === "all" ? null : t)
  }
  const clear = () => {
    setQuery("")
    setCategory("all")
    setStock("any")
    pickTab("all")
  }

  const onPage = shown.map((p) => p.id)
  const allOnPage = onPage.length > 0 && onPage.every((id) => picked.includes(id))
  const someOnPage = onPage.some((id) => picked.includes(id))
  const toggle = (id: string, on: boolean) => setPicked((all) => (on ? [...all, id] : all.filter((x) => x !== id)))
  const chosen = products.filter((p) => picked.includes(p.id))

  const shelve = (list: Product[], status: ProductStatus) => {
    const undo = setProductStatus(
      list.map((p) => p.id),
      status,
    )
    const what = status === "Active" ? "on sale" : status === "Draft" ? "off sale, as a draft" : "archived"
    toast.success(list.length === 1 ? `${list[0].name} is ${what}` : `${list.length} products are ${what}`, { action: { label: "Undo", onClick: undo } })
    setPicked([])
  }
  const exportCsv = () => {
    downloadCsv("products.csv", [
      ["Product", "Category", "Status", "In stock", "Price", "Sold in 30 days", "Revenue in 30 days"],
      ...rows.map((p) => [p.name, categoryName(p.category), SHELF[p.status].label, totalStock(p), priceRange(p), statOf(p.id)?.sold ?? 0, statOf(p.id)?.revenue ?? 0]),
    ])
    toast.success("Saved products.csv", { description: `${plural(rows.length, "product")}, as the list shows them now.` })
  }
  const openRow = (p: Product) => (e: MouseEvent<HTMLElement>) => {
    if (!(e.target as HTMLElement).closest("a, button, [role=checkbox], [role=switch], [role=menu]")) router.push(href("product", { id: p.id }))
  }
  const onSale = products.filter((p) => p.status === "Active").length

  const menu = (p: Product) => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className={flat} aria-label={`Actions for ${p.name}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={() => router.push(href("product", { id: p.id }))}>
            <PencilLine /> Edit
          </DropdownMenuItem>
          {p.status === "Archived" ? (
            <DropdownMenuItem onClick={() => shelve([p], "Draft")}>
              <ArchiveRestore /> Bring back as a draft
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => shelve([p], "Archived")}>
              <Archive /> Archive
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
  const onSaleSwitch = (p: Product) =>
    p.status === "Archived" ? (
      <ShelfBadge status="Archived" />
    ) : (
      <span className="inline-flex items-center gap-2">
        <Switch checked={p.status === "Active"} onCheckedChange={(on) => shelve([p], on ? "Active" : "Draft")} aria-label={`${p.name} is on sale`} />
        <span className="ad-wide text-[13px] leading-none text-muted-foreground">{p.status === "Active" ? "On sale" : "Draft"}</span>
      </span>
    )

  return (
    <Page
      className="ad-pr"
      title="Products"
      sub={products.length ? `${plural(products.length, "product")}, ${onSale} on sale` : "Everything the store sells"}
      actions={
        <>
          {products.length ? (
            <Button variant="outline" onClick={exportCsv}>
              <Download /> Export
            </Button>
          ) : null}
          <Button nativeButton={false} render={<Link href={href("product")} />}>
            <Plus /> Add product
          </Button>
        </>
      }
    >
      <style href="dc-admin-products" precedence="default">
        {CSS}
      </style>
      <Param name="status" onValue={(v) => setTab(isTab(v) ? v : "all")} />
      {!products.length ? (
        <div className="ad-card">
          <EmptyScene
            cut="jars"
            title="Empty jars, empty shelves"
            body="This store sells nothing yet. Add the first product with a photo and a price, and it is ready for its first order."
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
      ) : (
        <>
          <div className="ad-bar">
            <Segmented
              label="Product status"
              value={tab}
              onValueChange={pickTab}
              options={TABS.map((t) => ({ value: t.value, label: t.label, count: narrowed.filter((p) => !t.status || p.status === t.status).length }))}
            />
            <div className="ad-bar-end">
              <Segmented
                label="Show the products as"
                value={view}
                onValueChange={setView}
                options={[
                  { value: "table", label: "Table" },
                  { value: "grid", label: "Grid" },
                ]}
              />
            </div>
          </div>
          <div className="ad-bar">
            <SearchBox value={query} onChange={refine(setQuery)} placeholder="Search by name, category or tag" label="Search products" />
            <div className="ad-bar-end">
              <Pick label="Category" value={category} onChange={refine(setCategory)} options={CATEGORY_CHOICES} />
              <Pick label="Stock" value={stock} onChange={refine(setStock)} options={STOCK_CHOICES} />
            </div>
          </div>

          {!shown.length ? (
            <div className="ad-card">
              <EmptyScene
                cut="plates-sage"
                title="A clean plate"
                body={q ? `Nothing on the shelves matches “${query.trim()}”. Try a name, a category or a tag.` : "No product matches these filters."}
                actions={
                  <Button variant="outline" onClick={clear}>
                    Clear the filters
                  </Button>
                }
              />
            </div>
          ) : (
            <section className={view === "grid" ? "grid gap-3" : "ad-card"} aria-label="Products">
              {chosen.length ? (
                <div className="ad-bulk" role="toolbar" aria-label="Selected products">
                  <span>{chosen.length} selected</span>
                  <Button size="sm" data-main="" onClick={() => shelve(chosen, "Active")}>
                    Put on sale
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => shelve(chosen, "Draft")}>
                    Take off sale
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => shelve(chosen, "Archived")}>
                    <Archive /> Archive
                  </Button>
                  <Button size="icon-sm" variant="ghost" aria-label="Clear the selection" onClick={() => setPicked([])}>
                    <X />
                  </Button>
                </div>
              ) : null}
              {view === "table" ? (
                <Table className="ad-table">
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-10">
                        <Checkbox
                          checked={allOnPage}
                          indeterminate={someOnPage && !allOnPage}
                          onCheckedChange={(on) => setPicked((all) => (on ? [...new Set([...all, ...onPage])] : all.filter((id) => !onPage.includes(id))))}
                          aria-label="Select every product on this page"
                        />
                      </TableHead>
                      <SortHead sort={sort} by="name" onSort={setSort}>
                        Product
                      </SortHead>
                      <TableHead>Status</TableHead>
                      <SortHead sort={sort} by="stock" onSort={setSort} num>
                        In stock
                      </SortHead>
                      <SortHead sort={sort} by="price" onSort={setSort} num>
                        Price
                      </SortHead>
                      <SortHead sort={sort} by="sold" onSort={setSort} num>
                        Sold in 30 days
                      </SortHead>
                      <TableHead className="w-10">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody key={`${tab} ${q} ${category} ${stock} ${sort.key} ${sort.dir} ${at}`}>
                    {shown.map((p, i) => {
                      const on = picked.includes(p.id)
                      const level = stockLevel(p)
                      const stat = statOf(p.id)
                      return (
                        <TableRow key={p.id} data-click="" data-state={on ? "selected" : undefined} style={vars({ "--i": i })} onClick={openRow(p)}>
                          <TableCell className="ad-wide">
                            <Checkbox checked={on} onCheckedChange={(v) => toggle(p.id, v)} aria-label={`Select ${p.name}`} />
                          </TableCell>
                          <TableCell data-at="lead" className="ad-narrow">
                            <Shot photo={p.photo} />
                          </TableCell>
                          <TableCell data-at="title">
                            <span className="ad-cell">
                              <Shot photo={p.photo} className="ad-wide" />
                              <span className="ad-cell-text">
                                <Link href={href("product", { id: p.id })} className="ad-link w-fit max-w-full">
                                  {p.name}
                                </Link>
                                <span className="ad-wide">{categoryName(p.category)}</span>
                              </span>
                            </span>
                          </TableCell>
                          <TableCell data-at="aside">{onSaleSwitch(p)}</TableCell>
                          <TableCell data-at="sub" data-num="">
                            <span className="ad-narrow">{categoryName(p.category)} · </span>
                            <span className="inline-flex items-center justify-end gap-2">
                              {level !== "In stock" ? <StockBadge level={level} className="ad-wide" /> : null}
                              <span>
                                {totalStock(p)}
                                <span className="ad-narrow"> in stock</span>
                              </span>
                            </span>
                          </TableCell>
                          <TableCell data-at="end" data-num="">
                            {priceRange(p)}
                          </TableCell>
                          <TableCell data-num="">
                            <span className="font-semibold">{stat?.sold ?? 0}</span>
                            <span className="ml-2 text-muted-foreground">{money(stat?.revenue ?? 0)}</span>
                          </TableCell>
                          <TableCell>{menu(p)}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              ) : (
                <ul key={`${tab} ${q} ${category} ${stock} ${at}`} className="ad-pr-grid">
                  {shown.map((p, i) => {
                    const level = stockLevel(p)
                    const on = picked.includes(p.id)
                    return (
                      <li key={p.id} className="ad-card ad-pr-tile ad-in-row" data-picked={on ? "" : undefined} style={vars({ "--i": i })} onClick={openRow(p)}>
                        <Shot photo={p.photo} />
                        <Checkbox checked={on} onCheckedChange={(v) => toggle(p.id, v)} aria-label={`Select ${p.name}`} className="ad-pr-check bg-card" />
                        <div className="grid gap-1.5 border-t border-border px-3 pt-2.5 pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="grid min-w-0 leading-snug">
                              <Link href={href("product", { id: p.id })} className="ad-link w-fit max-w-full truncate">
                                {p.name}
                              </Link>
                              <span className="truncate text-[13px] text-muted-foreground">{categoryName(p.category)}</span>
                            </div>
                            {menu(p)}
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="dc-h text-[17px] tabular-nums">{priceRange(p)}</span>
                            {onSaleSwitch(p)}
                          </div>
                          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
                            {level !== "In stock" ? <StockBadge level={level} /> : null}
                            <span className="tabular-nums">{totalStock(p)} in stock</span>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
              <div className={view === "grid" ? "ad-card ad-pr-pager" : undefined}>
                <Pager page={at} per={PER} total={rows.length} noun="products" onPage={setPage} />
              </div>
            </section>
          )}
        </>
      )}
    </Page>
  )
}

const CSS = `
.ad-pr-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(208px, 1fr));
  gap: 12px;
}
.ad-pr-tile {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}
.ad-pr-tile .ad-shot {
  aspect-ratio: 4 / 3;
}
.ad-pr-tile .ad-shot img {
  inset: 8% 14%;
  width: 72%;
  height: 84%;
}
.ad-pr-tile[data-picked] {
  border-color: var(--ad-solid);
  box-shadow: 0 0 0 1px var(--ad-solid);
}
.ad-pr-check.ad-pr-check {
  position: absolute;
  top: 10px;
  left: 10px;
}
.ad-pr-pager .ad-foot {
  border-top: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .ad-pr-tile {
    transition:
      translate 0.22s var(--ad-ease),
      box-shadow 0.22s var(--ad-ease);
  }
  .ad-pr-tile:hover {
    translate: 0 -2px;
  }
  .ad-pr-tile:hover .ad-shot img {
    scale: 1.05;
  }
}
@container ad (width < 760px) {
  .ad-pr-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
`
