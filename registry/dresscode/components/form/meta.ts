import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "form",
  title: "Form",
  description:
    "A shadcn/ui Form on Base UI's Form, Field and Fieldset in seven real examples: a sign-up form with its own messages, server errors after submit, validation on blur or as you type, an async username check, a settings form with every kind of control, a two-column checkout with a pending state and password confirmation.",
  keywords: ["shadcn form", "shadcn form validation", "shadcn form example", "shadcn form without react-hook-form", "base ui form", "shadcn form server errors"],
  shadcn: { heading: "Shadcn Form", slug: "form" },
  variants: [
    { id: "sign-up", title: "Sign-up with native rules", description: "required, type=\"email\", minLength and pattern do the checking, and a FormMessage with match gives each rule its own words.", height: 560 },
    { id: "server-errors", title: "Errors from the server", description: "After a submit, the server's { field: message } object goes to Form's errors prop and lands under each field.", height: 440 },
    { id: "validation-modes", title: "Validate on blur or as you type", description: "The email waits until you leave the field, the VAT number checks every keystroke, the website waits for the submit.", height: 540 },
    { id: "async-username", title: "Async username check", description: "A debounced async validate asks the server if a username is free, with a Checking status and a re-check on submit.", height: 360 },
    { id: "settings", title: "Switch, Select, RadioGroup and Checkbox", description: "A settings form with every kind of control in a FormField; Save shows the object onFormSubmit receives.", height: 680 },
    { id: "checkout", title: "Fieldsets in two columns", description: "Contact and Shipping address as fieldsets with legends, pairs of fields that stack on phones, and every field locked while it saves.", height: 620 },
    { id: "password", title: "Password confirmation", description: "Cross-field rules: Confirm must match New password, which must differ from the current one, and re-checks when it changes.", height: 500 },
  ],
  usage: {
    notes: [
      "shadcn/ui's old form component (react-hook-form with zod) isn't in its Base UI registry. This one is built on Base UI's own Form, Field and Fieldset, so it needs no extra packages: the install command above writes components/ui/form.tsx. Put any control (Input, Select, Checkbox, Switch, RadioGroup...) in a FormField with a name; the label, description and message are wired to it, and it gets aria-invalid when it fails.",
      "Native rules (required, type=\"email\", minLength, pattern) work as they are, validate={(value, values) => ...} adds your own (async too), and validationMode picks when to check. onFormSubmit gets the values as an object and only runs when every field passes. Server errors go back in through Form's errors prop. With react-hook-form, pass invalid={!!errors.email} to FormField and the message to <FormMessage match={!!errors.email}>.",
    ],
    code: `"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormActions,
  FormDescription,
  FormField,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

export function InviteForm({ onInvite }: { onInvite: (email: string) => void }) {
  return (
    <Form onFormSubmit={(values) => onInvite(String(values.email))}>
      <FormField name="email">
        <FormLabel>Email</FormLabel>
        <Input type="email" required />
        <FormDescription>We'll send the invite here.</FormDescription>
        <FormMessage match="valueMissing">Enter an email.</FormMessage>
        <FormMessage match="typeMismatch">That isn't an email address.</FormMessage>
      </FormField>
      <FormActions>
        <Button type="submit">Send invite</Button>
      </FormActions>
    </Form>
  )
}`,
  },
  a11y: [
    "FormLabel is tied to its field's control, and FormDescription and a shown FormMessage are added to the control's aria-describedby, so a screen reader reads the hint and the error with the field.",
    "A field that fails gets aria-invalid=\"true\" on its control (the theme's destructive ring comes from that), and FormMessage has role=\"alert\", so the error is announced when it appears.",
    "On a submit that fails, focus moves to the first invalid field; the same happens when server errors arrive through the errors prop.",
    "FormFieldset renders a <fieldset> labelled by its FormLegend (aria-labelledby), so a screen reader names the group, such as \"Shipping address\"; a disabled FormFieldset disables every field inside.",
  ],
  faq: [
    { q: "Where is the shadcn form component for Base UI?", a: "shadcn/ui's form component was a wrapper around react-hook-form and zod, and it isn't in the Base UI registry. Base UI has its own Form, Field and Fieldset with validation built in; this Form is the shadcn-style wrapper around them." },
    { q: "Do I need react-hook-form or zod?", a: "No. Native rules, a validate function per field, server errors and the submitted values are all built in, so the form installs with no extra packages. You can still validate with zod inside onFormSubmit and pass what fails to the errors prop." },
    { q: "Can I use it with react-hook-form?", a: "Yes. Keep react-hook-form in charge of the state, pass invalid={!!errors.email} to FormField so the control gets aria-invalid, and render the message with <FormMessage match={!!errors.email}>{errors.email?.message}</FormMessage>; match={true} shows it whatever the field's own validity says." },
    { q: "How do I show server-side errors in a shadcn form?", a: "Keep them in state and pass them to Form: errors={{ email: \"That email already has an account\" }}. Each message shows in that field's FormMessage, focus goes to the first one, and editing the field clears it." },
    { q: "How do I validate on blur instead of on submit?", a: "Set validationMode=\"onBlur\" on the FormField, or on Form for every field. \"onChange\" checks as you type (add validationDebounceTime for async checks); the default, \"onSubmit\", waits for the first submit and then re-checks on change." },
    { q: "How do I check that two fields match?", a: "validate gets every value in the form as its second argument: validate={(value, values) => value !== values.password ? \"Passwords don't match\" : null}. To re-check it when the other field changes, call actionsRef.current.validate(\"confirm\") on Form's actionsRef." },
    { q: "Will the form match my theme?", a: "Yes. It reads shadcn/ui's variables (foreground, muted-foreground, destructive), and the controls are your own shadcn/ui inputs. Every example here is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
