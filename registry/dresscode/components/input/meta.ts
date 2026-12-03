import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "input",
  title: "Input",
  description:
    "shadcn/ui's Input on Base UI in eight real examples: sign-up fields with hints and errors, prefixes, suffixes and a character counter, a password with show and hide, a search with Ctrl K and clear, a file input for receipts, read-only and disabled fields, renaming in place and an invite field with its button inside.",
  keywords: ["shadcn input", "shadcn input component", "shadcn input group", "shadcn input with icon", "shadcn input error", "shadcn password input", "shadcn file input"],
  shadcn: { heading: "Shadcn Input", slug: "input", add: "input" },
  variants: [
    { id: "field-validation", title: "Label, hint and error", description: "Sign-up fields checked when you leave them, with the error replacing the hint, aria-invalid set and focus sent to the first mistake.", height: 480 },
    { id: "addons", title: "Prefix, suffix and a counter", description: "A product form with a character counter, a price between $ and USD, and a web address after its fixed start.", height: 440 },
    { id: "password", title: "Password with show and hide", description: "A new password with a show button inside the field, a strength meter and a checklist of rules read with the field.", height: 500 },
    { id: "search", title: "Search with Ctrl K and clear", description: "A help center search that Ctrl+K focuses, with a clear button once there's text, Escape to clear and a live count.", height: 480, layout: "top" },
    { id: "file", title: "File input", description: "Receipts attached with type=\"file\", limited to PDFs and images under 5 MB, listed with their sizes and a reason for any turned away.", height: 520 },
    { id: "read-only", title: "Read-only and disabled", description: "An editable name, a read-only ID you can select and copy, and a disabled email whose hint says who can change it.", height: 560 },
    { id: "inline-edit", title: "Rename in place", description: "Saved views renamed where they're listed: Enter or leaving saves, Escape cancels, and focus returns to the row.", height: 380 },
    { id: "invite", title: "Input with a button", description: "An invite field with its button inside, taking several addresses at once and keeping the bad ones with an error.", height: 460 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add input. It is Base UI's Input, a real <input> that takes every input attribute (type, name, placeholder, readOnly, disabled, accept for files) and styles aria-invalid as an error.",
      "Put it in a Field (npx shadcn@latest add field) with a FieldLabel, a FieldDescription and a FieldError for the label, hint and error. For icons, prefixes, suffixes or buttons inside the border, use InputGroup (npx shadcn@latest add input-group) with InputGroupInput and InputGroupAddon.",
    ],
    code: `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function EmailField() {
  return (
    <Field>
      <FieldLabel htmlFor="email">Work email</FieldLabel>
      <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" aria-describedby="email-hint" />
      <FieldDescription id="email-hint">We'll send a sign-in link.</FieldDescription>
    </Field>
  )
}`,
  },
  a11y: [
    "It is a native <input>, so it gets keyboard focus, typing, autofill and form submission without extra work; give it a <label htmlFor> (FieldLabel) or an aria-label.",
    "Tie hints and errors to it with aria-describedby, and set aria-invalid when the value is wrong; FieldError has role=\"alert\", so the error is read out as it appears.",
    "readOnly keeps the field focusable, selectable and in the form's data; disabled takes it out of the tab order and out of the data, so say why it's disabled in text nearby.",
    "Buttons inside an InputGroup (show password, clear, copy) are real buttons and need an aria-label; the addon's icons are decoration and should be aria-hidden.",
  ],
  faq: [
    { q: "How do I add an icon to a shadcn input?", a: "Use InputGroup: put InputGroupInput in it with an InputGroupAddon holding the icon. align=\"inline-start\" (the default) puts it before the text, \"inline-end\" after it." },
    { q: "How do I show an error on a shadcn input?", a: "Set aria-invalid on the input for the red border and ring, and put the message in a FieldError tied to the input with aria-describedby. Field's data-invalid colors the label too." },
    { q: "How do I make a password input with show and hide?", a: "Switch the input's type between \"password\" and \"text\" from a button in an InputGroupAddon. Give the button an aria-label that says what it will do and aria-pressed for its state." },
    { q: "Can the shadcn input be a file input?", a: "Yes. type=\"file\" works with accept and multiple, and the input's file: classes style the button. Read the files in onChange and clear the value afterwards so the same file can be picked again." },
    { q: "What's the difference between readOnly and disabled?", a: "A read-only field can still be focused, selected and copied, and its value is submitted. A disabled field is skipped by Tab and left out of the form data." },
    { q: "How do I put a button inside the input?", a: "Use InputGroup with an InputGroupAddon at align=\"inline-end\" holding an InputGroupButton, as the invite and password examples do. For a button outside the border, put an Input and a Button in a ButtonGroup." },
    { q: "Will the input match my theme?", a: "Yes. It reads shadcn/ui's variables (input, ring, destructive, radius), and every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
