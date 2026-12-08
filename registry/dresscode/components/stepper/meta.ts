import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "stepper",
  title: "Stepper",
  description:
    "Numbered steps for shadcn/ui, across the top or down the side, with done, current, loading and error states. Controlled or uncontrolled, linear or in any order, with arrow-key navigation. For checkouts, multi-step forms and onboarding.",
  keywords: ["shadcn stepper", "react stepper component", "tailwind stepper", "shadcn multi step form"],
  seo: { heading: "Shadcn Stepper" },
  variants: [
    { id: "horizontal", title: "Checkout", description: "Steps across the top with titles and descriptions; collapses to “Step 2 of 4” on phones.", height: 520 },
    { id: "vertical", title: "Onboarding checklist", description: "Steps down the side with the current step's form or action right under it.", height: 700 },
    { id: "form-wizard", title: "Form wizard", description: "Create an invoice in four steps, with checks per step and a review that links back to each one.", height: 650, layout: "top" },
    { id: "progress", title: "Progress bar", description: "A compact segmented bar with step labels under it, leading a short setup survey.", height: 480 },
    { id: "non-linear", title: "Any order", description: "Sections you can fill in any order, each marked done or with what to fix; publish unlocks when all are done.", height: 480 },
  ],
  usage: {
    notes: [
      "The install command above writes components/ui/stepper.tsx; it needs only lucide-react. Stepper is an ordered list that holds the current step, numbered from 1: value and onValueChange, or defaultValue. Each StepperItem takes its step and can be completed, disabled, loading (a spinner) or invalid (a warning sign); inside it, StepperTrigger is the button that opens the step and holds a StepperIndicator, a StepperTitle and an optional StepperDescription, and StepperSeparator draws the line to the next step, filled once this one is completed. orientation=\"vertical\" stacks the steps, and StepperContent shows a step's own content under it while that step is current.",
      "With linear, a later step opens only once every step before it is completed, so the steps you mark completed decide how far people can jump, and earlier steps always reopen. The stepper doesn't hold or check your form: keep the fields in your own state, check the current step when Continue is pressed, then mark it completed and move value on, as the form wizard does. useStepper() reads and sets the step from custom parts inside the Stepper.",
    ],
    code: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Stepper, StepperIndicator, StepperItem, StepperSeparator, StepperTitle, StepperTrigger } from "@/components/ui/stepper"

const STEPS = ["Account", "Profile", "Plan", "Review"]

export function SignupSteps() {
  const [step, setStep] = React.useState(1)
  const [done, setDone] = React.useState<number[]>([])
  // Check this step's fields before calling next(); stay put if something needs fixing.
  const next = () => {
    setDone((d) => (d.includes(step) ? d : [...d, step]))
    setStep(Math.min(step + 1, STEPS.length))
  }
  return (
    <div className="grid gap-6">
      <Stepper aria-label="Sign-up steps" value={step} onValueChange={setStep} linear>
        {STEPS.map((title, i) => (
          <StepperItem key={title} step={i + 1} completed={done.includes(i + 1)}>
            <StepperTrigger>
              <StepperIndicator />
              <StepperTitle>{title}</StepperTitle>
            </StepperTrigger>
            <StepperSeparator />
          </StepperItem>
        ))}
      </Stepper>
      {/* The fields for STEPS[step - 1] go here. */}
      <Button className="justify-self-end" onClick={next}>Continue</Button>
    </div>
  )
}`,
  },
  a11y: [
    "Stepper is an ordered list named \"Progress\" unless you pass aria-label or aria-labelledby, and the current step's button has aria-current=\"step\".",
    "The step buttons are one Tab stop on the current step: the arrow keys (left and right, or up and down when vertical, mirrored in right-to-left layouts) move between them and wrap around, Home and End jump to the first and last, and Enter or Space opens the focused step.",
    "Before each title a screen reader hears the step number and its state, such as \"Step 2, completed:\" or \"Step 3, needs attention:\", while the indicator circle and the lines are hidden from it.",
    "A step that is disabled, or that linear keeps closed, is a disabled button, so the arrow keys skip it; a loading step's button has aria-busy.",
    "The stepper doesn't announce a new step or move focus by itself: say the new step in a polite live region, as the checkout example does, and move focus where the person goes next, as the form wizard does with the first field that needs fixing.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a stepper component?",
      a: "Not among its own components. This one is built for shadcn/ui: it reads the same theme variables and installs with npx shadcn@latest add into components/ui/stepper.tsx, needing only lucide-react for its check, spinner and warning icons.",
    },
    {
      q: "How do I build a multi-step form with shadcn?",
      a: "Keep every field in one form and in your own state, show the current step's fields, and check them when Continue is pressed: if something is wrong, focus the first field that needs fixing; if not, mark the step completed and move to the next. The form wizard example does this for a four-step invoice, with a review step whose Edit buttons go back to each part.",
    },
    {
      q: "Can I use it with React Hook Form and Zod?",
      a: "Yes. The stepper holds no form state, so any form library works: validate the current step's fields when Continue is pressed, for example with React Hook Form's trigger() on those fields, and set completed and value only when they pass. The examples use plain React state to keep the code short.",
    },
    {
      q: "How do I stop people skipping ahead?",
      a: "Set linear on Stepper. A later step then opens only when every step before it is completed, earlier steps always reopen, and the steps that can't open yet are disabled buttons. The checkout, onboarding, form wizard and progress bar examples use it; the any-order example leaves it off.",
    },
    {
      q: "Can the stepper be vertical?",
      a: "Yes. orientation=\"vertical\" stacks the steps with the line running down between them, and StepperContent puts the current step's form or action right under its title, as in the onboarding checklist.",
    },
    {
      q: "How do I show an error or a saving state on a step?",
      a: "Set invalid on a StepperItem for a warning sign in the destructive color, or loading for a spinner while it saves; screen readers hear \"needs attention\" or \"in progress\" with the step number. The any-order example marks each section that has something to fix.",
    },
    {
      q: "Will the stepper match my theme?",
      a: "Yes. It reads only shadcn/ui's variables: primary for done and current steps, border and muted-foreground for the rest, destructive for errors and ring for focus. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
