import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "multi-select",
  title: "Multi select",
  description:
    "A multi select for shadcn/ui on Base UI's Combobox: pick several values from a searchable list and see them as removable chips, with groups, disabled options, a limit, an empty state and new values created on the spot. Full keyboard support, controlled or uncontrolled.",
  keywords: ["shadcn multi select", "react multi select component", "shadcn multiselect", "tailwind multi select", "shadcn tags input"],
  seo: { heading: "Shadcn Multi Select" },
  variants: [
    { id: "tags", title: "Labels", description: "Tag a project with colored labels, with a usage count per label and one-click suggestions.", height: 480, layout: "top" },
    { id: "grouped", title: "Grouped with search", description: "Countries grouped by region; search matches names, codes and other names, and long picks fold into “+N more”.", height: 550, layout: "top" },
    { id: "creatable", title: "Creatable", description: "Find a tag or create one when nothing matches; new tags join the list.", height: 500, layout: "top" },
    { id: "max-count", title: "Limit", description: "At most three picks: a meter and hint count them and the rest of the list is disabled once full.", height: 550, layout: "top" },
    { id: "assignees", title: "Assignees", description: "Pick teammates with avatars and roles, shown as avatar chips; the team loads when the list opens.", height: 530, layout: "top" },
    { id: "form-field", title: "In a form", description: "Label, hint, required validation on submit and the picks sent as plain form values.", height: 550, layout: "top" },
  ],
  usage: {
    notes: [
      "The install command writes components/ui/multi-select.tsx and adds @base-ui/react; it is Base UI's Combobox in multiple mode, the primitive behind shadcn/ui's Base UI combobox. MultiSelect is the ready field: options is a list of { value, label } (with an optional description, keywords and disabled) or groups of { label, options }, and value, defaultValue and onValueChange use a string[] of option values. Search matches the label, the description and the keywords, and name submits each picked value under that name with the form.",
      "max caps the picks, disables the rest of the list and counts them in a footer; maxChips folds the chips past that number into \"+N more\" while the field is idle. creatable adds a Create row when the typed text matches no label, and onCreate can return the new option; loading shows a spinner row, emptyMessage words the empty list, and renderOption and renderChip draw your own rows and chips. For full control, compose the parts (MultiSelectRoot, MultiSelectField, MultiSelectValue, MultiSelectChip, MultiSelectInput, MultiSelectContent, MultiSelectList, MultiSelectItem) as the assignees example does.",
    ],
    code: `"use client"

import * as React from "react"

import { Label } from "@/components/ui/label"
import { MultiSelect, type MultiSelectOption } from "@/components/ui/multi-select"

const SKILLS: MultiSelectOption[] = [
  { value: "ux-research", label: "UX research" },
  { value: "prototyping", label: "Prototyping" },
  { value: "design-systems", label: "Design systems" },
  { value: "frontend", label: "Frontend development", keywords: ["react", "code"] },
  { value: "accessibility", label: "Accessibility audits", keywords: ["a11y", "wcag"] },
]

export function SkillsField() {
  const [skills, setSkills] = React.useState<string[]>(["prototyping"])

  return (
    <div className="grid gap-2">
      <Label htmlFor="skills">Top skills</Label>
      <MultiSelect
        id="skills"
        name="skills"
        options={SKILLS}
        value={skills}
        onValueChange={setSkills}
        max={3}
        maxChips={2}
        placeholder="Pick up to three skills…"
      />
    </div>
  )
}`,
  },
  a11y: [
    "The search input is a combobox and the list a listbox marked aria-multiselectable; each option carries aria-selected, and the highlight moves through aria-activedescendant while focus stays in the input.",
    "Typing filters the list, ArrowUp and ArrowDown move the highlight, Enter picks or unpicks the highlighted option, and Escape closes the list without clearing the picks.",
    "Backspace in the empty input removes the last chip, and ArrowLeft moves focus onto the chips, where Backspace or Delete removes the focused one; each chip's remove button is named \"Remove <label>\".",
    "A polite status region reads the number of matches as you type (\"4 results\"), the empty message is read the same way, and with max the footer's count is a live region too.",
    "Name the field with <Label htmlFor> and the id prop, which goes on the input, and pass aria-invalid and aria-describedby to mark an error and link its message, as the form example does.",
  ],
  faq: [
    {
      q: "Does shadcn have a multi select?",
      a: "Not as a ready field. shadcn/ui's Combobox has chip parts for picking several values, which you assemble yourself. This MultiSelect is built on the same Base UI Combobox and comes assembled, with check boxes in the list, groups, a limit, \"+N more\" folding, new values created on the spot and a loading state.",
    },
    {
      q: "How do I add search and groups to a multi select?",
      a: "Search is built in: typing filters the options by label, description and keywords, ignoring case and accents. Pass options as groups of { label, options } for headed sections; the grouped example lists countries by region and finds \"UK\" and \"Holland\" through keywords.",
    },
    {
      q: "Can I limit how many options are picked?",
      a: "Yes, with max. Once that many are picked, the other options are disabled and the footer says why. The limit example sets max={3} and maxChips={2}, so the idle field shows two chips and \"+1 more\".",
    },
    {
      q: "Can people create new options?",
      a: "Add creatable and a Create row appears when the typed text matches no option's label. onCreate gets the text and can return the new option with its own value; the creatable example adds each new tag to the workspace list.",
    },
    {
      q: "How do I send the picks with a form?",
      a: "Give it a name and each picked value goes in its own hidden input under that name, so new FormData(form).getAll(\"recipients\") returns them all. The form example reads them that way, checks that at least one is picked and moves focus to the field when none is.",
    },
    {
      q: "Why not use react-select?",
      a: "react-select comes with its own markup and styles, which you restyle through its styles or classNames props to look like shadcn/ui. This field is Tailwind classes on Base UI's Combobox, so it reads your theme's variables, and the npm packages it adds are @base-ui/react and lucide-react, which shadcn/ui's Base UI style already uses.",
    },
    {
      q: "Will the multi select match my theme?",
      a: "Yes. It reads shadcn/ui's input, ring, popover, accent, primary and destructive variables, so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
