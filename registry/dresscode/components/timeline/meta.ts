import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "timeline",
  title: "Timeline",
  description:
    "A timeline for shadcn/ui: events joined by a line, vertical or horizontal, with a status for each one (done, in progress or still to come). For activity feeds, changelogs, order tracking and roadmaps.",
  keywords: ["shadcn timeline", "react timeline component", "tailwind timeline"],
  seo: { heading: "Shadcn Timeline" },
  variants: [
    { id: "activity", title: "Activity feed", description: "Who did what and when, with an icon or avatar per event.", height: 600, narrowHeight: 750 },
    { id: "changelog", title: "Changelog", description: "Releases with their date and version on the left and what changed on the right.", height: 560, narrowHeight: 750 },
    { id: "order-tracking", title: "Order tracking", description: "Done, in progress and upcoming steps in a card, with overall progress.", height: 600 },
    { id: "milestones", title: "Roadmap", description: "A horizontal timeline of milestones that scrolls sideways on phones.", height: 300 },
  ],
  usage: {
    notes: [
      "The install command above writes components/ui/timeline.tsx and adds no packages. Timeline is an ordered list with a TimelineItem per event; in each, TimelineSeparator draws the line to the next item (hidden on the last), TimelineIndicator holds an icon, a number or an avatar, or TimelineDot a small dot for dense feeds, and TimelineContent holds TimelineHeader, TimelineTitle, TimelineTime and TimelineDescription. status on a TimelineItem sets its look: \"done\" fills the indicator and the line to the next item with the primary color, \"current\" rings it, and \"upcoming\" mutes the title.",
      "orientation=\"horizontal\" lays the items out left to right for a roadmap, each at least 10rem wide, and the list scrolls sideways when they don't fit. Every part is a plain element that passes className and other props through, so you can add a date column or badges around them, as the changelog does. There is no state, no effect and no \"use client\", so it renders in Server Components.",
    ],
    code: `import { Check, Package, Truck } from "lucide-react"

import { Timeline, TimelineContent, TimelineHeader, TimelineIndicator, TimelineItem, TimelineSeparator, TimelineTime, TimelineTitle } from "@/components/ui/timeline"

const steps = [
  { title: "Order placed", at: "2026-11-21T09:14", label: "Nov 21, 09:14", status: "done", icon: Check },
  { title: "Packed", at: "2026-11-22T16:40", label: "Nov 22, 16:40", status: "done", icon: Package },
  { title: "In transit", at: "2026-11-24T07:02", label: "Nov 24, 07:02", status: "current", icon: Truck },
] as const

export function OrderTimeline() {
  return (
    <Timeline aria-label="Order status">
      {steps.map((s) => (
        <TimelineItem key={s.title} status={s.status} aria-current={s.status === "current" ? "step" : undefined}>
          <TimelineSeparator />
          <TimelineIndicator>
            <s.icon />
          </TimelineIndicator>
          <TimelineContent>
            <TimelineHeader>
              <TimelineTitle>{s.title}</TimelineTitle>
              <TimelineTime dateTime={s.at}>{s.label}</TimelineTime>
            </TimelineHeader>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  )
}`,
  },
  a11y: [
    "Timeline renders an <ol> with an <li> per event, in order; name it with aria-label, or put a heading above it as the activity and roadmap examples do.",
    "TimelineTitle is an <h3>, so people can jump from event to event by heading; place the timeline under an <h2>.",
    "TimelineTime is a <time> element: pass dateTime with a machine-readable date next to the friendly one, as the activity feed does with \"10 min ago\".",
    "The lines are hidden from screen readers, and status only changes colors and rings, so say the state in words too, for example with visually hidden text or aria-current=\"step\" on the current item.",
    "The timeline adds no tab stops of its own; give a horizontal one that scrolls sideways tabIndex={0} and an aria-label, so keyboard users can reach it and scroll it with the arrow keys.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a timeline component?",
      a: "Not among its own components. This one is built for shadcn/ui: one file that needs nothing beyond the cn helper every shadcn project has, installed with npx shadcn@latest add into components/ui/timeline.tsx.",
    },
    {
      q: "How do I build an activity feed with a timeline?",
      a: "Map your events to TimelineItems, put an icon or an avatar in each TimelineIndicator, and the who, what and when in TimelineContent, as the activity feed example does. For a long, busy feed, TimelineDot is a smaller marker.",
    },
    {
      q: "How do I show order tracking or progress?",
      a: "Give each TimelineItem a status: \"done\" fills its indicator and the line to the next item with the primary color, \"current\" rings it and \"upcoming\" mutes its title. The order tracking example puts one in a Card under a Progress bar.",
    },
    {
      q: "Can the timeline be horizontal?",
      a: "Yes. orientation=\"horizontal\" puts the items left to right with the line between the indicators; each item is at least 10rem wide, and the list scrolls sideways when they don't fit, as in the roadmap example.",
    },
    {
      q: "How do I make a changelog with a timeline?",
      a: "Put the date and version in a column before a TimelineDot and the release notes in TimelineContent; on phones the column hides and the date moves above the title. The changelog example marks the newest release current and the rest done.",
    },
    {
      q: "Does the timeline work in React Server Components?",
      a: "Yes. It has no state, effects or event handlers and no \"use client\", so it renders on the server, and none of the four example files needs \"use client\" either.",
    },
    {
      q: "Will the timeline match my theme?",
      a: "Yes. It reads only shadcn/ui's variables: primary for done and current items, border for the line, background and muted-foreground for the rest. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
