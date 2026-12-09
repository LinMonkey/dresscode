"use client"

// The admin's frame. A sidebar on the page color (the store switcher, the sections, the user menu) that
// folds to icons; a top bar with search (Ctrl K / ⌘K opens the command menu), the date range and
// notifications; and one rounded panel in the card color that every screen sits on. On phones the sidebar
// is a sheet and the bar keeps the page name, search and notifications.
//
// Render it once, in the layout over the screens (app/admin/layout.tsx), so the sidebar, the store and the
// notifications keep their state while you move between screens. It reads which screen is open from the
// URL. Sign in, sign up, reset password and the 404 are outside the frame: for those it renders the
// screen alone.
import {
  Bell,
  CalendarDays,
  ChartColumn,
  Check,
  ChevronsUpDown,
  CircleHelp,
  Inbox,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Moon,
  PackageOpen,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Sun,
  Tag,
  Undo2,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { useRouter, useSelectedLayoutSegment } from "next/navigation"
import { Suspense, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { toast } from "sonner"

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

import { CommandPalette } from "./command-palette"
import { AdminProvider, useAdmin } from "./context"
import { ME, NOTIFICATIONS, RANGE_LABEL, STORES, type Notice } from "./data"
import { setMode, useMode, type Mode } from "./mode"
import { SCREENS, isScreen, type Screen } from "./screens"
import { useConversations, useOrders } from "./state"
import { setStore, useStore } from "./store"
import { ADMIN_CSS } from "./styles"
import { PersonMark, bare, flat } from "./ui"

type NavItem = { screen: Screen; label: string; icon: LucideIcon; countLabel?: string }
const NAV: NavItem[] = [
  { screen: "overview", label: "Overview", icon: LayoutGrid },
  { screen: "orders", label: "Orders", icon: ShoppingBag, countLabel: "to ship" },
  { screen: "products", label: "Products", icon: Tag },
  { screen: "customers", label: "Customers", icon: Users },
  { screen: "inbox", label: "Inbox", icon: Inbox, countLabel: "unread" },
  { screen: "analytics", label: "Analytics", icon: ChartColumn },
]

/** The list a detail screen belongs to, for the breadcrumb. */
const PARENT: Partial<Record<Screen, Screen>> = { order: "orders", product: "products", customer: "customers" }

const noop = () => () => {}
const useIsMac = () =>
  useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  )

type ShellProps = {
  /** The path the screens hang from: "/admin". */
  base: string
  /** The theme's own mode, used until the page knows which one is on. */
  defaultMode?: Mode
  /** Midnight's glow behind the window on the overview. */
  glow?: boolean
  /** Pop's ink outlines. Menus, dialogs and sheets open outside the page, so the shell puts dc-brutal on <html> while it is open. */
  brutal?: boolean
  children: ReactNode
}

export function AdminShell(props: ShellProps) {
  // The screen comes from the URL. Every screen is prerendered, so this never waits; the boundary is
  // for a path that is not a screen at all.
  return (
    <Suspense fallback={null}>
      <Shell {...props} />
    </Suspense>
  )
}

function Shell({ base, defaultMode = "light", glow = false, brutal = false, children }: ShellProps) {
  const segment = useSelectedLayoutSegment()
  const screen: Screen = !segment ? "overview" : isScreen(segment) ? segment : "not-found"
  const framed = SCREENS[screen].inShell
  const store = useStore()
  const mode = useMode(defaultMode)
  const [palette, setPalette] = useState(false)

  useEffect(() => {
    if (!framed) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPalette((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [framed])

  useEffect(() => {
    const html = document.documentElement
    if (!brutal || html.classList.contains("dc-brutal")) return
    html.classList.add("dc-brutal")
    return () => html.classList.remove("dc-brutal")
  }, [brutal])

  const value = useMemo(() => ({ base, screen, store, openPalette: () => setPalette(true) }), [base, screen, store])

  return (
    <AdminProvider value={value}>
      <style href="dc-admin" precedence="default">
        {ADMIN_CSS}
      </style>
      {framed ? (
        <SidebarProvider className={cn("ad", glow && "ad-glow")}>
          <AdminSidebar />
          <SidebarInset className="ad-main">
            <TopBar />
            <div className="ad-panel">{children}</div>
          </SidebarInset>
          <CommandPalette open={palette} onOpenChange={setPalette} />
        </SidebarProvider>
      ) : (
        <div className="ad min-h-svh">{children}</div>
      )}
      <Toaster theme={mode} position="bottom-right" />
    </AdminProvider>
  )
}

/* The sidebar ------------------------------------------------------------------------------- */

function AdminSidebar() {
  const { screen, store, href } = useAdmin()
  const { isMobile, setOpenMobile } = useSidebar()
  const live = store === STORES[0].id
  // The counts follow what you do: mark an order as shipped or open a message and they drop.
  const toShip = useOrders().filter((o) => o.status === "To ship").length
  const unread = useConversations().filter((c) => c.unread).length
  const counts: Partial<Record<Screen, number>> = live ? { orders: toShip, inbox: unread } : {}
  const close = () => {
    if (isMobile) setOpenMobile(false)
  }
  return (
    <Sidebar variant="inset" collapsible="icon" className="dc-theme">
      <SidebarHeader>
        <StoreSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {NAV.map((n) => {
                const count = counts[n.screen]
                return (
                  <SidebarMenuItem key={n.screen}>
                    <SidebarMenuButton
                      isActive={SCREENS[screen].nav === n.screen}
                      tooltip={n.label}
                      className="ad-nav"
                      render={<Link href={href(n.screen)} aria-current={screen === n.screen ? "page" : undefined} onClick={close} />}
                    >
                      <n.icon aria-hidden="true" />
                      <span>{n.label}</span>
                    </SidebarMenuButton>
                    {count ? (
                      <SidebarMenuBadge className="top-2! text-[13px] font-normal text-muted-foreground">
                        <span key={count} className="ad-count">
                          {count}
                        </span>
                        <span className="sr-only"> {n.countLabel}</span>
                      </SidebarMenuBadge>
                    ) : null}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={screen === "settings"}
                  tooltip="Settings"
                  className="ad-nav"
                  render={<Link href={href("settings")} aria-current={screen === "settings" ? "page" : undefined} onClick={close} />}
                >
                  <Settings aria-hidden="true" />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Help" className="ad-nav" onClick={() => toast("Help opens your help center.", { description: "Point this at your own docs." })}>
                  <CircleHelp aria-hidden="true" />
                  <span>Help</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <UserMenu />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function StoreSwitcher() {
  const { store } = useAdmin()
  const { isMobile } = useSidebar()
  const current = STORES.find((s) => s.id === store) ?? STORES[0]
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="gap-2.5" aria-label={`Store: ${current.name}. Switch store`} />}>
            <span className="ad-logo" aria-hidden="true">
              {current.initial}
            </span>
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-[15px] font-semibold">{current.name}</span>
              <span className="truncate text-[12.5px] text-muted-foreground">{current.domain}</span>
            </span>
            <ChevronsUpDown className="ml-auto text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="start" sideOffset={6} className="w-64">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Stores</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={current.id}
                onValueChange={(v) => {
                  const next = STORES.find((s) => s.id === v)
                  if (!next || next.id === current.id) return
                  setStore(next.id)
                  toast(`Now showing ${next.name}`, { description: next.id === STORES[0].id ? undefined : "A new store, with nothing in it yet." })
                }}
              >
                {STORES.map((s) => (
                  <DropdownMenuRadioItem key={s.id} value={s.id} className="py-1.5">
                    <span className="grid size-6 shrink-0 place-items-center rounded-[calc(var(--radius)-3px)] bg-muted text-[11px] font-bold">{s.initial}</span>
                    <span className="grid leading-tight">
                      <span className="font-medium">{s.name}</span>
                      <span className="text-[12px] text-muted-foreground">{s.domain}</span>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => toast("A new store starts empty.", { description: "Name it and pick its address on the next screen." })}>
              <Plus /> Add a store
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

function UserMenu() {
  const { href, openPalette } = useAdmin()
  const { isMobile, setOpenMobile } = useSidebar()
  const router = useRouter()
  const isMac = useIsMac()
  const mode = useMode()
  const go = (to: string) => {
    if (isMobile) setOpenMobile(false)
    router.push(to)
  }
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="gap-2.5" aria-label={`Account: ${ME.name}`} />}>
            <PersonMark name={ME.name} />
            <span className="grid min-w-0 flex-1 leading-tight">
              <span className="truncate text-[14px] font-semibold">{ME.name}</span>
              <span className="truncate text-[12.5px] text-muted-foreground">{ME.email}</span>
            </span>
            <ChevronsUpDown className="ml-auto text-muted-foreground" aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" sideOffset={6} className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="px-2 py-1.5">
                <span className="block text-[14px] font-semibold text-foreground">{ME.name}</span>
                <span className="block text-[12px] font-normal">
                  {ME.role} · {ME.email}
                </span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => go(href("settings", { tab: "account" }))}>
              <UserRound /> Your account
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => go(href("settings"))}>
              <Settings /> Store settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                if (isMobile) setOpenMobile(false)
                openPalette()
              }}
            >
              <Search /> Command menu
              <DropdownMenuShortcut>{isMac ? "⌘K" : "Ctrl K"}</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>{mode === "dark" ? <Moon /> : <Sun />} Appearance</DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-36">
                <DropdownMenuRadioGroup value={mode} onValueChange={(v) => setMode(v as Mode)}>
                  <DropdownMenuRadioItem value="light">
                    <Sun /> Light
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="dark">
                    <Moon /> Dark
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => go(href("sign-in"))}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/* The top bar ------------------------------------------------------------------------------- */

function TopBar() {
  const { screen, href, openPalette } = useAdmin()
  const isMac = useIsMac()
  const parent = PARENT[screen]
  return (
    <header className="ad-top">
      <SidebarTrigger className={cn(flat, "size-9")} aria-label="Toggle the sidebar" />
      <Separator orientation="vertical" className="ad-only-desk mx-1 my-auto h-4 self-auto!" />
      <Breadcrumb className="ad-only-desk shrink-0">
        <BreadcrumbList className="flex-nowrap text-[14px]">
          {parent ? (
            <>
              <BreadcrumbItem>
                <BreadcrumbLink render={<Link href={href(parent)} />}>{SCREENS[parent].label}</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </>
          ) : null}
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium">{SCREENS[screen].label}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <span className="ad-top-name">{SCREENS[screen].label}</span>

      <Button variant="outline" onClick={openPalette} className={cn(flat, "ad-search ad-only-desk")}>
        <Search aria-hidden="true" />
        <span>Search orders, products, customers</span>
        <Kbd>{isMac ? "⌘K" : "Ctrl K"}</Kbd>
      </Button>
      <div className="ad-top-tools flex shrink-0 items-center gap-1.5">
        <Button variant="ghost" size="icon-lg" onClick={openPalette} aria-label="Search" className={cn(flat, "ad-only-phone")}>
          <Search />
        </Button>
        <DateRange />
        <Notifications />
      </div>
    </header>
  )
}

/** The days the figures cover. The sample has one window of thirty days, so the calendar only shows it. */
function DateRange() {
  return (
    // Modal: while it is open the page behind does not scroll, so the wheel never moves two things.
    <Popover modal>
      <PopoverTrigger render={<Button variant="outline" className={cn(flat, "ad-only-desk h-9 gap-2 bg-card px-3 font-medium")} aria-label={`Date range: ${RANGE_LABEL}`} />}>
        <CalendarDays aria-hidden="true" /> {RANGE_LABEL}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="dc-card w-auto gap-0 p-0 ring-0">
        <Calendar
          mode="range"
          numberOfMonths={2}
          defaultMonth={new Date(2026, 10, 1)}
          selected={{ from: new Date(2026, 10, 9), to: new Date(2026, 11, 8) }}
          className="bg-transparent p-3"
        />
        <p className="border-t border-border px-4 py-2.5 text-[13px] text-muted-foreground">The last 30 days, compared with the 30 days before.</p>
      </PopoverContent>
    </Popover>
  )
}

const NOTICE_ICON: Record<Notice["kind"], LucideIcon> = { order: ShoppingBag, refund: Undo2, stock: PackageOpen, message: MessageSquare }

function Notifications() {
  const { store, href } = useAdmin()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [read, setRead] = useState<string[]>([])
  const items = store === STORES[0].id ? NOTIFICATIONS.map((n) => ({ ...n, unread: n.unread && !read.includes(n.id) })) : []
  const unread = items.filter((n) => n.unread).length
  return (
    <Popover modal open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon-lg" className={cn(flat, "ad-bell relative")} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} />}
      >
        <Bell />
        {unread ? <span className="ad-bell-dot absolute top-2 right-2 size-2 rounded-full bg-[color:var(--dc-accent)] ring-2 ring-background" /> : null}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="dc-card w-[min(380px,calc(100vw-1.5rem))] gap-0 p-0 ring-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <p className="text-[14px] font-semibold">Notifications {unread ? <span className="ml-1 font-normal text-muted-foreground">{unread} new</span> : null}</p>
          <Button variant="ghost" size="sm" className={cn(flat, "h-7 text-[13px]")} disabled={!unread} onClick={() => setRead(items.map((n) => n.id))}>
            <Check /> Mark all read
          </Button>
        </div>
        {items.length ? (
          <ul className="max-h-[360px] overflow-y-auto overscroll-contain py-1">
            {items.map((n) => {
              const Icon = NOTICE_ICON[n.kind]
              return (
                <li key={n.id}>
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => {
                      setRead((all) => [...all, n.id])
                      setOpen(false)
                      router.push(href(n.to.screen, n.to.id ? { id: n.to.id } : undefined))
                    }}
                    className={cn(bare, "flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted")}
                  >
                    <span
                      className={cn(
                        "dc-icon size-8 shrink-0",
                        n.kind === "refund" && "bg-[color:color-mix(in_oklab,var(--dc-danger)_12%,transparent)] text-[color:var(--dc-danger)]",
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block text-[13.5px] leading-snug", n.unread && "font-semibold")}>{n.text}</span>
                      <span className="block text-[12.5px] text-muted-foreground">{n.detail}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5">
                      <span className="text-[12px] text-muted-foreground">{n.time}</span>
                      {n.unread ? (
                        <span className="size-2 rounded-full bg-[color:var(--dc-accent)]">
                          <span className="sr-only">Unread</span>
                        </span>
                      ) : null}
                    </span>
                  </Button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="px-4 py-8 text-center text-[13.5px] text-muted-foreground">Nothing yet. New orders and messages show up here.</p>
        )}
        <div className="border-t border-border px-4 py-2.5">
          <Link href={href("settings", { tab: "notifications" })} onClick={() => setOpen(false)} className="text-[13px] font-medium text-muted-foreground hover:text-foreground">
            Notification settings
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}
