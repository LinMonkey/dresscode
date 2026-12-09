"use client"

// The 404 page. It stands outside the admin's frame: the store's mark, one of the shop's own things on a
// disc (the weekender, packed), a line with some wit, a plain one, and two ways back in.
// The other "nothing here" states live where they happen: a new store's overview and orders list, and a
// search that finds nothing (EmptyScene in ui.tsx draws all of them).
import Link from "next/link"

import { Button } from "@/components/ui/button"

import { useAdmin } from "./context"
import { STORE } from "./data"
import { EmptyScene } from "./ui"

export function NotFoundScreen() {
  const { href } = useAdmin()
  return (
    <main className="ad-nf">
      <style href="dc-admin-states" precedence="default">
        {CSS}
      </style>
      <Link href={href("overview")} className="ad-nf-brand" aria-label={`${STORE.name} admin`}>
        <span className="ad-logo" aria-hidden="true">
          {STORE.initial}
        </span>
        {STORE.name}
      </Link>
      <div className="ad-nf-card">
        <EmptyScene
          cut="weekender-olive"
          heading="h1"
          title="This page packed its bag"
          body="There is nothing at this address. The link may be old, or the page has moved on. Your store is right where you left it."
          actions={
            <>
              <Button size="lg" nativeButton={false} render={<Link href={href("overview")} />}>
                Back to overview
              </Button>
              <Button size="lg" variant="outline" nativeButton={false} render={<Link href={href("orders")} />}>
                Go to orders
              </Button>
            </>
          }
        />
      </div>
      <p className="ad-nf-code">Error 404 · Page not found</p>
    </main>
  )
}

/* The page stands outside the frame, so it follows the window, not the panel. */
const CSS = `
.ad-nf {
  display: grid;
  grid-template-rows: auto 1fr auto;
  justify-items: center;
  gap: 16px;
  min-height: 100svh;
  padding: 20px 20px 92px;
  background: var(--background);
  color: var(--foreground);
}
.ad-nf-brand {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 10px;
  border-radius: calc(var(--radius) - 2px);
  font-size: 16px;
  font-weight: 600;
}
.ad-nf-card {
  align-self: center;
  width: 100%;
  max-width: 620px;
  border: var(--dc-bw) solid var(--dc-card-border);
  border-radius: calc(var(--dc-radius-card) + 4px);
  background: var(--card);
}
.dc-brutal .ad-nf-card {
  box-shadow: 5px 5px 0 var(--dc-ink);
}
.ad-nf-card .ad-empty {
  padding: 44px 28px 48px;
}
.ad-nf-card .ad-empty-title {
  font-size: clamp(28px, 4.4vw, 40px);
}
.ad-nf-card .ad-empty-body {
  font-size: 15.5px;
}
.ad-nf-code {
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
@media (min-width: 900px) {
  .ad-nf {
    padding: 24px 40px 92px;
  }
}
@media (max-width: 480px) {
  .ad-nf-card .ad-empty {
    padding: 32px 18px 36px;
  }
  .ad-nf-card .ad-empty-actions {
    width: 100%;
  }
  .ad-nf-card .ad-empty-actions > * {
    flex: 1 1 100%;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-nf-brand {
    animation: ad-rise 0.5s var(--ad-ease) backwards;
  }
  .ad-nf-card {
    animation: ad-rise 0.55s var(--ad-ease) 60ms backwards;
  }
  .ad-nf-card .ad-empty-title,
  .ad-nf-card .ad-empty-body,
  .ad-nf-card .ad-empty-actions,
  .ad-nf-code {
    animation: ad-rise 0.5s var(--ad-ease) backwards;
  }
  .ad-nf-card .ad-empty-title {
    animation-delay: 0.42s;
  }
  .ad-nf-card .ad-empty-body {
    animation-delay: 0.5s;
  }
  .ad-nf-card .ad-empty-actions {
    animation-delay: 0.58s;
  }
  .ad-nf-code {
    animation-delay: 0.7s;
  }
}
`
