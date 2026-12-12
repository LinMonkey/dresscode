import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "number-input",
  title: "Number input",
  description:
    "A number input for shadcn/ui on Base UI's NumberField: minus and plus buttons or small chevrons, arrow keys with Shift and Alt steps, min and max, and Intl formatting for currency, percent and units, while the value stays a plain number. 7 real examples: cart quantities, a price in four currencies, a percent discount, parcel sizes in cm or inches, drag-to-change labels, validation in a form and compact inputs in a table.",
  keywords: ["shadcn number input", "shadcn number field", "react number input", "number input with buttons", "currency input", "quantity stepper"],
  seo: { heading: "Shadcn Number Input" },
  variants: [
    {
      id: "cart",
      title: "Cart quantities",
      description: "Minus and plus either side of the number, from 1 up to the stock left; the line totals and the subtotal follow.",
      height: 440,
      narrowHeight: 520,
    },
    {
      id: "currency",
      title: "Price in a currency",
      description: "One price field that writes dollars, euros, pounds or yen as the store's currency changes, saved as a plain number.",
      height: 390,
    },
    {
      id: "percent",
      title: "Percent discount",
      description: "A 15% discount stored as 0.15, one percent per step and ten with Shift, with the sale prices worked out below.",
      height: 420,
    },
    {
      id: "units",
      title: "Units: cm, kg, inches and pounds",
      description: "A parcel's size and weight with the unit in the field; switching to inches and pounds converts what's shown, not what's saved.",
      height: 450,
    },
    {
      id: "scrub",
      title: "Drag a label to change it",
      description: "A properties panel where each short label is a scrub area: drag it sideways and the shape follows.",
      height: 400,
      narrowHeight: 560,
    },
    {
      id: "form",
      title: "Validation in a form",
      description: "Guests from 1 to 8 with a reason when someone types 10, and a high chair count checked against the guests.",
      height: 470,
    },
    { id: "table", title: "Compact in a table", description: "Small inputs in table cells for stock and reorder points; a row turns Low as you type.", height: 330 },
  ],
  usage: {
    notes: [
      "NumberInput holds the field's state: value and onValueChange (or defaultValue), min, max, step, and format, which takes Intl.NumberFormat's options. The value is a number, or null when the field is empty; with style \"percent\" it's a fraction, so 15% is 0.15. Pass locale when the server and the browser could differ, so the first render matches.",
      "Inside it, NumberInputGroup is the box and NumberInputField the text box. Put NumberInputDecrement and NumberInputIncrement either side, or NumberInputStepper at the end for small up and down chevrons, or neither. Wrap a label in NumberInputScrubArea to change the value by dragging it. With a name, a hidden input posts the value with the form.",
    ],
    code: `import {
  NumberInput,
  NumberInputDecrement,
  NumberInputField,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input"
import { Label } from "@/components/ui/label"

const [quantity, setQuantity] = useState<number | null>(1)

<NumberInput id="quantity" value={quantity} onValueChange={setQuantity} min={1} max={10}>
  <Label htmlFor="quantity">Quantity</Label>
  <NumberInputGroup>
    <NumberInputDecrement />
    <NumberInputField className="text-center" />
    <NumberInputIncrement />
  </NumberInputGroup>
</NumberInput>

// A price: the field shows $1,280.00, the value is 1280
<NumberInput defaultValue={1280} format={{ style: "currency", currency: "USD" }} locale="en-US">
  ...
</NumberInput>`,
  },
  a11y: [
    "The text box is a normal input with aria-roledescription=\"Number field\", labelled by your Label's htmlFor (pass the same id to NumberInput) or by our Form's FormLabel.",
    "ArrowUp and ArrowDown change the value by step; with Shift by largeStep (10 by default) and with Alt by smallStep (0.1 by default). Home and End jump to min and max when they're set.",
    "Typing is kept to digits and the signs, separators and symbols of the format; the text is formatted again when the field loses focus, and clamped to min and max unless allowOutOfRange is set.",
    'The minus and plus buttons are named "Decrease" and "Increase" (pass aria-label to say what they change), repeat while held, and stay out of the tab order, since the arrow keys do the same. At min or max the matching button is disabled.',
    "Inside a FormField, a failed check sets aria-invalid on the text box, turns the box red and reads the FormMessage with the field.",
    'On phones the field asks for the number keypad (inputmode="numeric"); on iPhone it asks for the decimal pad, or the full keyboard when min allows negative numbers, since the number pad there has no minus key.',
  ],
  faq: [
    {
      q: "Does shadcn/ui have a number input?",
      a: "No. shadcn/ui's Input takes type=\"number\", but there is no number field with buttons, steps or formatting. This one is built on Base UI's NumberField and installs into components/ui/number-input.tsx; it reads only shadcn/ui's theme variables, so it wears whatever theme you use.",
    },
    {
      q: 'Why not use <input type="number">?',
      a: "A native number input can't show a currency sign, a percent or grouping like 1,280, and its spinner arrows look different in each browser. This field shows the number formatted, takes typing in any of those forms, and still gives you a plain number. Its hidden input checks min, max, step and required the way a native one does.",
    },
    {
      q: "How do I format currency, percent or units?",
      a: 'Pass Intl.NumberFormat\'s options to format: { style: "currency", currency: "EUR" }, { style: "percent" } or { style: "unit", unit: "kilogram" }, and a locale if you want a fixed one. The value never changes form: 1280 for a price, 0.15 for 15%.',
    },
    {
      q: "How do I validate min and max in a form?",
      a: 'Put it in our Form\'s FormField with a name. min, max and required are checked on submit, and FormMessage match="rangeOverflow" (or rangeUnderflow, valueMissing) shows your words for each. Add allowOutOfRange if people should see why a typed number is too big, instead of having it changed to the max.',
    },
    {
      q: "What is scrubbing?",
      a: "Changing a number by dragging, as in design tools: wrap a label in NumberInputScrubArea and dragging it sideways moves the value one step every couple of pixels, with Shift and Alt for bigger and smaller steps. The pointer is hidden while dragging so it can go past the edge of the screen; Safari shows its own pointer instead.",
    },
    {
      q: "Can I use it with react-hook-form?",
      a: "Yes. It's a controlled input: inside a Controller, pass field.value to value and field.onChange to onValueChange. The value it reports is a number or null, so your schema can check a number rather than a string.",
    },
  ],
}

export default meta
