"use client"

// Where the admin lives and what the shell can do for a screen: build links, read the query string, open
// the command menu, and know which store is picked in the switcher.
import { useSearchParams } from "next/navigation"
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react"

import { STORES } from "./data"
import type { Screen } from "./screens"

type AdminCtx = {
  /** The path the screens hang from: "/admin". */
  base: string
  screen: Screen
  /** The store picked in the switcher (STORES in data.ts). A store other than the first is new and empty. */
  store: string
  openPalette: () => void
}

const Ctx = createContext<AdminCtx>({ base: "", screen: "overview", store: "hollis", openPalette: () => {} })

export function AdminProvider({ value, children }: { value: AdminCtx; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAdmin() {
  const ctx = useContext(Ctx)
  // A link keeps the store that is picked, so the new, empty store stays open from screen to screen.
  const href = useCallback(
    (screen: Screen, query?: Record<string, string>) => {
      const q = new URLSearchParams(query)
      if (ctx.store !== STORES[0].id) q.set("store", ctx.store)
      return `${ctx.base}/${screen}${q.size ? `?${q}` : ""}`
    },
    [ctx.base, ctx.store],
  )
  return useMemo(() => ({ ...ctx, href }), [ctx, href])
}

/** A query-string value. Call it inside a <Suspense> so the screen still prerenders. */
export function useParam(name: string): string | null {
  return useSearchParams().get(name)
}
