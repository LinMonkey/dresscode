"use client"

// Filters with counts, like an inbox: each segment says how many it holds, and the list below follows.
// The counts are part of each segment's name, so a screen reader hears "Unread, 2".
import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SegmentedControl, SegmentedControlItem } from "@/registry/dresscode/components/segmented-control/ui/segmented-control"

const MESSAGES = [
  { from: "Ines Okafor", subject: "Order #1047: can I change the color?", time: "9:42 AM", unread: true, flagged: true },
  { from: "Theo Brandt", subject: "The kettle arrived, thank you", time: "8:15 AM", unread: true, flagged: false },
  { from: "Mara Lindqvist", subject: "Gift wrap for the plates?", time: "Yesterday", unread: false, flagged: true },
  { from: "Sam Achebe", subject: "Return label for the sweater", time: "Yesterday", unread: false, flagged: false },
  { from: "Lena Ford", subject: "Restock date for the skillet", time: "Mon", unread: false, flagged: false },
]

const FILTERS = {
  all: { label: "All", match: () => true },
  unread: { label: "Unread", match: (m: (typeof MESSAGES)[number]) => m.unread },
  flagged: { label: "Flagged", match: (m: (typeof MESSAGES)[number]) => m.flagged },
}
type Filter = keyof typeof FILTERS

export default function SegmentedControlCounts() {
  const [filter, setFilter] = React.useState<Filter>("all")
  const shown = MESSAGES.filter(FILTERS[filter].match)

  return (
    <div className="grid w-full max-w-md gap-3">
      <SegmentedControl value={filter} onValueChange={(value) => setFilter(value as Filter)} aria-label="Show messages" className="w-full">
        {(Object.keys(FILTERS) as Filter[]).map((key) => {
          const count = MESSAGES.filter(FILTERS[key].match).length
          return (
            <SegmentedControlItem key={key} value={key}>
              {FILTERS[key].label}
              <Badge variant="secondary" className="h-4.5 min-w-4.5 px-1 tabular-nums in-data-checked:bg-primary in-data-checked:text-primary-foreground">
                <span className="sr-only">, </span>
                {count}
              </Badge>
            </SegmentedControlItem>
          )
        })}
      </SegmentedControl>
      <ul className="divide-y rounded-xl border">
        {shown.map((message) => (
          <li key={message.subject} className="flex items-center gap-3 p-3">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">
                {message.from
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-sm">
              <span className={message.unread ? "font-semibold" : "font-medium"}>{message.from}</span>
              <span className="truncate text-muted-foreground">{message.subject}</span>
            </div>
            <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
              {message.unread && <span className="size-2 rounded-full bg-primary" aria-label="Unread" />}
              {message.time}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
