import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "sidebar",
  title: "Sidebar",
  description:
    "shadcn/ui's Sidebar in six full app layouts: a rail that folds to icons, floating and inset panels, a nested docs tree, a workspace switcher, and a second sidebar on the right for details. Each one becomes a sheet on phones.",
  keywords: ["shadcn sidebar", "shadcn sidebar examples", "shadcn sidebar layout", "react sidebar component", "tailwind sidebar"],
  seo: { heading: "Shadcn Sidebar" },
  variants: [
    {
      id: "icon-collapse",
      title: "Folds to icons",
      description: "Grouped links with counts and a user menu. Folded, it is a rail of icons with tooltips.",
      height: 688,
      layout: "top",
    },
    {
      id: "floating",
      title: "Floating",
      description: "Floats off the edge, with a search that filters the links, project menus and a plan card.",
      height: 688,
      layout: "top",
    },
    {
      id: "inset",
      title: "Inset",
      description: "The page sits in a rounded panel on the sidebar's color, here a dashboard with a chart.",
      height: 688,
      layout: "top",
    },
    {
      id: "nested",
      title: "Nested docs tree",
      description: "Sections, pages and sub-pages that fold, four levels deep, with badges and a version menu.",
      height: 688,
      layout: "top",
    },
    {
      id: "team-switcher",
      title: "Workspace switcher",
      description: "Switch workspaces from the header, create from a quick menu, and open the user menu at the foot.",
      height: 688,
      layout: "top",
    },
    {
      id: "right-panel",
      title: "Right details panel",
      description: "A support inbox: nav on the left, the picked conversation's details in a sidebar on the right.",
      height: 688,
      layout: "top",
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add sidebar. SidebarProvider holds the open state and wraps both the Sidebar and the page, which goes in SidebarInset (a <main>); SidebarTrigger is the button that folds it. Inside the Sidebar, SidebarHeader, SidebarContent and SidebarFooter stack top to bottom, and SidebarGroup, SidebarMenu, SidebarMenuItem and SidebarMenuButton build the links. The examples sit in a 640px frame; in your app, drop the frame classes on SidebarProvider and absolute h-full on Sidebar so it fills the window.",
      'variant picks the look (sidebar, floating or inset), collapsible how it folds (offcanvas slides it away, icon leaves a 3rem rail of icons, none keeps it open) and side the edge it sits on. On SidebarMenuButton, tooltip names the icon while folded, isActive marks the current page and render={<a href="/invoices" />} makes it a link. useSidebar() returns state, open, setOpen, isMobile, openMobile, setOpenMobile and toggleSidebar, for buttons of your own and for closing the phone sheet after a pick.',
    ],
    code: `import { FileText, LayoutDashboard } from "lucide-react"

import { Sidebar, SidebarContent, SidebarGroup, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"

const links = [
  { title: "Overview", href: "/", icon: LayoutDashboard },
  { title: "Invoices", href: "/invoices", icon: FileText },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              {links.map((link) => (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton tooltip={link.title} render={<a href={link.href} />}>
                    <link.icon />
                    <span>{link.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger className="m-2" />
        {children}
      </SidebarInset>
    </SidebarProvider>
  )
}`,
  },
  a11y: [
    "Ctrl+B, or Cmd+B on a Mac, folds and unfolds the sidebar from anywhere on the page; the icon example shows the shortcut in the trigger's tooltip.",
    'SidebarTrigger is a button with the hidden label "Toggle Sidebar"; SidebarRail does the same job for the mouse and stays out of the tab order.',
    "Folded to icons, each label is clipped but still inside its button, so screen readers keep the names; the tooltip prop shows the name on hover while it is folded.",
    'isActive only styles the current link (data-active): add aria-current="page" to the link as well, as the examples do.',
    'Below 768px the sidebar opens as a Sheet, a modal dialog labelled "Sidebar" that keeps focus inside and closes with Escape or a tap outside; its close button is hidden, so call setOpenMobile(false) after a pick, as the right panel example does.',
  ],
  faq: [
    {
      q: "How do I collapse the shadcn sidebar to icons?",
      a: 'Set collapsible="icon" on Sidebar. Folded, it narrows to a 3rem rail (--sidebar-width-icon), group labels, badges and sub-menus hide, and each SidebarMenuButton with a tooltip shows its name on hover. The "Folds to icons" and workspace switcher examples work this way.',
    },
    {
      q: "How do I make the shadcn sidebar collapsible on mobile?",
      a: 'It already is: below 768px the Sidebar renders inside a Sheet that SidebarTrigger opens, unless collapsible is "none". Read isMobile and setOpenMobile from useSidebar to close it after a link is picked, as the right panel example does.',
    },
    {
      q: "How do I keep the sidebar open or closed after a reload?",
      a: 'SidebarProvider saves the state in a sidebar_state cookie (true or false, kept for 7 days) each time the desktop sidebar folds or unfolds, but it does not read it back. In a Next.js layout, read it with const cookieStore = await cookies() and pass defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"} to SidebarProvider.',
    },
    {
      q: "How do I change the shadcn sidebar width?",
      a: "Set --sidebar-width (16rem by default) and --sidebar-width-icon (3rem) in the style prop of SidebarProvider; the right panel example makes its details sidebar 18rem this way. The phone sheet uses its own width, 18rem.",
    },
    {
      q: "How do I put a shadcn sidebar on the right?",
      a: 'Set side="right" on Sidebar. For a second sidebar that opens and closes on its own, give it its own SidebarProvider inside SidebarInset, controlled with open from a button in the header, as the right details panel example does.',
    },
    {
      q: "How do I make nested, collapsible menus in the sidebar?",
      a: "Install collapsible (npx shadcn@latest add collapsible), render a SidebarMenuItem as a Collapsible (render={<SidebarMenuItem />}), its SidebarMenuButton as the CollapsibleTrigger, and put a SidebarMenuSub inside CollapsibleContent. The nested docs tree example goes four levels deep this way.",
    },
    {
      q: "Will the sidebar match my theme?",
      a: "Yes. It draws with the theme's --sidebar-* variables: --sidebar and --sidebar-foreground for the panel, --sidebar-accent and --sidebar-accent-foreground for hover and the current page, --sidebar-border and --sidebar-ring for lines and focus. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
