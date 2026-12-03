import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "combobox",
  title: "Combobox",
  description:
    "shadcn/ui's Combobox on Base UI in seven real examples: assigning a teammate from a button with search inside, skills as chips, webhook events in groups, a category you can create, customers searched on a server, a country found by name, code or calling code, and two pickers in a form.",
  keywords: ["shadcn combobox", "shadcn combobox component", "shadcn combobox multiple", "shadcn combobox async", "shadcn combobox form", "shadcn autocomplete", "base ui combobox"],
  shadcn: { heading: "Shadcn Combobox", slug: "combobox", add: "combobox" },
  variants: [
    { id: "assign", title: "Assign from a button", description: "A teammate picker that opens from a button with the assignee's avatar, with the search box inside the popup and matching on name, email or role.", height: 440 },
    { id: "skills", title: "Several picks as chips", description: "Skills on a job post in multiple mode: a chip per pick, Backspace removes the last one, and the popup is anchored to the whole row.", height: 480 },
    { id: "grouped", title: "Grouped results", description: "Webhook events grouped by resource, with a label per group; typing filters every group and hides the empty ones.", height: 460 },
    { id: "creatable", title: "Create an option", description: "An expense category you can find or, when nothing matches, create from what you typed.", height: 400 },
    { id: "async", title: "Search on the server", description: "Customers looked up as you type, with the combobox's own filtering off, a spinner in the input and a live count of matches.", height: 380 },
    { id: "countries", title: "Countries with flags", description: "A country field with its flag, found by name, two-letter code or calling code, that sets the phone field's prefix.", height: 440 },
    { id: "form-stack", title: "In a form", description: "A new-project form whose framework and database pickers submit plain values by name, with the framework required.", height: 560 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add combobox. Pass the options to Combobox as items and render them with a function inside ComboboxList; the combobox filters them as you type. ComboboxInput is the text box (with an open button, and a clear button with showClear), and ComboboxContent the popup with ComboboxEmpty for when nothing matches.",
      "Items can be strings or objects. For objects, itemToStringLabel says what to show and match, and itemToStringValue what a form submits (objects shaped { value, label } need neither). Add multiple with ComboboxChips for several picks, filter={null} when your server does the searching, or put ComboboxInput inside ComboboxContent to open it from a ComboboxTrigger button.",
    ],
    code: `"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const fruits = ["Apple", "Banana", "Cherry", "Mango", "Peach"]

export function FruitPicker() {
  const [fruit, setFruit] = React.useState<string | null>(null)
  return (
    <Combobox items={fruits} value={fruit} onValueChange={setFruit}>
      <ComboboxInput placeholder="Search fruit" aria-label="Fruit" />
      <ComboboxContent>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}`,
  },
  a11y: [
    "The text box has role=\"combobox\" and, while the list is open, points at it with aria-controls; focus stays in the text box while the arrow keys move the highlight through the options.",
    "Enter picks the highlighted option, Escape closes the list, and autoHighlight makes the first match the highlighted one as you type.",
    "ComboboxEmpty is a polite live region, so \"No results\" is announced; for a server search, announce \"Searching…\" and the count yourself, as the async example does.",
    "In multiple mode, Left arrow at the start of the text box moves onto the chips and Left and Right move between them; Backspace or Delete removes the focused chip, and Backspace in an empty text box removes the last one.",
    "Label it with a <label htmlFor> on ComboboxInput's id, or an aria-label when there's no visible label.",
  ],
  faq: [
    { q: "What's the difference between the shadcn combobox and select?", a: "A select is a button that opens a fixed list. A combobox is a text box that filters the list as you type, so it suits long lists, searching on a server, or creating new options." },
    { q: "How do I select multiple items with the shadcn combobox?", a: "Add multiple to Combobox and render ComboboxChips: a ComboboxChip per value from ComboboxValue, then ComboboxChipsInput. Anchor the popup to the chips with useComboboxAnchor, as the skills example does." },
    { q: "How do I load combobox options from an API?", a: "Keep the results in state, pass them as items with filter={null} so the combobox doesn't filter again, and search in onInputValueChange. Ignore answers from older searches and show the loading state in a live region." },
    { q: "How do I use objects as combobox items?", a: "Pass the objects as items and as each ComboboxItem's value. Give itemToStringLabel (what to show and match) and, for forms, itemToStringValue; objects shaped { value, label } work without either." },
    { q: "How do I let people create a new option?", a: "Watch the typed text with onInputValueChange; when nothing matches exactly, add a \"Create\" item to items. In onValueChange, turn that item into a real option, save it and select it." },
    { q: "How do I use the combobox in a form?", a: "Give Combobox a name and the chosen value is submitted with the form. For a required field, check the value on submit, set aria-invalid on ComboboxInput and show the error under it." },
    { q: "Will the combobox match my theme?", a: "Yes. It reads shadcn/ui's variables (input, popover, accent, ring, radius), and every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
