import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "autocomplete",
  title: "Autocomplete",
  description:
    "A text field for shadcn/ui that suggests as you type and keeps whatever is typed, built on Base UI's Autocomplete, in 7 real examples: product search with the matches in bold, an address lookup from an API, tags that complete in place, email domains, airports grouped by country, loading and error states, and a city field in a form.",
  keywords: [
    "shadcn autocomplete",
    "react autocomplete",
    "shadcn autocomplete input",
    "shadcn autosuggest",
    "shadcn address autocomplete",
    "react autocomplete component",
  ],
  seo: { heading: "Shadcn Autocomplete", title: "Shadcn Autocomplete for React" },
  variants: [
    { id: "search-suggestions", title: "Search suggestions", description: "A shop's search box: product suggestions with photos and the typed letters in bold, and Enter searches whatever was typed.", height: 400, layout: "top" },
    { id: "address", title: "Address autocomplete", description: "Addresses looked up as you type, after a pause, with a Searching… status; picking one fills city, state and ZIP.", height: 460, layout: "top" },
    { id: "inline", title: "Inline completion", description: "Tags complete in place with the rest of the top match selected: keep typing, Backspace drops it, Enter adds the tag.", height: 470, layout: "top" },
    { id: "email", title: "Email domains", description: "After the @, common domains finish the address, and a mistyped domain gets a “Did you mean”.", height: 370, layout: "top" },
    { id: "grouped", title: "Grouped results", description: "From and To fields with airports grouped by country, found by city, airport name or three-letter code.", height: 460, layout: "top" },
    { id: "async-error", title: "Loading and errors", description: "Help-center search on a slow or failing API: a status line, a Try again option you can reach by keyboard, and an empty state.", height: 450, layout: "top" },
    { id: "form-field", title: "In a form", description: "A required city field with label, hint and error, where any town is accepted and the submitted value is shown.", height: 530, layout: "top" },
  ],
  usage: {
    notes: [
      "Install it with the command above: it writes components/ui/autocomplete.tsx and adds shadcn/ui's input-group if you don't have it. Autocomplete holds the text (value and onValueChange, or defaultValue) and the suggestions (items). AutocompleteInput is the field, AutocompleteContent the popup, AutocompleteList renders each suggestion as an AutocompleteItem, and AutocompleteEmpty and AutocompleteStatus say when nothing matches or while you load.",
      "Items can be strings or objects; for objects, itemToStringValue says what text choosing one puts in the field. Pass filter={null} with your results as items when a server searches, groups shaped { items } for a grouped list, mode=\"both\" for completion in the field, and name to send the text with a form. Unlike a combobox, the value is never limited to the items.",
    ],
    code: `"use client"

import * as React from "react"

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from "@/components/ui/autocomplete"

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Paris", "Porto"]

export function CityField() {
  const [city, setCity] = React.useState("")
  return (
    <Autocomplete items={cities} value={city} onValueChange={setCity}>
      <AutocompleteInput placeholder="City" aria-label="City" showClear />
      <AutocompleteContent>
        <AutocompleteEmpty>No suggestions. Any city is fine.</AutocompleteEmpty>
        <AutocompleteList>
          {(item: string) => (
            <AutocompleteItem key={item} value={item}>
              {item}
            </AutocompleteItem>
          )}
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  )
}`,
  },
  a11y: [
    "AutocompleteInput is a real <input> with role=\"combobox\", aria-autocomplete (\"list\", or \"both\" with mode=\"both\"), aria-expanded and aria-controls; focus stays in it while aria-activedescendant points at the highlighted suggestion.",
    "ArrowDown opens the list and moves down, ArrowUp moves up, and Enter puts the highlighted suggestion in the field; with nothing highlighted, Enter submits the form as usual. Escape closes the list and, when it's already closed, clears the field.",
    "AutocompleteEmpty and AutocompleteStatus are polite live regions: keep them mounted and change their text, as the address and error examples do with “Searching…”, errors and result counts.",
    "The clear button has an aria-label and is left out of the Tab order, since Escape clears the field too. Label the field with a <label htmlFor> pointing at AutocompleteInput's id, or an aria-label.",
  ],
  faq: [
    {
      q: "What's the difference between an autocomplete and a combobox?",
      a: "A combobox picks one value from a list: typing only filters the options. An autocomplete (or autosuggest) is a text field whose value is the text itself; suggestions help, but anything can be typed. To pick from a fixed set, see our Shadcn Combobox page at /components/combobox.",
    },
    {
      q: "Is there a shadcn autocomplete input?",
      a: "This is one: one command installs it into components/ui/autocomplete.tsx. It's built like shadcn/ui's combobox, on Base UI's Autocomplete with shadcn's InputGroup, so it matches your other inputs and works as a React autocomplete component in any shadcn/ui project on Base UI.",
    },
    {
      q: "How do I load autocomplete suggestions from an API?",
      a: "Keep the results in state, pass them as items with filter={null}, and search in onValueChange when the reason is \"input-change\", after a short pause in typing. Ignore answers to older searches and say “Searching…” in AutocompleteStatus, as the address example does.",
    },
    {
      q: "How do I build a shadcn address autocomplete?",
      a: "Look addresses up from your provider as the street is typed, show the street and city in each suggestion, and fill the other fields in the item's onClick, which runs for a click and for Enter. The address example does this with a simulated API.",
    },
    {
      q: "How do I highlight the matching text in the suggestions?",
      a: "Put the suggestion's text in AutocompleteHighlight. It bolds every match of what's typed, ignoring case and accents, or of a query you pass, as the search and airport examples do.",
    },
    {
      q: "How do I use the autocomplete in a form?",
      a: "Give Autocomplete a name and the text is sent with the form like any input. Check it on submit, set aria-invalid on AutocompleteInput and link the error with aria-describedby, as the form example does.",
    },
    {
      q: "Will the autocomplete match my theme?",
      a: "Yes. It reads shadcn/ui's variables (input, popover, accent, ring, radius), and every example here is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
