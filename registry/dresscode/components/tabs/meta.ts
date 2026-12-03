import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "tabs",
  title: "Tabs",
  description:
    "shadcn/ui's Tabs on Base UI in eight real examples: account settings with a form per tab, underline tabs, vertical tabs, an inbox with icons and counts, controlled tabs kept in ?tab= with Back and Next, many tabs that scroll on phones, a monthly and yearly pricing switch and a disabled tab that says why.",
  keywords: ["shadcn tabs", "shadcn tabs example", "shadcn vertical tabs", "shadcn tabs underline", "shadcn tabs controlled", "shadcn tabs with icons"],
  shadcn: { heading: "Shadcn Tabs", slug: "tabs", add: "tabs" },
  variants: [
    { id: "settings", title: "Settings with a form per tab", description: "Profile, password and notifications, each a form with its own Save; keepMounted keeps what you typed when you switch tabs.", height: 520 },
    { id: "line", title: "Underline tabs", description: "A project page whose sections are variant=\"line\" tabs on a full-width rule: overview, deployments, logs and settings.", height: 390 },
    { id: "vertical", title: "Vertical tabs", description: "Workspace settings with the tabs down the left, arrow keys Up and Down, and the list on top on phones.", height: 410 },
    { id: "inbox", title: "Icons and counts", description: "Inbox, Mentions and Archived with an icon and an unread badge each; reading a message lowers the count.", height: 350 },
    { id: "controlled", title: "Controlled, kept in ?tab=", description: "A three-step invoice form with Back and Next; the open tab lives in the address, so a reload or a link opens the same step.", height: 360 },
    { id: "scroll", title: "Many tabs that scroll on phones", description: "Eight API reference sections in a row that scrolls sideways, with the picked tab scrolled into view.", height: 300 },
    { id: "pricing", title: "Monthly and yearly pricing", description: "A pricing card whose billing period is two tabs, with plan choice cards that keep the pick when you switch.", height: 480 },
    { id: "disabled", title: "Disabled tab with a reason", description: "Payouts stays disabled until the bank account is verified; the tab is still reachable and points to the reason.", height: 410 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add tabs. Tabs holds the value, TabsList the row of TabsTrigger buttons and each TabsContent the panel for the trigger with the same value. Give Tabs a defaultValue, or value and onValueChange to control it, as the ?tab= example does.",
      "variant=\"line\" on TabsList swaps the muted pill for an underline, and orientation=\"vertical\" on Tabs stacks the list beside the panels. Hidden panels unmount; add keepMounted to a TabsContent to keep its form state, and disabled to a TabsTrigger to turn one off.",
    ],
    code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function AccountTabs() {
  return (
    <Tabs defaultValue="profile" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Name, email and photo.</TabsContent>
      <TabsContent value="password" keepMounted>
        Change your password.
      </TabsContent>
    </Tabs>
  )
}`,
  },
  a11y: [
    "TabsList is a tablist, each trigger a tab with aria-selected and aria-controls, and each panel a tabpanel labelled by its tab; vertical tabs add aria-orientation=\"vertical\".",
    "Tab moves into the list and out to the open panel; the arrow keys move between tabs (Left and Right, or Up and Down when vertical), Home and End jump to the ends, and focus wraps around.",
    "Arrow keys only move focus; Enter or Space opens the focused tab. Set activateOnFocus on TabsList to open tabs as focus lands on them.",
    "A disabled trigger gets aria-disabled and stays in the arrow-key order, so it can be reached; point it at the reason with aria-describedby, as the disabled example does.",
    "Counts and icons in a trigger are part of its name: add words for screen readers (\"12 unread\"), and announce changes made elsewhere in a live region.",
  ],
  faq: [
    { q: "How do I make shadcn tabs controlled?", a: "Pass value and onValueChange to Tabs and keep the value in state. Anything can then change the tab, such as a Next button, or a ?tab= in the address read with useSearchParams in Next.js." },
    { q: "How do I keep the selected tab in the URL?", a: "Make the tabs controlled and read the value from the search params; in onValueChange, write it back with router.replace (Next.js) or history.replaceState. The controlled example does it without a framework, using useSyncExternalStore." },
    { q: "How do I make vertical tabs in shadcn?", a: "Set orientation=\"vertical\" on Tabs. The list stacks, triggers align left and the arrow keys become Up and Down. Give the list a width, and stack the root with flex-col on phones if the panel needs the room." },
    { q: "How do I get underline tabs instead of the pill?", a: "Set variant=\"line\" on TabsList. The background goes and the active tab gets a bar under it (or beside it when vertical). Put the list on a border-b wrapper for a rule across the page." },
    { q: "Why does my form reset when I switch tabs?", a: "A hidden TabsContent unmounts by default, which drops uncontrolled input values. Add keepMounted to that TabsContent, or keep the values in state above the Tabs." },
    { q: "How do I fit many tabs on a phone?", a: "Wrap TabsList in a div with overflow-x-auto and give the list w-max, so it scrolls sideways instead of squashing labels. Scrolling the active tab into view on change helps, as the scroll example does." },
    { q: "Will the tabs match my theme?", a: "Yes. They use your --muted, --background, --foreground, --ring and --radius, so they wear the installed theme. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
