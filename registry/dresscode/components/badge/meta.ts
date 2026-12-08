import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "badge",
  title: "Badge",
  description:
    "shadcn/ui's Badge on Base UI in seven real examples: order statuses in a table, unread counts on an icon button and a nav, removable filter chips, tags that are links, labels on a plan picker, release notes tagged by kind and badges that work as toggle buttons.",
  keywords: ["shadcn badge", "shadcn badge variants", "shadcn badge colors", "shadcn badge link", "shadcn notification badge", "shadcn removable badge"],
  shadcn: { heading: "Shadcn Badge", slug: "badge", add: "badge" },
  variants: [
    {
      id: "status",
      title: "Order statuses in a table",
      description: "Paid, Pending, Shipped, Refunded and Failed as words with icons, so the status reads the same without color.",
      height: 380,
    },
    {
      id: "counts",
      title: "Unread counts",
      description: "A count on the corner of a bell button and beside each folder in a nav, capped at 99+, with words for screen readers.",
      height: 360,
    },
    {
      id: "filters",
      title: "Removable filter chips",
      description: "Applied filters above a product list, each with a remove button; focus moves to the next chip and the result count is announced.",
      height: 470,
    },
    { id: "links", title: "Tags that are links", description: "Blog post cards whose topic tags are real links, drawn with the render prop.", height: 380 },
    {
      id: "plans",
      title: "Labels on a plan picker",
      description: "Most popular and Current plan badges inside radio cards, and a 2 months free badge on the yearly switch.",
      height: 420,
    },
    { id: "releases", title: "Release notes tagged by kind", description: "Version badges, a Latest label and New, Fix, Beta and Breaking tags on each change.", height: 400 },
    {
      id: "topics",
      title: "Badges as toggle buttons",
      description: "An onboarding step to pick up to three topics; each badge is a button with aria-pressed.",
      height: 350,
      narrowHeight: 410,
    },
  ],
  usage: {
    notes: [
      'Install it with npx shadcn@latest add badge. Badge renders a <span> with the theme\'s colors and a pill shape that follows your --radius. variant picks the look: default, secondary, destructive, outline, ghost or link. Put an icon before or after the text with data-icon="inline-start" or "inline-end" and the padding on that side tightens.',
      'To make it a link or a button, pass render={<a href="/tags/react" />} or render={<button type="button" />}; it keeps the badge\'s look and gains the focus ring. For your own colors, add a key to badgeVariants in components/ui/badge.tsx, or pass a className such as bg-primary/10 text-primary.',
    ],
    code: `import { CircleCheck } from "lucide-react"

import { Badge } from "@/components/ui/badge"

export function OrderStatus() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="outline">
        <CircleCheck data-icon="inline-start" />
        Paid
      </Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="secondary">Draft</Badge>
      <Badge render={<a href="#tag-react" />} variant="outline">
        React
      </Badge>
    </div>
  )
}`,
  },
  a11y: [
    "Badge is a plain <span> with no role, so a screen reader reads its text as part of the sentence or row around it.",
    'Write the status as a word ("Failed", "Paid"); a color or a dot alone tells screen reader users and many color-blind users nothing.',
    'A bare number needs context: add a visually hidden word ("3 unread"), or put the count in the button\'s aria-label and give the badge aria-hidden, as the counts example does.',
    "With render={<a />} or render={<button />} the badge becomes a link or a button: Tab reaches it and it shows the theme's focus ring. A badge that toggles needs aria-pressed.",
    'A remove button inside a chip needs a label that names the chip ("Remove filter Size: M"), and focus should land somewhere useful after the chip is gone.',
  ],
  faq: [
    {
      q: "What variants does the shadcn badge have?",
      a: "Six: default (the primary color), secondary, destructive, outline, ghost and link. Pick one with the variant prop; there is no size prop, so change the height with a className such as h-6 or h-7.",
    },
    {
      q: "How do I change the color of a shadcn badge?",
      a: 'For a one-off, pass a className (bg-primary/10 text-primary). For a color you use often, such as a success or warning status, add a key to the badgeVariants list in components/ui/badge.tsx that reads your own CSS variables, then use it as variant="success".',
    },
    {
      q: "How do I make a shadcn badge a link?",
      a: 'Pass render={<a href="/tags/react" />}. The badge is then an <a> with the badge\'s classes, and the stock styles shade it on hover. With Next.js, render a <Link href="/tags/react" /> the same way.',
    },
    {
      q: "How do I put a notification count on an icon?",
      a: 'Make the button relative and place a small Badge on its corner with absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1. Show 99+ past 99, put the count in the button\'s aria-label ("Notifications, 3 unread") and give the badge aria-hidden.',
    },
    {
      q: "How do I make a removable badge or chip?",
      a: "Put a small ghost Button (size=\"icon-xs\") with an X icon inside the Badge and tighten the badge's right padding. Give the button an aria-label that names the chip, and move focus to the next chip after a removal so keyboard users don't lose their place.",
    },
    {
      q: "Can a badge be clickable?",
      a: 'Yes. render={<button type="button" />} turns it into a real button with the badge\'s look. For a badge that switches on and off, add aria-pressed, as the topics example does. A badge that only shows a status should stay a span.',
    },
    {
      q: "Will the badge match my theme?",
      a: "Yes. It reads your --primary, --secondary, --destructive, --border and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
