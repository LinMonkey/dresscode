import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "breadcrumb",
  title: "Breadcrumb",
  description:
    "shadcn/ui's Breadcrumb in seven real examples: a page header, a deep folder path collapsed into a dropdown, a trail that becomes a Back link on narrow screens, workspace and project switchers, a code file path with slashes, long names that truncate and BreadcrumbList structured data built from the same array.",
  keywords: [
    "shadcn breadcrumb",
    "shadcn breadcrumb example",
    "shadcn breadcrumb dropdown",
    "shadcn breadcrumb responsive",
    "shadcn breadcrumb next.js",
    "shadcn breadcrumb ellipsis",
  ],
  shadcn: { heading: "Shadcn Breadcrumb", slug: "breadcrumb", add: "breadcrumb" },
  variants: [
    {
      id: "page-header",
      title: "Page header",
      description: "A trail above the page's heading, with an icon-only Home link and the current page at the end.",
      height: 220,
      narrowHeight: 230,
    },
    {
      id: "collapsed",
      title: "Collapsed with a dropdown",
      description: "A deep folder path that keeps the first and last two folders and puts the rest in a menu behind the ellipsis.",
      height: 300,
    },
    {
      id: "responsive",
      title: "Back link on narrow screens",
      description: "A container query swaps the full trail for a single Back to Billing link when the panel is narrow.",
      height: 300,
    },
    {
      id: "switcher",
      title: "Workspace and project switchers",
      description: "Crumbs with a button beside them that opens a radio menu of the other workspaces or projects.",
      height: 300,
    },
    {
      id: "file-path",
      title: "File path with slashes",
      description: "A repository path in the mono font with slash separators, folder links and a Copy path button.",
      height: 220,
    },
    {
      id: "truncate",
      title: "Long names that truncate",
      description: "A trail that stays on one line: each link truncates at a max width and shows the full name on hover.",
      height: 240,
    },
    {
      id: "structured-data",
      title: "BreadcrumbList structured data",
      description: "One array renders the trail and the JSON-LD that search engines read, shown below the breadcrumb.",
      height: 380,
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add breadcrumb. Breadcrumb is a nav, BreadcrumbList an ordered list, and each BreadcrumbItem holds a BreadcrumbLink or, for the last one, a BreadcrumbPage. BreadcrumbSeparator goes between items as their sibling, not inside them; it shows a chevron by default and takes any children, such as a slash.",
      'BreadcrumbLink renders an <a>; pass render={<Link href="/settings" />} to use the Next.js Link instead. For deep paths, keep the first item and the last two and put the rest in a DropdownMenu whose trigger wraps BreadcrumbEllipsis and has its own aria-label.',
    ],
    code: `import Link from "next/link"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

export function MembersBreadcrumb() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/" />}>Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink render={<Link href="/settings" />}>Settings</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Members</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}`,
  },
  a11y: [
    'Breadcrumb renders <nav aria-label="breadcrumb">, so it is a navigation landmark, and the trail inside is an ordered list. Pass your own aria-label to rename it, for example in another language.',
    'BreadcrumbPage marks the current page with aria-current="page". It is a span with role="link" and aria-disabled, so it is read as a link that can\'t be followed and it isn\'t in the Tab order.',
    'Separators are list items with role="presentation" and aria-hidden, so screen readers skip them, whether they show a chevron or a slash.',
    'BreadcrumbEllipsis is aria-hidden as well. When it opens a menu, as in the collapsed example, the button around it needs an aria-label such as "Show 3 more folders".',
    "An icon-only Home link needs hidden text, as in the page header example. Truncating with CSS only changes what is seen, so screen readers still read the full names.",
  ],
  faq: [
    {
      q: "How do I use the shadcn breadcrumb with Next.js Link?",
      a: 'Pass render={<Link href="/settings" />} to BreadcrumbLink. The Base UI version uses a render prop instead of asChild, and the rendered element is your Link with the breadcrumb link\'s classes and children.',
    },
    {
      q: "How do I build a breadcrumb from the URL?",
      a: 'Split usePathname() on "/", make one item per segment with the path up to that segment as its href, and render the last one as BreadcrumbPage. Map each segment to a readable name, since a slug like roasted-tomato isn\'t a title, and keep the result in one array as the structured data example does.',
    },
    {
      q: "How do I collapse a long breadcrumb?",
      a: 'Show the first item and the last two, and put the ones between in a DropdownMenu. The trigger is a small ghost Button with BreadcrumbEllipsis inside and an aria-label that says what it hides, and the menu items render as links with render={<a href="..." />}.',
    },
    {
      q: "How do I change the breadcrumb separator?",
      a: "Give BreadcrumbSeparator children: <BreadcrumbSeparator>/</BreadcrumbSeparator> for a slash, or any icon. It stays aria-hidden either way, as in the file path example.",
    },
    {
      q: "How should a breadcrumb work on mobile?",
      a: "Either swap the trail for a single Back link to the parent page under a width, as the responsive example does with a container query, or keep one line and truncate the names, as the truncate example does. Letting a long trail wrap onto three lines pushes the page's heading down.",
    },
    {
      q: "Do breadcrumbs help SEO?",
      a: "They add links up the site's hierarchy, and BreadcrumbList structured data can let search engines show the trail in results instead of the raw URL. Build the JSON-LD from the same array as the visible trail so the two match, as in the structured data example.",
    },
    {
      q: "Will the breadcrumb match my theme?",
      a: "Yes. It uses your --muted-foreground for the trail, --foreground for hover and the current page, and your theme's font, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
