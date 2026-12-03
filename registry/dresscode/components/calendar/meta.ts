import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "calendar",
  title: "Calendar",
  description:
    "shadcn/ui's Calendar (react-day-picker) in seven real examples: a delivery day with booked and busy days marked, a stay over two months with the nights counted, a rental held to 3 to 14 days, a birthday with month and year menus, shift days picked one by one, event dots with the day's agenda and a timesheet picked by ISO week.",
  keywords: [
    "shadcn calendar",
    "shadcn calendar component",
    "shadcn calendar range",
    "shadcn calendar disabled dates",
    "shadcn calendar month year dropdown",
    "shadcn calendar events",
    "react day picker shadcn",
  ],
  shadcn: { heading: "Shadcn Calendar", slug: "calendar", add: "calendar" },
  variants: [
    { id: "availability", title: "Booked and busy days", description: "A delivery day picker where Sundays and booked days are disabled, busy days carry a dot and a legend explains both.", height: 660 },
    { id: "stay", title: "A stay over two months", description: "A range across two months side by side that counts the nights, prices them and won't run across a night that's taken.", height: 580 },
    { id: "range-limits", title: "A range of 3 to 14 days", description: "A rental whose return day must fall 3 to 14 days after pick-up, with the days outside that window disabled while you choose.", height: 640 },
    { id: "birthday", title: "Month and year menus", description: "A contact's birthday picked with captionLayout=\"dropdown\", with the next birthday and age worked out beside it.", height: 460 },
    { id: "shifts", title: "Several separate days", description: "Twelve shift days picked in multiple mode, with a counter, the picked days as removable chips and the rest disabled once full.", height: 620 },
    { id: "events", title: "Event dots and the day's agenda", description: "A custom DayButton puts a dot per event under each day, and the picked day's events are listed beside the calendar.", height: 460 },
    { id: "week-numbers", title: "Week numbers, weeks from Monday", description: "A timesheet where a click selects the whole ISO week, numbered at the start of each row, and lists that week's hours.", height: 500 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add calendar. It is react-day-picker's DayPicker with shadcn/ui's classes, so every DayPicker prop works: mode (\"single\", \"multiple\" or \"range\") with selected and onSelect, disabled and modifiers for which days can be picked or look different, numberOfMonths, captionLayout for month and year menus, ISOWeek and showWeekNumber.",
      "Set the day size with the --cell-size variable in className ([--cell-size:--spacing(9)]). For dates that depend on today, work out today on the client, as these examples do, so the server and the browser agree and the calendar never looks stale.",
    ],
    code: `"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"

export function StayPicker() {
  const [range, setRange] = React.useState<DateRange | undefined>()
  return (
    <Calendar
      mode="range"
      numberOfMonths={2}
      selected={range}
      onSelect={setRange}
      disabled={{ before: new Date() }}
      className="rounded-lg border"
    />
  )
}`,
  },
  a11y: [
    "Each month is a grid of day buttons; only one day is in the tab order, and the arrow keys move a day or a week, Page Up and Page Down a month (with Shift, a year), Home and End to the start and end of the week.",
    "Disabled days can't be focused or picked; say why in the day's label (labels.labelDayButton) or in text near the calendar, as the delivery example does.",
    "The month caption is a polite live region, so moving to another month is announced; the footer prop is one too, for saying what was picked.",
    "With captionLayout=\"dropdown\" the month and year menus are native selects with their own labels, so they work with the keyboard and screen readers as any select does.",
  ],
  faq: [
    { q: "How do I select a date range with the shadcn calendar?", a: "Set mode=\"range\" and keep a DateRange ({ from, to }) in state with selected and onSelect. numberOfMonths={2} shows two months side by side, and min and max limit the length of the range in nights." },
    { q: "How do I disable dates in the shadcn calendar?", a: "Pass disabled a matcher or a list of them: { before: today } for past days, { dayOfWeek: [0, 6] } for weekends, { from, to } for a block, a Date, or a function that returns true for the days to disable." },
    { q: "How do I add a month and year dropdown?", a: "Set captionLayout=\"dropdown\" (or \"dropdown-months\" / \"dropdown-years\" for one menu) and give startMonth and endMonth so the year menu covers the years you need." },
    { q: "How do I show events or prices on calendar days?", a: "Mark the days with modifiers and style them with modifiersClassNames, or replace the day with components={{ DayButton }} that renders CalendarDayButton plus your own content. The events example adds a dot per event that way." },
    { q: "How do I start the week on Monday or show week numbers?", a: "weekStartsOn={1} starts weeks on Monday; ISOWeek does that and numbers the weeks the ISO way. showWeekNumber adds the number at the start of each row." },
    { q: "Is this different from a date picker?", a: "A date picker is a calendar inside a popover, opened from a button or field. This page is the calendar on its own, on the page; see the DressCode date picker for the popover versions." },
    { q: "Will the calendar match my theme?", a: "Yes. It reads shadcn/ui's variables (primary, muted, ring, radius), and every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
