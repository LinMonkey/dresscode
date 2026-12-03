import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "card",
  title: "Card",
  description:
    "shadcn/ui's Card in eight real examples: KPI cards with a trend badge, product cards with photos, a sign-in card, notification settings with switches, a team list with roles, a pricing card that adds up seats, a header action menu and small cards for plan usage.",
  keywords: ["shadcn card", "shadcn card example", "shadcn stats card", "shadcn login card", "shadcn pricing card", "shadcn product card", "shadcn card action"],
  shadcn: { heading: "Shadcn Card", slug: "card", add: "card" },
  variants: [
    { id: "stats", title: "KPI cards", description: "Three dashboard numbers, each with its label, a trend badge in CardAction and a footer with what it's compared against.", height: 520 },
    { id: "product", title: "Product cards", description: "A shop grid with a fixed-ratio photo, a save button on it, a sale price and Add to bag that confirms.", height: 600 },
    { id: "login", title: "Sign-in card", description: "Email and password with errors tied to their fields, Sign up in the header's corner and two ways in.", height: 490 },
    { id: "notifications", title: "Notification settings", description: "One switch per alert with a line of help, and a footer whose Save and Reset wake up only after a change.", height: 530 },
    { id: "team", title: "Team members", description: "Members with avatars and a role select each, seats left in the header and an invite form in the footer.", height: 450 },
    { id: "pricing", title: "Pricing card with seats", description: "A seat stepper and a yearly switch work out the price; the discount badge sits in CardAction.", height: 490 },
    { id: "header-action", title: "Card with a header action", description: "Recent invoices with a menu button in CardAction that filters the list, and a link in the footer.", height: 440 },
    { id: "small", title: "Small cards", description: "size=\"sm\" cards for plan usage: tighter padding and title, a meter each, a footer only where it's needed.", height: 470 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add card. Card is the frame; CardHeader holds CardTitle and CardDescription, CardAction puts a button or badge in the header's top-right corner, CardContent takes the body and CardFooter a muted strip with a top border for the actions.",
      "size=\"sm\" tightens the padding and gaps from 16px to 12px and makes the title smaller. An <img> as the card's first child loses the top padding and gets rounded corners; for any other picture, add pt-0 to the Card yourself, as the product example does.",
    ],
    code: `import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export function InvoiceCard() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Invoice #2041</CardTitle>
        <CardDescription>Harbor & Pine Co., due Dec 14</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">Edit</Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-medium">$1,020.00</p>
      </CardContent>
      <CardFooter>
        <Button className="w-full">Send invoice</Button>
      </CardFooter>
    </Card>
  )
}`,
  },
  a11y: [
    "Card and its parts are plain <div>s with no role, so a card is read as its contents; CardTitle is a div too, so put an <h2> or <h3> inside it when the card starts a section of the page.",
    "A card with a button and a link inside shouldn't also be clickable as a whole; let the real controls do the work, as the product cards do.",
    "Icon-only buttons in CardAction need an aria-label (\"Invoice options\", \"Save Wool overshirt\"), and a toggle like save needs aria-pressed.",
    "Numbers that change after an action, such as a price or a count, belong in an aria-live region, as in the pricing and notification examples.",
  ],
  faq: [
    { q: "What is CardAction in shadcn/ui?", a: "A slot in CardHeader for a button, menu or badge. When it is there, the header becomes a two-column grid and CardAction sits top-right beside the title and description, as in the stats and header-action examples." },
    { q: "How do I make a smaller shadcn card?", a: "Pass size=\"sm\" to Card. It sets the card's spacing variable to 12px instead of 16px, so the padding and the gaps shrink together, and the title drops to text-sm." },
    { q: "How do I put an image at the top of a card?", a: "Make the <img> the Card's first child: the card then drops its top padding and rounds the image's top corners. For a div, a carousel or a placeholder, add pt-0 to the Card; its overflow-hidden rounds the corners." },
    { q: "How do I make cards the same height in a grid?", a: "Put them in a CSS grid: grid items stretch to the row's height by default. Add mt-auto to CardFooter so the buttons line up at the bottom, as the product cards do." },
    { q: "How do I make the whole card clickable?", a: "Put a link in the title and stretch it over the card with an after:absolute after:inset-0 pseudo-element (and relative on the Card). Don't wrap a card that has its own buttons in a link: nested interactive elements are invalid." },
    { q: "Will the card match my theme?", a: "Yes. It uses your --card, --card-foreground, --muted and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
