import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "button",
  title: "Button",
  description:
    "shadcn/ui's Button on Base UI in eight real examples: every variant in a toolbar, sizes and icon buttons, icons and shortcuts, a loading state that keeps its width, button groups, links styled as buttons, a delete with confirmation and copy with feedback.",
  keywords: ["shadcn button", "shadcn button variants", "shadcn button loading", "shadcn button group", "shadcn icon button"],
  shadcn: { heading: "Shadcn Button", slug: "button", add: "button" },
  variants: [
    { id: "variants", title: "Every variant in a toolbar", description: "A document's header with all six variants doing the job each is for: publish, preview, share, more, delete and a link.", height: 290 },
    { id: "sizes", title: "Sizes and icon buttons", description: "xs, sm, default and lg side by side, each with its square icon button, labelled for screen readers and with a tooltip.", height: 260 },
    { id: "icons", title: "Icons and shortcuts", description: "An icon before the label, a keyboard shortcut after it, and a menu button whose icon turns as it opens.", height: 260 },
    { id: "loading", title: "Loading that keeps its width", description: "Save shows a spinner while it works, then Saved or a retry; the button never changes width and screen readers hear each state.", height: 300 },
    { id: "group", title: "Button groups", description: "A split button, a zoom control with the level between its buttons, a pager and a text-alignment set, each one ButtonGroup.", height: 280 },
    { id: "links", title: "Links that look like buttons", description: "Plan cards whose calls to action are real links: the render prop draws an <a> with the button's look.", height: 420 },
    { id: "confirm", title: "Delete with confirmation", description: "A destructive button that asks first: type the project's name to unlock the final delete.", height: 360 },
    { id: "copy", title: "Copy with feedback", description: "Copy buttons for an API key and a command: the icon turns to a check and a live region says it was copied.", height: 340 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add button. It renders Base UI's Button, so it is a real <button> with the theme's colors, corners and focus ring. variant picks the look (default, secondary, outline, ghost, destructive, link) and size the height (xs, sm, default, lg) or a square (icon, icon-xs, icon-sm, icon-lg).",
      "Put an icon first or last inside it; data-icon=\"inline-start\" or \"inline-end\" on the icon trims the padding on that side. For a link, pass render={<a href=\"/pricing\" />} with nativeButton={false}, and the element is an <a> that looks like the button.",
    ],
    code: `import { Download } from "lucide-react"

import { Button } from "@/components/ui/button"

export function Actions() {
  return (
    <div className="flex gap-2">
      <Button>Publish</Button>
      <Button variant="outline">
        <Download data-icon="inline-start" />
        Export
      </Button>
      <Button variant="ghost" size="icon" aria-label="More actions">…</Button>
      <Button nativeButton={false} render={<a href="/pricing" />} variant="link">
        See pricing
      </Button>
    </div>
  )
}`,
  },
  a11y: [
    "It is a native <button>: Tab reaches it, Enter and Space press it, and disabled takes it out of the tab order.",
    "An icon-only button needs an aria-label (\"Delete\", \"Zoom in\"); a tooltip alone isn't read by every screen reader.",
    "While it loads, keep the label (\"Saving…\") next to the spinner and announce the result in an aria-live region, as the loading example does.",
    "ButtonGroup has role=\"group\"; give it an aria-label so a screen reader says what the set is for.",
  ],
  faq: [
    { q: "How do I add a loading state to a shadcn button?", a: "Disable the button while the work runs and put a Spinner before the label (\"Saving…\"). Give it a fixed min-width, or keep both labels in the same grid cell, so it doesn't change width; the loading example does both." },
    { q: "How do I make a shadcn button a link?", a: "Pass render={<a href=\"/pricing\" />} and nativeButton={false}. The element is then an <a> with the button's classes, so it opens in a new tab, shows its URL on hover and is crawlable. With Next.js, render a <Link> the same way." },
    { q: "What variants and sizes does the shadcn button have?", a: "Six variants: default, secondary, outline, ghost, destructive and link. Four heights: xs, sm, default and lg, and four square icon sizes: icon-xs, icon-sm, icon and icon-lg." },
    { q: "How do I group buttons together?", a: "Install button-group (npx shadcn@latest add button-group) and wrap the buttons in <ButtonGroup>. It joins their borders and corners; ButtonGroupText puts a label or value between them and ButtonGroupSeparator a line." },
    { q: "Will these buttons match my theme?", a: "Yes. The button reads shadcn/ui's variables (primary, border, ring, radius), so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark." },
    { q: "Does it work with Radix instead of Base UI?", a: "The examples use the props both versions share (variant, size, disabled). Two differ: Base UI's button draws a link with render and nativeButton={false}, Radix's with asChild." },
  ],
}

export default meta
