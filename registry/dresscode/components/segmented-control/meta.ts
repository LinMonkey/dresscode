import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "segmented-control",
  title: "Segmented control",
  description:
    "A segmented control for shadcn/ui on Base UI's RadioGroup: one choice out of a few, side by side, with a thumb that slides to the chosen segment, arrow keys, three sizes and form posting. 7 real examples: grid or list, monthly or yearly pricing, a chart's date range, icon-only toolbar buttons, filters with counts, delivery options in a form, and the sizes.",
  keywords: ["shadcn segmented control", "react segmented control", "segmented button", "toggle button group", "pricing toggle monthly yearly", "view switcher"],
  seo: { heading: "Shadcn Segmented Control" },
  variants: [
    {
      id: "view",
      title: "Grid or list",
      description: "A Grid and List switch above a product list, with icons and labels.",
      height: 420,
      narrowHeight: 560,
    },
    {
      id: "billing",
      title: "Monthly or yearly pricing",
      description: "A large control with a 2 months free badge on Yearly; the plan prices and billing notes follow it.",
      height: 440,
      narrowHeight: 860,
    },
    {
      id: "range",
      title: "Chart date range",
      description: "7 days, 30 days or 12 months in a chart card's header; the bars and the total change with it.",
      height: 400,
      narrowHeight: 440,
    },
    {
      id: "toolbar",
      title: "Icon-only toolbar",
      description: "Text style and alignment in an editor toolbar, each icon segment with a name for screen readers and a tooltip.",
      height: 310,
      narrowHeight: 280,
    },
    {
      id: "counts",
      title: "Filters with counts",
      description: "All, Unread and Flagged with a count on each, filtering a list of messages below.",
      height: 450,
    },
    {
      id: "form",
      title: "In a form",
      description: "Delivery options posted with the form under a name, with the note and the total following the choice.",
      height: 400,
      narrowHeight: 360,
    },
    {
      id: "sizes",
      title: "Sizes, full width and disabled",
      description: "Small, default and large, then a full-width control with one segment that can't be chosen.",
      height: 340,
      narrowHeight: 360,
    },
  ],
  usage: {
    code: `import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

export function BillingPeriod() {
  const [billing, setBilling] = React.useState("yearly")
  return (
    <SegmentedControl value={billing} onValueChange={setBilling} aria-label="Billing period">
      <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
      <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
    </SegmentedControl>
  )
}`,
    notes: [
      "Install it with the shadcn CLI and it lands in components/ui/segmented-control.tsx, next to your other shadcn/ui components. It needs @base-ui/react, which shadcn/ui's Base UI components already use.",
      "It takes RadioGroup's props: value and onValueChange, or defaultValue; name and required for forms; disabled for the whole control. Each SegmentedControlItem takes a value and can be disabled on its own.",
      'Segments share the width equally, sized by the widest one. Pass className="w-full" to stretch the control across its container; size is "sm", "default" or "lg".',
      "Give the control a name with aria-label, or aria-labelledby pointing at a visible label. Icon-only segments need their own aria-label.",
    ],
  },
  a11y: [
    "It is a radio group: Tab moves to the chosen segment, and the arrow keys move to the next or previous one and choose it, wrapping around at the ends.",
    "Each segment is a radio with its checked state, so screen readers say which one is chosen and how many there are.",
    "Icon-only segments carry an aria-label, and the tooltip repeats it for people using a mouse.",
    "Counts and badges inside a segment are read as part of its name, so keep them short.",
    "Disabled segments are skipped by the arrow keys and can't be clicked.",
    "The thumb slides over 200 milliseconds, and jumps at once when reduced motion is turned on.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a segmented control?",
      a: "No. shadcn/ui has Tabs and Toggle Group, which can look similar. This SegmentedControl is built on Base UI's RadioGroup, uses shadcn/ui's theme colors, and installs with the same CLI into components/ui/segmented-control.tsx.",
    },
    {
      q: "Segmented control, tabs or toggle group: which one?",
      a: "Use tabs when each choice shows its own panel of content. Use a toggle group when several options can be on at once, like bold and italic. Use a segmented control when exactly one value is chosen, like a view, a period or a filter, and the page around it changes.",
    },
    {
      q: "How does the sliding thumb work?",
      a: "Before the page is interactive, the chosen segment draws its own background, so there is no flash. Once it is interactive, one thumb element measures the chosen segment and moves to it with a CSS transition. It follows changes from clicks, keys and a controlled value, and resizes with the segments.",
    },
    {
      q: "Can I use it in a form?",
      a: "Yes. Pass a name and the chosen value is posted with the form like a radio input. Point aria-labelledby at your field label so the group is named.",
    },
    {
      q: "How do I make a monthly and yearly pricing toggle?",
      a: "Keep the period in state, pass it as value, and read it where you show the prices. A Badge inside the Yearly segment can carry the saving; the billing example does exactly that.",
    },
    {
      q: "Can the segments have icons only?",
      a: "Yes. Put the icon inside the item and give the item an aria-label. Wrapping each item in a Tooltip, as the toolbar example does, shows the same name on hover.",
    },
  ],
}

export default meta
