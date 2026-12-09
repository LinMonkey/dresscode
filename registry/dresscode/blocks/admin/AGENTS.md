# Hollis admin: notes for AI tools

This folder is the Hollis admin dashboard template from DressCode UI. Installed in a project it is
`components/admin/`, and its routes are `app/admin/` (`/admin/<screen>`; `/admin` opens the overview).
Read this before you add or change a screen.

## Where things are

| What | File |
| --- | --- |
| Sample data: store, products, customers, orders, conversations, team, plans | `components/admin/data.ts` |
| What a click changes (ship, refund, read, reply, put on sale), kept in memory | `components/admin/state.ts` |
| The list of screens, with each one's label and sidebar item | `components/admin/screens.ts` |
| The frame: sidebar, top bar, notifications, user menu | `components/admin/shell.tsx` |
| The Ctrl K command menu | `components/admin/command-palette.tsx` |
| Shared styles, as one CSS string the shell renders | `components/admin/styles.ts` |
| Photo keys and cut-outs | `components/admin/assets.ts` |
| The route that renders a screen | `app/admin/[screen]/page.tsx` |

`data.ts` has no imports and no React. Every screen reads from it, so to connect a backend, replace its
arrays (`PRODUCTS`, `ORDERS`, `CUSTOMERS`, `CONVERSATIONS`) and the functions in `state.ts` with your own
calls, one screen at a time.

Sample data for a new screen goes at the foot of `data.ts`: a type and an array, like `Order` and `ORDERS`.
Build it from the arrays already there when you can (a return from an order, a review from a product), so
the names, products and amounts agree with the other screens.

## Which screen to copy

| You want | Copy | It shows how to |
| --- | --- | --- |
| A list page | `orders.tsx` | Status tabs kept in the URL, search, filters, sortable columns, pages, row selection with a bulk bar, a row menu, CSV export, a quick view in a sheet, both empty states |
| A list with a grid view | `products.tsx` | Table and grid toggle, a switch per row with Undo |
| A page for one record | `order.tsx` | `?id=` in the URL, a two-column layout, a timeline, a confirm dialog with a form, notes |
| An editor with a save bar | `product.tsx` | A form compared with its saved copy, validation, a sticky Save and Discard bar |
| Two panes, list and detail | `inbox.tsx` | A list that becomes one pane on a phone, a thread, a composer |
| Charts | `analytics.tsx` | A line chart drawn in SVG with the period before, bars by channel and category |
| Tabs of forms | `settings.tsx` | Tabs kept in `?tab=`, forms, a team table, plans |
| A page outside the frame | `auth.tsx`, `states.tsx` | Sign in, sign up, reset password, 404 |

## Add a screen

1. Add a line to `SCREENS` in `screens.ts`: `returns: { label: "Returns", inShell: true, nav: "orders" }`.
   `nav` is the sidebar item that stays selected. For a new sidebar item, also add it to `NAV` in `shell.tsx`.
   The order of the lines in `SCREENS` does not matter.
2. Write `components/admin/returns.tsx` with `"use client"` and export `ReturnsScreen`. Start from the file
   in the table above that is closest.
3. Add `returns: () => <ReturnsScreen />` to `VIEWS` in `app/admin/[screen]/page.tsx`. TypeScript reports a
   missing line here, because `VIEWS` must cover every screen.
4. To make it reachable from the command menu, add it in `command-palette.tsx`.

## Parts to reuse

From `ui.tsx`:

- `Page`: the title, the sentence under it, the buttons on the right, then the content.
- `Card`: a small icon and a title, a hairline, the body. Every panel uses it.
- `StatusBadge`, `StockBadge`, `SegmentBadge`: a state as an icon and a word, never by color alone. Each
  takes its own type (`StatusBadge` an order's status). For a status of your own, write the same badge:
  `<Badge variant="secondary" data-tone="wait" className="ad-status"><Hourglass aria-hidden="true" /> Requested</Badge>`.
  `data-tone` is `wait`, `new` or `alert`; leave it out for a quiet state.
- `Shot`: a product photo on its sheet of paper. `PersonMark`: initials in a circle.
- `Steps`: a vertical timeline with done, now and to-do states.
- `EmptyScene`: an empty state with a cut-out photo on the theme's color, a title, a sentence, buttons.
  Its `cut` is a key of `CUTS` in `assets.ts` (`towel-sand`, `skillet-clay`, `bottle-stone` and the rest).
- `DetailSkeleton`: the placeholder a detail page shows while it reads `?id=`.
- `overlay`: the class for a dialog, sheet or popover's content. `flat`: a button without Pop's hard shadow.

From `parts.tsx`:

- `Segmented`: tabs with counts and a marker that glides to the pick.
- `SearchBox`, `Pick` (a select with a label), `SortHead` (a sortable column head), `Pager`.
- `Param` and `writeParam`: read and write one value of the query string without making the page wait.
- `Tween`: a number that counts to its new value. `downloadCsv`: saves rows as a file.
- `FormRow`: a label, a field, a hint or an error.

From `context.tsx`: `useAdmin()` gives `href(screen, query)` for links (it keeps the picked store), the
current `screen`, the `store`, and `openPalette()`. `useParam(name)` reads the query string; call it
inside `<Suspense>`.

Classes from `styles.ts`, enough for a list page without any CSS of its own:

- `ad-card`: a panel. `ad-bar`: the row of search and filters above a list.
- `ad-table`: the table (see the layout rule below). `ad-cell`: a photo or initials with two lines of text.
- `ad-link`: a text link that underlines itself. `ad-status`: the badge above.
- `ad-bulk`: the bar that takes the place of the column heads while rows are ticked.

## The list pattern, in short

```tsx
const NONE: Return[] = [] // outside the component: a new [] on every render restarts useMemo

export function ReturnsScreen() {
  const { store } = useAdmin()
  const live = store === STORES[0].id // the second store is the empty one
  const all = live ? RETURNS : NONE
  const [tab, setTab] = useState<Tab>("all")
  const pickTab = (t: Tab) => {
    setTab(t)
    writeParam("status", t === "all" ? null : t) // the tab goes in the URL
  }
  return (
    <Page title="Returns" sub="Every request to send something back">
      <Param name="status" onValue={(v) => setTab(isTab(v) ? v : "all")} />
      {/* nothing at all: <EmptyScene> with a way back. Otherwise <Segmented>, <SearchBox>, the table,
          and a second <EmptyScene> with "Clear the filters" when the search matches nothing. */}
    </Page>
  )
}
```

Count each tab from the list after the search and before the tab, so the tabs say how many they hold.

## Rules the template keeps

- Every control is a shadcn/ui component from `@/components/ui/*`. No raw `<button>`, `<input>`, `<select>`
  or `<textarea>`. This project uses Base UI: compose with the `render` prop (`<Button render={<Link href="..." />} nativeButton={false}>`), not `asChild`.
- Colors, fonts and corners are the theme's variables (`var(--primary)`, `var(--dc-band)`,
  `var(--dc-radius-card)`). Do not hard-code a color. Big numbers take the class `dc-h`; money and dates
  take `tabular-nums`; a code (an order number, a tracking number) takes `dc-num`, the theme's number face.
- A screen's own CSS is a `const CSS` string at the foot of its file, rendered with
  `<style href="dc-admin-<name>" precedence="default">`. Prefix the class names (`ad-rt-` for returns).
- Layout follows the width of the page, not the window: `@container ad (width < 760px)` is the phone
  layout. A table with `className="ad-table"` becomes two-line rows there; give the cells that stay a
  `data-at` of `lead`, `title`, `sub`, `end` or `aside`. `ad-wide` hides a thing on a narrow page,
  `ad-narrow` on a wide one.
- Motion sits inside `@media (prefers-reduced-motion: no-preference)` and uses opacity, transform and
  clip-path, so nothing around it shifts. The one exception is the tabs' marker, which also changes its width.
- A state is never told by color alone: a late order, a failed payment or low stock has an icon and a word.
- No `new Date()` while rendering: the sample's dates are fixed in `data.ts`, so the server and the
  browser draw the same page.
- The second store in the switcher is new and empty on purpose: it shows every screen's empty state.
  Give a new list both of them, one for a store with nothing yet and one for a search with no match.
