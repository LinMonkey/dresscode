import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "tag-input",
  title: "Tag input",
  description:
    "A tag input for shadcn/ui: Enter or a comma turns text into a tag, a pasted list becomes many, Backspace reaches back to the last one, and each tag is a Badge with its own remove button. Validation, a limit, duplicates refused, optional suggestions and form posting are built in. 7 real examples: post tags, email recipients, skills with suggestions, a pasted list of ZIP codes, a limit of five, colored labels and keywords in a form.",
  keywords: ["shadcn tag input", "shadcn tags input", "shadcn chips input", "react tag input", "react tags input", "email chips input"],
  seo: { heading: "Shadcn Tag Input", title: "Shadcn Tag Input & Chips" },
  variants: [
    {
      id: "article",
      title: "Post tags",
      description: "Tags on a journal post, made lowercase and without a leading #; adding one that's already there flashes it instead.",
      height: 400,
    },
    {
      id: "emails",
      title: "Email recipients",
      description: 'Only addresses get in, with a reason under the field when one doesn\'t; "Ben <ben@hollis.co>" keeps just the address.',
      height: 440,
      narrowHeight: 480,
    },
    {
      id: "suggestions",
      title: "Skills with suggestions",
      description: "A list of matching skills opens as you type; pick one with the keyboard or the mouse, or type your own.",
      height: 400,
      layout: "top",
    },
    {
      id: "paste",
      title: "Paste a list",
      description: "A pasted column of ZIP codes becomes one tag each; the ones that aren't five digits are skipped and counted.",
      height: 470,
      narrowHeight: 520,
    },
    { id: "max", title: "Limit of five", description: "max stops the sixth with a message, and the counter beside the label shows how many fit.", height: 340 },
    { id: "labels", title: "Colored labels", description: "Issue labels that take one of the theme's chart colors from their name, drawn with renderTag.", height: 360 },
    {
      id: "form",
      title: "In a form",
      description: "Each tag is posted as its own hidden input, read back with FormData.getAll, and the form asks for at least three.",
      height: 420,
    },
  ],
  usage: {
    notes: [
      "TagInput is the whole field: value and onValueChange (or defaultValue) hold a string[], and the other props go to the text field inside, so id, placeholder, inputMode and aria-describedby work as on an Input. transform cleans each tag (it trims by default), validate returns a message to refuse one, max caps the count, and allowDuplicates lets repeats in (case is ignored when comparing).",
      "suggestions turns on a list of matches as people type, on Base UI's Autocomplete. renderTag draws each tag yourself, usually as a TagInputTag with your own classes or content; the remove button and its keys keep working. With name, each tag is posted with the form as its own hidden input.",
    ],
    code: `import { TagInput } from "@/components/ui/tag-input"
import { Label } from "@/components/ui/label"

const [tags, setTags] = useState(["linen", "care"])

<Label htmlFor="tags">Tags</Label>
<TagInput id="tags" value={tags} onValueChange={setTags} placeholder="Add a tag" />

// Emails only, posted with the form as "to"
<TagInput
  name="to"
  validate={(text) => (text.includes("@") ? null : \`\${text} isn't an email address.\`)}
/>`,
  },
  a11y: [
    'The text field is a normal input labelled by your Label (pass id). The tags are a list named by tagsLabel ("Tags" by default), so screen readers say how many there are.',
    "Enter or a delimiter (a comma by default) adds the text as a tag. A refused tag stays in the field, the field is marked aria-invalid and the reason appears under it, linked with aria-describedby.",
    "With the field empty, Backspace or ArrowLeft moves to the last tag's remove button. There, ArrowLeft and ArrowRight move between tags, Backspace or Delete removes one and focus moves to the tag before it, and ArrowRight past the last tag, or typing a letter, goes back to the field.",
    'The remove buttons are named "Remove" and the tag (removeLabel changes it) and stay out of the Tab order, so Tab goes from the field to the next control in one step.',
    'Adding, removing and refusing are read out in a polite live region, such as "Added linen. 3 in all." or "Removed care. 2 left."; pass messages to change or translate the words.',
    "With suggestions, the field follows the WAI-ARIA combobox pattern from Base UI: ArrowDown and ArrowUp move through the list, Enter adds the highlighted one and Escape closes it.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a tag input?",
      a: "No. shadcn/ui has Input and Badge but no field that turns text into tags. This one is built from them for shadcn/ui and installs into components/ui/tag-input.tsx; it reads only the theme's variables, so it wears whatever theme you use.",
    },
    {
      q: "Tag input or multi select: which do I need?",
      a: "A tag input is for free text people make up, like keywords, email addresses or labels. A multi select is for picking several options from a list you already have, like countries or teammates. If people may only choose from your list, use the Multi select component on this site; if they can type anything, use this.",
    },
    {
      q: "How do I validate tags, like email addresses?",
      a: "Pass validate: it gets the cleaned text and the tags so far, and returns a message to refuse it or nothing to accept it. The text stays in the field and the message shows under it, so the person can fix a typo instead of typing it again.",
    },
    {
      q: "How do I send the tags with a form?",
      a: "Give TagInput a name. Each tag becomes its own hidden input with that name, so new FormData(form).getAll(name) returns the array, and a plain form post sends name=a&name=b like a multiple select.",
    },
    {
      q: "Can it suggest tags as people type?",
      a: "Yes: pass suggestions, an array of strings. A list of the ones that match the text opens below the field, without the tags already added, and people can still type something that isn't in it.",
    },
    {
      q: "What happens when someone pastes a list?",
      a: "Text with commas, semicolons, tabs or new lines is split into one tag per piece, so a column copied from a spreadsheet arrives as tags. Each piece goes through transform and validate; refused ones are skipped and counted under the field. Set pasteSplit to your own pattern, or to false to keep pasted text whole.",
    },
  ],
}

export default meta
