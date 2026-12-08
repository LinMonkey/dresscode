import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "navbar",
  title: "Navbar",
  description:
    "A navbar for sites and apps in six real examples, built from stock shadcn/ui parts: simple, mega menu, centered logo, search with a command dialog, an app header with notifications and a user menu, and an announcement bar over a sticky navbar. Every one has a phone menu in a sheet and a visible keyboard focus.",
  keywords: ["shadcn navbar", "shadcn navigation bar", "react navbar component", "tailwind navbar", "shadcn mega menu", "shadcn header", "shadcn navigation menu"],
  seo: { heading: "Shadcn Navbar" },
  variants: [
    { id: "simple", title: "Simple", description: "Logo, four links, sign in and the main call to action, with the links in a sheet on phones.", height: 380, layout: "top" },
    {
      id: "mega-menu",
      title: "Mega menu",
      description: "A Product menu that opens a wide panel of features in columns beside a highlighted card, plus a shorter Resources menu.",
      height: 500,
      layout: "top",
    },
    { id: "centered", title: "Centered logo", description: "Links split left and right around a centered logo; the phone menu opens from the left.", height: 400, layout: "top" },
    {
      id: "search",
      title: "With search",
      description: "A search button with a Ctrl K hint that opens a command dialog with grouped results and recent searches.",
      height: 540,
      layout: "top",
    },
    {
      id: "app-header",
      title: "App header",
      description: "A product top bar: breadcrumb, search with suggestions, a notifications popover with unread counts, a user menu and section tabs.",
      height: 540,
      layout: "top",
    },
    {
      id: "announcement",
      title: "Announcement bar",
      description: "A dismissible announcement above a sticky navbar that turns solid with a border once the page scrolls.",
      height: 480,
      layout: "top",
    },
  ],
  usage: {
    notes: [
      "shadcn/ui has no navbar component, so each example is a <header> with a <nav> of plain links, built from stock parts. The simple and announcement navbars need only npx shadcn@latest add button sheet; the centered one adds separator, the mega menu adds popover, accordion and badge, the search adds command and kbd, and the app header adds dropdown-menu, popover, command, tabs, breadcrumb, avatar, badge and kbd. Each example's own install command adds every part it uses.",
      "The links show from the md or lg breakpoint up and move into a Sheet below it: a SheetTrigger with a menu icon opens it, and each link closes it with setOpen(false). The mega menu gives each top item a Popover whose PopoverTrigger has openOnHover, with one shared state so only one panel is open. The search opens a CommandDialog from a button or Ctrl K, and the announcement example's header is sticky and turns solid once an IntersectionObserver sees it stick.",
    ],
    code: `import * as React from "react"
import { Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const links = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
]

export function Navbar() {
  const [open, setOpen] = React.useState(false)
  const items = links.map((l) => (
    <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted">
      {l.label}
    </a>
  ))
  return (
    <header className="flex h-16 items-center gap-6 border-b px-4">
      <a href="/" className="font-semibold">Acme</a>
      <nav aria-label="Main" className="hidden md:flex">{items}</nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon" className="ml-auto md:hidden" aria-label="Open menu" />}>
          <Menu />
        </SheetTrigger>
        <SheetContent side="right">
          <SheetTitle className="p-4">Acme</SheetTitle>
          <nav aria-label="Main" className="grid gap-1 px-2">{items}</nav>
        </SheetContent>
      </Sheet>
    </header>
  )
}`,
  },
  a11y: [
    'Links sit in a labelled <nav> list with the current page marked aria-current="page", and every example starts with a Skip to content link that shows on focus.',
    'The phone menu is a Sheet, a modal dialog: focus stays inside, Escape or its Close button shuts it, and SheetTitle names it; the icon button that opens it needs an aria-label ("Open menu").',
    "The mega menu's triggers open on hover, click, Enter or Space, each panel is named after its menu, and Escape closes the panel with focus back on its trigger.",
    "In the command dialog the arrow keys move through results, Enter opens one and Escape closes it; the dialog has a title for screen readers, and the search button lists its shortcuts in aria-keyshortcuts.",
    'Icon buttons carry their state in their name ("Notifications, 3 unread"), and dismissing the announcement moves focus to the logo, so keyboard users are not left on a removed button.',
  ],
  faq: [
    {
      q: "Does shadcn have a navbar component?",
      a: "No. shadcn/ui has no navbar item, so you build one from a <header>, a <nav> of links and stock parts. Every example here uses Button and Sheet; the mega menu adds Popover and Accordion, the search adds Command, and the app header adds DropdownMenu, Popover, Tabs and Breadcrumb.",
    },
    {
      q: "How do I make a responsive navbar with shadcn?",
      a: "Show the links from a breakpoint up (hidden md:block on the <nav>) and put the same links in a Sheet behind a menu button with md:hidden and an aria-label. Close the sheet in each link's onClick; the simple example does all of this, and the centered one opens its sheet from the left.",
    },
    {
      q: "How do I make a mega menu with shadcn?",
      a: "Give each top-level item a Popover: PopoverTrigger with openOnHover opens it on hover as well as on click, Enter or Space, and a wide PopoverContent holds the columns. The mega menu example keeps the open menu in one state so only one panel shows, and folds both menus into an Accordion in the phone sheet.",
    },
    {
      q: "How do I add a Ctrl K search to a shadcn navbar?",
      a: "Install command and kbd, then open a CommandDialog from a search button. The search example toggles it with Ctrl K or Cmd K, opens it with / unless you are typing, shows the shortcut in Kbd keys, and lists recent searches while the field is empty.",
    },
    {
      q: "How do I make a sticky navbar that changes on scroll?",
      a: "Make the header sticky top-0 and watch a 1px element just above it with an IntersectionObserver; once it leaves the view, set data-stuck on the header and style the background, border and shadow from it. The announcement example does this with no scroll listener.",
    },
    {
      q: "How do I add a user menu and notifications to the header?",
      a: "Use a DropdownMenu for the account menu and a Popover for notifications, each opened by an icon button with an aria-label. The app header example adds All and Unread tabs, Mark all as read and the unread count in the button's name.",
    },
    {
      q: "Will the navbar match my theme?",
      a: "Yes. The examples use shadcn/ui's variables (background, foreground, muted, primary, border, ring and the radius) through the stock parts and their own classes, so they wear the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
