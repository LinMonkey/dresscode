import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "alert",
  title: "Alert",
  description:
    "shadcn/ui's Alert in seven real examples: an error summary above a form, alerts with an action button, a notice you can dismiss, a failed payment with retry, an import that reports its progress, an offline banner and an alert with steps, a code value and links.",
  keywords: ["shadcn alert", "shadcn alert variants", "shadcn alert success", "shadcn alert dismissible", "shadcn alert with button", "shadcn alert destructive"],
  shadcn: { heading: "Shadcn Alert", slug: "alert", add: "alert" },
  variants: [
    {
      id: "form-errors",
      title: "Error summary above a form",
      description: "Submitting with mistakes lists them in a destructive alert; each one is a link that moves focus to its field.",
      height: 520,
    },
    {
      id: "actions",
      title: "With an action button",
      description: "A trial notice with Upgrade and an update notice with Reload, pinned to the corner with AlertAction.",
      height: 300,
      narrowHeight: 330,
    },
    {
      id: "dismiss",
      title: "Dismissible notice",
      description: "A maintenance notice with a labelled close button; focus moves to the button that brings it back.",
      height: 330,
      narrowHeight: 340,
    },
    {
      id: "payment",
      title: "Failed payment with retry",
      description: "A destructive alert on a billing card that says what happened and what's next; Retry fails once, then succeeds.",
      height: 460,
    },
    {
      id: "import",
      title: "Progress that updates",
      description: "One alert follows a CSV import from ready to progress to the result, with a link to the skipped rows.",
      height: 300,
    },
    { id: "offline", title: "Offline banner", description: "A full-width alert across the top of a document when the browser goes offline, with a switch to try it.", height: 340 },
    {
      id: "steps",
      title: "Steps, a value to copy and links",
      description: "A domain that isn't verified yet: numbered steps, the DNS record with a copy button and a check that turns into a confirmation.",
      height: 420,
    },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add alert. An Alert holds an optional icon, an AlertTitle and an AlertDescription; put the icon first and the stock grid places it beside the text. variant is default or destructive. AlertAction pins a button or a close icon to the top-right corner and pads the text so it doesn't run under it.",
      'The stock Alert has role="alert", which screen readers read out at once. For a notice that isn\'t urgent, pass role="status" and it replaces the stock role. For success or warning colors, add your own keys to alertVariants in components/ui/alert.tsx.',
    ],
    code: `import { CircleAlert } from "lucide-react"

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export function PaymentFailed() {
  return (
    <Alert variant="destructive">
      <CircleAlert />
      <AlertTitle>Your payment didn&apos;t go through</AlertTitle>
      <AlertDescription>We&apos;ll try the card again on Dec 4.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="outline">
          Update card
        </Button>
      </AlertAction>
    </Alert>
  )
}`,
  },
  a11y: [
    'The stock Alert is a <div> with role="alert", so screen readers read it as soon as it appears or its text changes, cutting off whatever they were reading.',
    'Pass role="status" for news that can wait (a maintenance notice, a finished import); it is read when the screen reader is free. A live region works best when it is already on the page and only its text changes, as in the import and steps examples.',
    "An alert doesn't take focus. For an error summary, give it tabIndex={-1} and focus it after a failed submit, and make each error a link to its field, as the form errors example does.",
    'Let the title carry the meaning ("Payment failed"), not the red of the destructive variant or the icon; lucide icons are hidden from screen readers.',
    "Buttons in AlertAction are ordinary Tab stops. A close button that is only an icon needs an aria-label, and focus should move somewhere sensible once the alert is gone.",
  ],
  faq: [
    {
      q: "How do I make a success or warning alert in shadcn?",
      a: "The stock Alert has two variants, default and destructive. Add keys such as success and warning to alertVariants in components/ui/alert.tsx with your own colors, or pass a className for a one-off. Keep a title that says it in words.",
    },
    {
      q: "How do I make a dismissible alert?",
      a: 'Put a ghost icon Button (size="icon-xs", aria-label="Dismiss") in AlertAction and hide the alert from state when it is pressed. Move focus to a nearby control afterwards, and save the choice if the alert shouldn\'t come back.',
    },
    {
      q: "How do I add a button to a shadcn alert?",
      a: 'Wrap it in AlertAction, which pins it to the top-right corner and adds right padding (pr-18) to the alert. A longer label needs more room: pass className="has-data-[slot=alert-action]:pr-28". For several buttons, put them under the text inside AlertDescription instead.',
    },
    {
      q: "Should I use role alert or role status?",
      a: 'Use the stock role="alert" only for something the user must know now, such as a failed save or going offline. For everything else pass role="status", which waits for the screen reader to finish speaking.',
    },
    {
      q: "What's the difference between Alert, toast and Alert Dialog?",
      a: "An Alert sits in the page and stays until the problem is gone. A toast (Sonner) shows for a few seconds in a corner and confirms something that just happened. An Alert Dialog blocks the page until the user answers a question.",
    },
    {
      q: "Can I put a list or links inside an alert?",
      a: "Yes. AlertDescription underlines links and spaces paragraphs, and lists, code and buttons work inside it as in any div. The steps example has a numbered list, a value with a copy button and a link.",
    },
    {
      q: "Will the alert match my theme?",
      a: "Yes. It uses your --card, --card-foreground, --muted-foreground, --destructive, --border and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
