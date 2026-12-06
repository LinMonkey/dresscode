"use client"

// Small interactive pieces the pages share: the light/dark switch, the footer's year, the heart that
// saves a product and the quantity stepper.
import { Heart, Minus, Moon, Plus, Sun } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { toggleSaved, useSaved } from "./store"
import { BARE } from "./styles"

// Light or dark lives on <html class="dark">, like shadcn/ui and next-themes. The switch flips it and
// remembers the choice under the key next-themes uses ("theme").
const subscribeTheme = (on: () => void) => {
  const o = new MutationObserver(on)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => o.disconnect()
}
export function useDarkMode() {
  return useSyncExternalStore(subscribeTheme, () => document.documentElement.classList.contains("dark"), () => false)
}
export function setDarkMode(dark: boolean) {
  const h = document.documentElement
  h.classList.toggle("dark", dark)
  h.style.colorScheme = dark ? "dark" : "light"
  try {
    localStorage.setItem("theme", dark ? "dark" : "light")
  } catch {}
}

export function ModeToggle({ className }: { className?: string }) {
  const dark = useDarkMode()
  return (
    <Button
      type="button"
      variant="link"
      onClick={() => setDarkMode(!dark)}
      aria-label="Dark mode"
      aria-pressed={dark}
      className={cn(BARE, "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius)] px-2 text-current transition-colors hover:bg-foreground/5", className)}
    >
      <Moon className="size-4 dark:hidden" aria-hidden="true" />
      <Sun className="hidden size-4 dark:block" aria-hidden="true" />
      <span className="dark:hidden">Dark</span>
      <span className="hidden dark:inline">Light</span>
    </Button>
  )
}

const never = () => () => {}

/**
 * The year it is now ("2026"), read in the browser. Empty on the server: a page built ahead of time never
 * shows the year it was built in, and a project with Cache Components on (the default in a new Next.js
 * project) still builds, since nothing reads the clock while the page is prerendered.
 */
export function ThisYear() {
  const year = useSyncExternalStore(
    never,
    () => String(new Date().getFullYear()),
    () => "",
  )
  return <>{year}</>
}

export function SaveButton({ slug, label, className, variant = "float" }: { slug: string; label: string; className?: string; variant?: "float" | "square" | "inline" }) {
  const saved = useSaved()
  const on = saved.includes(slug)
  return (
    <Button
      type="button"
      variant="link"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleSaved(slug)
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${label} from saved` : `Save ${label}`}
      className={cn(
        BARE,
        "grid shrink-0 cursor-pointer place-items-center transition-transform active:scale-95",
        variant === "float"
          ? "size-8 rounded-full bg-white text-[#1a1a1a] shadow-[0_1px_3px_rgb(0_0_0/0.12)] hover:scale-105"
          : variant === "inline"
            ? "size-8 rounded-full text-current hover:bg-foreground/[0.08]"
            : "size-12 rounded-[var(--radius)] border border-[color:var(--input)] bg-card hover:bg-muted",
        className,
      )}
    >
      <Heart className={cn("size-[17px] transition-colors", on && "fill-[color:var(--dc-danger)] text-[color:var(--dc-danger)]")} aria-hidden="true" />
    </Button>
  )
}

export function Stepper({ value, onChange, label, size = "md", max = 99, className }: { value: number; onChange: (n: number) => void; label: string; size?: "sm" | "md" | "lg"; max?: number; className?: string }) {
  const h = size === "sm" ? "h-8" : size === "lg" ? "h-12" : "h-10"
  const w = size === "sm" ? "w-8" : size === "lg" ? "w-11" : "w-9"
  return (
    <div className={cn("inline-flex items-center rounded-[var(--radius)] border border-[color:var(--input)] bg-card", h, className)} role="group" aria-label={`Quantity of ${label}`}>
      <Button type="button" variant="link" onClick={() => onChange(value - 1)} aria-label="One fewer" className={cn(BARE, "grid h-full cursor-pointer place-items-center rounded-l-[var(--radius)] hover:bg-muted", w)}>
        <Minus className="size-3.5" aria-hidden="true" />
      </Button>
      <span className="dc-num min-w-7 text-center text-[15px] tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button type="button" variant="link" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="One more" className={cn(BARE, "grid h-full cursor-pointer place-items-center rounded-r-[var(--radius)] hover:bg-muted disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-40", w)}>
        <Plus className="size-3.5" aria-hidden="true" />
      </Button>
    </div>
  )
}
