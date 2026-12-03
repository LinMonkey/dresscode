import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "accordion",
  title: "Accordion",
  description:
    "shadcn/ui's Accordion on Base UI in seven real examples: a shipping FAQ that the browser's find can open, one or several open at once, expand all and collapse all, settings with a summary in each header, a security checkup with icons and badges, shop filters and a one-page checkout.",
  keywords: ["shadcn accordion", "shadcn accordion example", "shadcn accordion multiple", "shadcn accordion expand all", "shadcn faq accordion", "shadcn accordion controlled"],
  shadcn: { heading: "Shadcn Accordion", slug: "accordion", add: "accordion" },
  variants: [
    { id: "faq", title: "FAQ that find can open", description: "Shipping and returns answers, one open at a time; hiddenUntilFound lets Ctrl+F search the closed ones and open the match.", height: 440 },
    { id: "multiple", title: "One open or several", description: "A course outline with a switch for `multiple`; turning it off keeps only the week opened last.", height: 480 },
    { id: "expand-all", title: "Expand all and collapse all", description: "A project brief whose controlled value is set to every section or to none, with a count of open sections.", height: 600 },
    { id: "settings", title: "Settings with a summary in each header", description: "Checkout settings with form fields inside; each trigger shows its section's current state in one line.", height: 550 },
    { id: "security", title: "Icons, badges and a disabled item", description: "A security checkup that reads as a report before you open anything; Passkeys is disabled.", height: 410 },
    { id: "filters", title: "Shop filters in a sidebar", description: "Category, price and size groups with active counts in their triggers, Clear all, and a live result count.", height: 480 },
    { id: "checkout", title: "One-page checkout in steps", description: "Continue checks a step, opens the next and moves focus to it; steps not reached yet are disabled.", height: 400 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add accordion. Accordion holds the open items, each AccordionItem has a value, and AccordionTrigger and AccordionContent are its header button and its panel. One item opens at a time by default; add multiple to allow several.",
      "The value is always an array, even with one item open: defaultValue={[\"shipping\"]}, or value and onValueChange to control it (for Expand all, a stepper, or a URL). disabled on an AccordionItem turns one off, and hiddenUntilFound keeps closed panels findable with the browser's find.",
    ],
    code: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function ShippingFaq() {
  return (
    <Accordion defaultValue={["time"]} hiddenUntilFound>
      <AccordionItem value="time">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>3 to 5 working days, or next day with express.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return something?</AccordionTrigger>
        <AccordionContent>Yes, within 30 days of delivery.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}`,
  },
  a11y: [
    "Each trigger is a <button> inside an <h3>, with aria-expanded, and aria-controls pointing at its panel while it is open; each open panel is a region labelled by its trigger.",
    "Tab moves from trigger to trigger and into open panels, and Enter or Space opens and closes one. Base UI follows the updated APG pattern, so the arrow keys don't move between triggers.",
    "A disabled item's trigger is a disabled <button>: Tab skips it and it can't be opened, so say why somewhere visible, as the security example's badge does.",
    "Whatever you put in a trigger becomes the button's name, so keep it short; mark decorative icons aria-hidden and give meaningful ones a label.",
    "Closed panels are removed from the page unless you add keepMounted or hiddenUntilFound; with hiddenUntilFound, the browser's find and search engines can still reach their text.",
  ],
  faq: [
    { q: "How do I allow more than one open item in a shadcn accordion?", a: "Add multiple to Accordion. Without it one item opens at a time and opening another closes the first. Radix's version used type=\"multiple\" instead." },
    { q: "How do I open an accordion item by default?", a: "Pass its value in an array: defaultValue={[\"shipping\"]}. With Base UI the value is always an array, even when only one item can be open." },
    { q: "How do I add Expand all and Collapse all?", a: "Make the accordion controlled and multiple: keep the open values in state, pass value and onValueChange, and have the buttons set the state to every item's value or to []." },
    { q: "Can I put form fields inside an accordion?", a: "Yes. A closed panel unmounts, so keep the field values in state above the Accordion (as the settings example does) or add keepMounted to AccordionContent so uncontrolled inputs keep what was typed." },
    { q: "Is accordion content indexed by Google when it's closed?", a: "Not by default, because closed panels aren't in the HTML. Add hiddenUntilFound to the Accordion: closed panels then stay in the page with hidden=\"until-found\", so crawlers and the browser's find can reach them." },
    { q: "How do I disable one accordion item?", a: "Put disabled on that AccordionItem: its trigger becomes a disabled button that won't open, and disabled on Accordion turns them all off. The stock trigger only dims on aria-disabled, so add disabled:opacity-50 to its className, as the security example does." },
    { q: "Will the accordion match my theme?", a: "Yes. It uses your --border, --foreground, --muted-foreground and --ring, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
