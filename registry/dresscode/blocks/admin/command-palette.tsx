"use client"

// Ctrl K / ⌘K: jump to any page, order, product or customer. With an empty query it shows a few of each;
// typing searches all of them (an order by its number, its customer or what is in it).
import { ChartColumn, Inbox, LayoutGrid, Settings, ShoppingBag, Tag, Users, type LucideIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"

import { useAdmin } from "./context"
import { CUSTOMERS, NAMED_CUSTOMERS, ORDERS, PRODUCTS, STORES, TOP_PRODUCTS, categoryName, customerById, lineName, money, recentOrders } from "./data"
import type { Screen } from "./screens"
import { PersonMark, Shot, StatusBadge } from "./ui"

const PAGES: { screen: Screen; label: string; icon: LucideIcon }[] = [
  { screen: "overview", label: "Overview", icon: LayoutGrid },
  { screen: "orders", label: "Orders", icon: ShoppingBag },
  { screen: "products", label: "Products", icon: Tag },
  { screen: "customers", label: "Customers", icon: Users },
  { screen: "inbox", label: "Inbox", icon: Inbox },
  { screen: "analytics", label: "Analytics", icon: ChartColumn },
  { screen: "settings", label: "Settings", icon: Settings },
]

/** How many of each kind a search shows. */
const MOST = 6

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { store, href } = useAdmin()
  const router = useRouter()
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const live = store === STORES[0].id

  // The lists are filtered here, not by the menu: an order matches on its number, who bought it and what is in it.
  const found = useMemo(() => {
    const has = (text: string) => text.toLowerCase().includes(q)
    const pages = PAGES.filter((p) => !q || has(p.label))
    if (!live) return { pages, orders: [], products: [], customers: [] }
    if (!q) {
      return {
        pages,
        orders: recentOrders(4),
        products: TOP_PRODUCTS.slice(0, 4).map((s) => s.product),
        customers: NAMED_CUSTOMERS.slice(0, 4).flatMap((id) => customerById(id) ?? []),
      }
    }
    return {
      pages,
      orders: ORDERS.filter((o) => has(`#${o.id} ${customerById(o.customer)?.name ?? ""} ${o.status} ${o.lines.map(lineName).join(" ")}`))
        .slice(-MOST)
        .reverse(),
      products: PRODUCTS.filter((p) => has(`${p.name} ${categoryName(p.category)} ${p.tags.join(" ")}`)).slice(0, MOST),
      customers: CUSTOMERS.filter((c) => has(`${c.name} ${c.email} ${c.city}`)).slice(0, MOST),
    }
  }, [q, live])

  const close = (o: boolean) => {
    onOpenChange(o)
    if (!o) setQuery("")
  }
  const go = (to: string) => {
    close(false)
    router.push(to)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={close}
      title="Search the store"
      description="Jump to a page, an order, a product or a customer."
      className="dc-card ad-vars top-[16%] ring-0 sm:max-w-[600px]"
    >
      <Command loop shouldFilter={false} className="rounded-none! bg-transparent p-1.5">
        <CommandInput value={query} onValueChange={setQuery} placeholder="Search orders, products, customers" className="h-9 text-[14px]" />
        <CommandList className="mt-1 max-h-[min(460px,62vh)]">
          <CommandEmpty>Nothing matches “{query}”.</CommandEmpty>
          {found.pages.length ? (
            <CommandGroup heading="Go to">
              {found.pages.map(({ screen, label, icon: Icon }) => (
                <CommandItem key={screen} value={`page ${screen}`} onSelect={() => go(href(screen))}>
                  <Icon /> {label}
                </CommandItem>
              ))}
            </CommandGroup>
          ) : null}
          {found.orders.length ? (
            <>
              <CommandSeparator />
              <CommandGroup heading="Orders">
                {found.orders.map((o) => (
                  <CommandItem key={o.id} value={`order ${o.id}`} onSelect={() => go(href("order", { id: String(o.id) }))}>
                    <span className="dc-num w-[52px] font-semibold">#{o.id}</span>
                    <span className="min-w-0 truncate">{customerById(o.customer)?.name}</span>
                    <span className="ml-auto flex shrink-0 items-center gap-3">
                      <StatusBadge status={o.status} />
                      <span className="w-[72px] text-right tabular-nums">{money(o.total, true)}</span>
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}
          {found.products.length ? (
            <>
              <CommandSeparator />
              <CommandGroup heading="Products">
                {found.products.map((p) => (
                  <CommandItem key={p.id} value={`product ${p.id}`} onSelect={() => go(href("product", { id: p.id }))}>
                    <Shot photo={p.photo} className="size-7 rounded-[calc(var(--radius)-3px)]" />
                    <span className="min-w-0 truncate font-medium">{p.name}</span>
                    <span className="ml-auto shrink-0 text-muted-foreground">{categoryName(p.category)}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}
          {found.customers.length ? (
            <>
              <CommandSeparator />
              <CommandGroup heading="Customers">
                {found.customers.map((c) => (
                  <CommandItem key={c.id} value={`customer ${c.id}`} onSelect={() => go(href("customer", { id: c.id }))}>
                    <PersonMark name={c.name} className="size-7" />
                    <span className="min-w-0 truncate font-medium">{c.name}</span>
                    <span className="ml-auto min-w-0 truncate text-muted-foreground">{c.email}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </>
          ) : null}
        </CommandList>
        <div className="mt-1 flex items-center gap-4 border-t border-border px-3 pt-2 pb-1 text-[12px] text-muted-foreground">
          <span>↑↓ to move</span>
          <span>Enter to open</span>
          <span className="ml-auto">Esc to close</span>
        </div>
      </Command>
    </CommandDialog>
  )
}
