import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "select",
  title: "Select",
  description:
    "shadcn/ui's Select on Base UI in seven real examples: time zones grouped by region, options with icons and avatars, filters and a sort over a table, a required field in a form, disabled options that say why, a 42-item list with typeahead and a region list that follows the country.",
  keywords: ["shadcn select", "shadcn select component", "shadcn select placeholder", "shadcn select group", "shadcn select form", "shadcn select disabled", "base ui select"],
  shadcn: { heading: "Shadcn Select", slug: "select", add: "select" },
  variants: [
    { id: "time-zones", title: "Grouped time zones", description: "Time zones in groups by region with a label each and separators, and the friendly name in the trigger through the items prop.", height: 460 },
    { id: "icons", title: "Icons and avatars", description: "An issue's status, priority and assignee, each item with its icon or avatar, drawn again in the trigger by SelectValue's function child.", height: 340 },
    { id: "filter-table", title: "Filters and a sort over a table", description: "A toolbar of small selects that filter a subscriptions table by status and plan and sort it, with a reset and a live row count.", height: 520, layout: "top" },
    { id: "form-required", title: "Required in a form", description: "A support form that submits the select's value by name and, when it's empty, marks it invalid, shows the error and moves focus back.", height: 480 },
    { id: "disabled-options", title: "Disabled options that say why", description: "Regions and sizes that can't be chosen show the reason beside their name, and a select locked as a whole explains itself in its hint.", height: 520 },
    { id: "long-list", title: "A long list with typeahead", description: "42 languages in their own names: the popup scrolls with arrows at its edges, and typing jumps to a match.", height: 400 },
    { id: "dependent", title: "Country, then region", description: "A shipping address where picking a country swaps the region list and labels, and the region waits, disabled, until there's a country.", height: 420 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add select. Select holds the value (value and onValueChange, or defaultValue); SelectTrigger is the button with SelectValue inside it, and SelectContent holds SelectItem, SelectGroup with SelectLabel, and SelectSeparator.",
      "On Base UI, SelectValue shows the raw value unless it knows the labels: pass items (an array of { value, label } or an object of value: label) to Select, or give SelectValue a function child that returns what to show. placeholder goes on SelectValue, and name on Select puts the value in a form submission.",
    ],
    code: `"use client"

import * as React from "react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const plans = [
  { value: "starter", label: "Starter" },
  { value: "team", label: "Team" },
  { value: "business", label: "Business" },
]

export function PlanSelect() {
  const [plan, setPlan] = React.useState<string | null>(null)
  return (
    <Select name="plan" items={plans} value={plan} onValueChange={setPlan}>
      <SelectTrigger className="w-48" aria-label="Plan">
        <SelectValue placeholder="Choose a plan" />
      </SelectTrigger>
      <SelectContent>
        {plans.map((p) => (
          <SelectItem key={p.value} value={p.value}>
            {p.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}`,
  },
  a11y: [
    "The trigger is a button with role=\"combobox\"; Enter, Space and the arrow keys open it, and with the trigger focused, typing picks the matching option without opening the list.",
    "In the open list the arrow keys, Home and End move between options, typing jumps to a match, Enter or Space chooses and Escape closes, returning focus to the trigger.",
    "Name it with a <label htmlFor> pointing at SelectTrigger's id (or an aria-label); hints and errors join it through aria-describedby.",
    "Disabled options are marked aria-disabled: the arrow keys still reach them so their reason can be read, but they can't be chosen.",
  ],
  faq: [
    { q: "Why does the shadcn select show the value instead of the label?", a: "On Base UI, SelectValue only knows the value. Pass items={[{ value, label }]} (or an object of value: label) to Select, or render the label yourself with <SelectValue>{(value) => labels[value]}</SelectValue>." },
    { q: "How do I add a placeholder to the shadcn select?", a: "Put it on SelectValue: <SelectValue placeholder=\"Choose a plan\" />. It shows while the value is null, and the trigger gets data-placeholder so it can be styled." },
    { q: "How do I make a shadcn select controlled?", a: "Pass value and onValueChange to Select. The value is null when nothing is chosen, so type the state as string | null." },
    { q: "How do I use the select in a form?", a: "Give Select a name and its value is submitted with the form like any input; required marks the trigger aria-required. Show your own error under it and set aria-invalid on SelectTrigger, as the form example does." },
    { q: "How do I group options in the shadcn select?", a: "Wrap related SelectItems in SelectGroup with a SelectLabel as its first child, and put a SelectSeparator between groups." },
    { q: "Select or combobox: which one?", a: "Use Select for a short, fixed list picked mostly by mouse or a letter or two. Once people need to search or type to filter, use the combobox instead." },
    { q: "Will the select match my theme?", a: "Yes. It reads shadcn/ui's variables (input, popover, accent, ring, radius), and every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
