"use client"

// The Orbit app shell: one bar in the theme's color (the sections, search with Ctrl K / ⌘K for the command
// palette, notifications, New invoice and the user menu) that stays on top while you scroll. Under it each
// screen opens with its own field in the same color (headline.tsx), so bar and field read as one. On phones
// the sections move into a sheet.
import {
  Bell,
  BellRing,
  Check,
  CircleDollarSign,
  CreditCard,
  Eye,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  TriangleAlert,
  UserRound,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

import { CommandPalette } from "./command-palette"
import { OrbitProvider, useOrbit, type SharedDialog } from "./context"
import { ME, NOTIFICATIONS, WORKSPACES, type Notice } from "./data"
import { SharedDialogs } from "./dialogs"
import { setMode, useMode, type Mode } from "./mode"
import type { Screen } from "./screens"
import { ORBIT_APP_CSS } from "./styles"
import { Kbd, LogoMark, bare, flat } from "./ui"

type NavItem = { screen: Screen; label: string; also?: Screen[] }
const NAV: NavItem[] = [
  { screen: "overview", label: "Overview" },
  { screen: "invoices", label: "Invoices", also: ["invoice", "invoice-new"] },
  { screen: "recurring", label: "Recurring" },
  { screen: "clients", label: "Clients", also: ["client"] },
  { screen: "payments", label: "Payments" },
  { screen: "reports", label: "Reports" },
  { screen: "settings", label: "Settings" },
]

const noop = () => () => {}
const useIsMac = () => useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false)

/** The app's styles, once per page however many shells render. */
function OrbitStyles() {
  return (
    <style href="dc-orbit-app" precedence="default">
      {ORBIT_APP_CSS}
    </style>
  )
}

export function AppShell({ base, screen, defaultMode = "light", children }: { base: string; screen: Screen; defaultMode?: Mode; children: ReactNode }) {
  const [palette, setPalette] = useState(false)
  const [dialog, setDialog] = useState<SharedDialog | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPalette((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const mode = useMode(defaultMode)
  const value = useMemo(() => ({ base, screen, openPalette: () => setPalette(true), openDialog: (d: SharedDialog) => setDialog(d) }), [base, screen])

  return (
    <OrbitProvider value={value}>
      <OrbitStyles />
      <div className="oa">
        <TopBar />
        {children}
      </div>
      <CommandPalette open={palette} onOpenChange={setPalette} />
      <SharedDialogs open={dialog} onOpenChange={(o) => !o && setDialog(null)} />
      <Toaster theme={mode} position="bottom-right" />
    </OrbitProvider>
  )
}

/** For the screens outside the app frame (sign in, sign up, 404): links and toasts, no bar. */
export function StandaloneShell({ base, screen, defaultMode = "light", children }: { base: string; screen: Screen; defaultMode?: Mode; children: ReactNode }) {
  const mode = useMode(defaultMode)
  const value = useMemo(() => ({ base, screen, openPalette: () => {}, openDialog: () => {} }), [base, screen])
  return (
    <OrbitProvider value={value}>
      <OrbitStyles />
      <div className="oa">{children}</div>
      <Toaster theme={mode} position="bottom-right" />
    </OrbitProvider>
  )
}

function TopBar() {
  const { screen, href, openPalette } = useOrbit()
  const isMac = useIsMac()
  const bar = useRef<HTMLElement>(null)

  // Over its own field the bar has no edge. Once the field has scrolled away it gets one, so it stands off the page.
  useEffect(() => {
    const el = bar.current
    if (!el) return
    let frame = 0
    const read = () => {
      const field = document.querySelector(".oa-field")
      el.dataset.stuck = String(!field || field.getBoundingClientRect().bottom < el.offsetHeight + 1)
    }
    const later = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", later, { passive: true })
    window.addEventListener("resize", later)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", later)
      window.removeEventListener("resize", later)
    }
  }, [screen])

  return (
    <header ref={bar} className="oa-top oa-band dc-band">
      <PhoneMenu />
      <Link href={href("overview")} aria-label="Orbit overview" className="oa-brand">
        <LogoMark />
        <span className="dc-h">Orbit</span>
      </Link>
      <nav className="oa-nav" aria-label="Main">
        {NAV.map((n) => (
          <Link key={n.screen} href={href(n.screen)} aria-current={n.screen === screen || n.also?.includes(screen) ? "page" : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="oa-tools">
        <Button variant="ghost" onClick={openPalette} aria-label="Search" className={cn(flat, "h-9 gap-2 px-2.5 font-medium text-[color:var(--dc-band-muted)]")}>
          <Search />
          <span className="oa-search-label flex items-center gap-2">
            Search
            <Kbd className="border-transparent bg-[color:color-mix(in_oklab,var(--dc-band-fg)_14%,transparent)] px-1.5 text-[color:var(--dc-band-fg)]">{isMac ? "⌘K" : "Ctrl K"}</Kbd>
          </span>
        </Button>
        <Notifications />
        {screen === "invoice-new" ? null : (
          <Button className="h-9 px-3.5 font-semibold max-sm:w-9 max-sm:px-0" nativeButton={false} render={<Link href={href("invoice-new")} aria-label="New invoice" />}>
            <Plus /> <span className="max-sm:hidden">New invoice</span>
          </Button>
        )}
        <UserMenu />
      </div>
    </header>
  )
}

function PhoneMenu() {
  const { screen, href } = useOrbit()
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className={cn(flat, "oa-menu -ml-2")} aria-label="Menu">
            <Menu />
          </Button>
        }
      />
      <SheetContent side="left" className="dc-theme w-[min(320px,86vw)]">
        <SheetHeader>
          <SheetTitle className="dc-h text-[20px]">Orbit</SheetTitle>
          <SheetDescription>{WORKSPACES[0].name}</SheetDescription>
        </SheetHeader>
        <nav aria-label="Main" className="grid px-4">
          {NAV.map((n) => {
            const on = n.screen === screen || !!n.also?.includes(screen)
            return (
              <Link
                key={n.screen}
                href={href(n.screen)}
                aria-current={on ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={cn("border-b border-border px-1 py-3.5 text-[16px]", on ? "font-bold" : "font-medium")}
              >
                {n.label}
              </Link>
            )
          })}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

const NOTICE_ICON: Record<Notice["kind"], typeof Bell> = {
  paid: CircleDollarSign,
  viewed: Eye,
  reminder: BellRing,
  payout: CreditCard,
  overdue: TriangleAlert,
}

function Notifications() {
  const { href } = useOrbit()
  const router = useRouter()
  const [items, setItems] = useState(NOTIFICATIONS)
  const unread = items.filter((n) => n.unread).length
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" className={cn(flat, "relative size-9 text-[color:var(--dc-band-muted)]")} aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} />}>
        <Bell />
        {unread ? <span className="absolute top-2 right-2 size-2 rounded-full bg-[color:var(--dc-band-primary)] ring-2 ring-[color:var(--dc-band)]" /> : null}
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="dc-card w-[min(380px,calc(100vw-1.5rem))] gap-0 p-0 ring-0">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <p className="text-[14px] font-semibold">
            Notifications {unread ? <span className="ml-1 text-muted-foreground">{unread} new</span> : null}
          </p>
          <Button variant="ghost" size="sm" className={cn(flat, "h-7 text-[13px]")} disabled={!unread} onClick={() => setItems((all) => all.map((n) => ({ ...n, unread: false })))}>
            <Check /> Mark all read
          </Button>
        </div>
        <ul className="max-h-[360px] overflow-y-auto py-1">
          {items.map((n) => {
            const Icon = NOTICE_ICON[n.kind]
            return (
              <li key={n.id}>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setItems((all) => all.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
                    const inv = /INV-\d+/.exec(n.text + n.detail)?.[0]
                    router.push(inv ? href("invoice", { id: inv }) : href("payments"))
                  }}
                  className={cn(bare, "flex w-full items-stretch gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted")}
                >
                  <span className={cn("dc-icon size-8 shrink-0", n.kind === "overdue" && "bg-[color:color-mix(in_oklab,var(--dc-danger)_12%,transparent)] text-[color:var(--dc-danger)]")}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[13px] leading-snug", n.unread && "font-semibold")}>{n.text}</span>
                    <span className="block text-[12px] text-muted-foreground">{n.detail}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-[11px] text-muted-foreground">{n.time}</span>
                    {n.unread ? <span className="size-2 rounded-full bg-[color:var(--dc-accent)]" aria-label="Unread" /> : null}
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
        <div className="border-t border-border px-4 py-2.5">
          <Link href={href("settings", { tab: "reminders" })} className="text-[13px] font-medium text-muted-foreground hover:text-foreground">
            Notification and reminder settings
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function UserMenu() {
  const { href, openPalette } = useOrbit()
  const router = useRouter()
  const isMac = useIsMac()
  const mode = useMode()
  const [workspace, setWorkspace] = useState(WORKSPACES[0].id)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="ml-1 grid size-9 shrink-0 place-items-center rounded-full bg-[color:var(--dc-band-fg)] text-[12px] font-bold text-[color:var(--dc-band)] outline-none"
      >
        {ME.initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-1.5">
            <span className="block text-[14px] font-semibold text-foreground">{ME.name}</span>
            <span className="block text-[12px] font-normal">{ME.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Workspace</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={workspace} onValueChange={(v) => setWorkspace(String(v))}>
            {WORKSPACES.map((w) => (
              <DropdownMenuRadioItem key={w.id} value={w.id} className="py-1.5">
                <span className="grid size-6 place-items-center rounded-[calc(var(--radius)-3px)] bg-muted text-[10px] font-bold">{w.initials}</span>
                <span className="grid leading-tight">
                  <span className="font-medium">{w.name}</span>
                  <span className="text-[12px] text-muted-foreground">{w.plan}</span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuItem onClick={() => toast("New workspaces start on the Free plan.", { description: "Name it on the next screen." })}>
            <Plus /> Create a workspace
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push(href("settings", { tab: "profile" }))}>
          <UserRound /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(href("settings", { tab: "billing" }))}>
          <CreditCard /> Plan and billing
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push(href("settings"))}>
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={openPalette}>
          <Search /> Command menu
          <DropdownMenuShortcut>{isMac ? "⌘K" : "Ctrl K"}</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            {mode === "dark" ? <Moon /> : <Sun />} Appearance
          </DropdownMenuSubTrigger>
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
        <DropdownMenuItem onClick={() => toast("Help center opens in a new tab in your app.")}>
          <LifeBuoy /> Help and docs
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push(href("sign-in"))}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
