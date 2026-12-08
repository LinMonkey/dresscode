import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "command",
  title: "Command",
  description:
    "shadcn/ui's Command (cmdk) in seven real examples: a Ctrl K command palette, move to project in a popover with create, a settings search with groups and keywords, results from a server, pages inside one menu, a multi-select label picker and recent items first.",
  keywords: ["shadcn command", "shadcn command menu", "shadcn command palette", "shadcn cmdk", "shadcn command dialog", "shadcn command k"],
  shadcn: { heading: "Shadcn Command", slug: "command", add: "command" },
  variants: [
    {
      id: "palette",
      title: "Ctrl K command palette",
      description: "A CommandDialog that opens with ⌘K or Ctrl K, with pages, actions and themes in groups and working shortcuts.",
      height: 260,
    },
    { id: "move", title: "Move to project in a popover", description: "A popover list of projects that offers to create the one you typed when nothing matches.", height: 380 },
    { id: "settings", title: "Settings search with keywords", description: "Grouped settings that also match the words people type for them: password, card, dark.", height: 470 },
    { id: "server-search", title: "Results from a server", description: "shouldFilter off, a debounced query, a spinner while it waits and stale answers dropped.", height: 400 },
    { id: "pages", title: "Pages inside one menu", description: "Change status and Assign to open a second list in the same box; Backspace goes back.", height: 380 },
    { id: "labels", title: "Pick several labels", description: "Items that toggle with the stock check mark, and the picked labels shown as badges.", height: 400 },
    {
      id: "recent",
      title: "Recent items first",
      description: "Opening a document moves it to the top of Recent; typing searches everything, and Recent can be cleared.",
      height: 470,
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add command. Command is cmdk styled with the theme: CommandInput filters, CommandList scrolls, CommandGroup adds a heading, CommandItem runs onSelect, and CommandEmpty shows when nothing matches. Give items keywords for the other words people type, and Command a label for screen readers when there is no visible one.",
      "For a ⌘K palette, put a <Command> inside CommandDialog and open it from a keydown listener. In a popover, put Command inside PopoverContent with p-0. When a server does the matching, set shouldFilter={false} and render only the results it returns.",
    ],
    code: `"use client"

import * as React from "react"

import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

export function CommandMenu() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Type a command or search" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Pages">
            <CommandItem keywords={["home"]} onSelect={() => setOpen(false)}>
              Dashboard
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}`,
  },
  a11y: [
    "The input is a combobox that controls the list (a listbox); focus stays in the input while the arrow keys move the highlight, and aria-activedescendant tells screen readers which option is highlighted.",
    "Up and Down move the highlight, Home and End jump to the first and last item, Alt with Up or Down jumps between groups, Ctrl N and Ctrl P (or J and K) work too, and Enter runs the item.",
    'Items are options, disabled ones are marked aria-disabled, and each group is a group named by its heading. A check mark isn\'t announced, so add a word such as "selected", as the labels example does.',
    "Command's label prop becomes a hidden <label> for the input. In CommandDialog, focus is held inside, Esc closes it and focus goes back to where it was; its title and description are read but not shown.",
    "cmdk doesn't announce how many results there are. If that matters, add a status line, as the server search example does.",
  ],
  faq: [
    {
      q: "How do I open the shadcn command menu with ⌘K or Ctrl K?",
      a: 'Keep the open state in useState and add a keydown listener on document that toggles it when e.key is "k" with e.metaKey or e.ctrlKey, calling preventDefault so the browser doesn\'t use the shortcut. Pass open and onOpenChange to CommandDialog.',
    },
    {
      q: "Why does my CommandDialog show nothing?",
      a: "In this version CommandDialog is only the dialog. Put a <Command> inside it and the CommandInput and CommandList inside that, as the palette example does; items placed straight in the dialog have no Command to belong to.",
    },
    {
      q: "How do I use shadcn Command with results from an API?",
      a: "Set shouldFilter={false} on Command so cmdk doesn't filter again, control the input with value and onValueChange, debounce the request, and render the items the server returns. Ignore an answer if a newer query was typed meanwhile.",
    },
    {
      q: "How do I make an item match other words?",
      a: 'Pass keywords to CommandItem, such as keywords={["password", "2fa"]} on Two-step sign-in. cmdk matches them as well as the item\'s text. Use value when the text isn\'t unique or isn\'t what you want to search.',
    },
    {
      q: "What's the difference between Command and Combobox?",
      a: "Command is a searchable list for running actions or jumping somewhere, like a ⌘K palette. A combobox is a form field that keeps a chosen value. This site's Combobox page uses Base UI's Combobox for that; Command inside a Popover also works for a simple picker.",
    },
    {
      q: "How do I add nested pages to a command menu?",
      a: "Keep the current page in state and render a different list for each page, clearing the search when the page changes. On keydown, go back a page when Backspace is pressed in an empty input, as the pages example does.",
    },
    {
      q: "Will the command menu match my theme?",
      a: "Yes. It uses your --popover, --muted, --input, --border and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
