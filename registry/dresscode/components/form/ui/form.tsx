"use client"

// Form: labels, hints and error messages wired to your shadcn/ui fields, with validation, on Base UI's Form,
// Field and Fieldset (no react-hook-form, no zod). Put a control (Input, Textarea, Select, Checkbox, Switch,
// RadioGroup, Slider...) inside a FormField with a `name`: the label points at it, the hint and the error are
// read out with it, and it gets aria-invalid when it fails.
//
// - Native rules work as they are: required, type="email", minLength, pattern, min and max. FormMessage shows
//   the browser's message, or yours: <FormMessage match="valueMissing">Enter your email</FormMessage>.
// - Your own rules go on the field: validate={(value, values) => (bad ? "Why it is wrong" : null)}, async too.
// - When to check: validationMode on Form or a field ("onSubmit" by default, then on every change; "onBlur";
//   "onChange").
// - Server errors: pass errors={{ email: "That email already has an account" }} to Form after a submit.
// - onFormSubmit gets the values as an object, keyed by the fields' names, and only runs when every field passes.
//   The first field that fails gets focus.
// Reads only shadcn/ui's variables, so it wears the installed theme.
import * as React from "react"
import { Field as FieldPrimitive } from "@base-ui/react/field"
import { Fieldset as FieldsetPrimitive } from "@base-ui/react/fieldset"
import { Form as FormPrimitive } from "@base-ui/react/form"

import { cn } from "@/lib/utils"

function Form<Values extends Record<string, unknown> = Record<string, unknown>>({ className, ...props }: FormPrimitive.Props<Values>) {
  return <FormPrimitive data-slot="form" className={cn("flex w-full flex-col gap-6", className)} {...props} />
}

/** One field: a label, a control and its messages. `name` is the key in the submitted values. */
function FormField({ className, ...props }: FieldPrimitive.Root.Props) {
  return <FieldPrimitive.Root data-slot="form-field" className={cn("group/form-field flex w-full flex-col gap-2 data-disabled:opacity-60", className)} {...props} />
}

/** A checkbox, switch or radio with its label beside it, inside a FormField or a FormFieldset. */
function FormItem({ className, ...props }: FieldPrimitive.Item.Props) {
  return <FieldPrimitive.Item data-slot="form-item" className={cn("flex items-start gap-3 [&>[data-slot=form-label]]:font-normal", className)} {...props} />
}

function FormLabel({ className, ...props }: FieldPrimitive.Label.Props) {
  return (
    <FieldPrimitive.Label
      data-slot="form-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium select-none group-data-disabled/form-field:cursor-not-allowed data-invalid:text-destructive",
        className,
      )}
      {...props}
    />
  )
}

function FormDescription({ className, ...props }: FieldPrimitive.Description.Props) {
  return <FieldPrimitive.Description data-slot="form-description" className={cn("text-sm leading-normal text-muted-foreground", className)} {...props} />
}

/**
 * The field's error. With no `match` it shows whatever failed (the browser's message or your validate's);
 * match="valueMissing" (or typeMismatch, tooShort...) shows its children for that rule only.
 */
function FormMessage({ className, ...props }: FieldPrimitive.Error.Props) {
  return <FieldPrimitive.Error data-slot="form-message" role="alert" className={cn("text-sm leading-normal text-destructive", className)} {...props} />
}

/** A group of fields under one heading (a legend), e.g. "Shipping address". */
function FormFieldset({ className, ...props }: FieldsetPrimitive.Root.Props) {
  return <FieldsetPrimitive.Root data-slot="form-fieldset" className={cn("flex min-w-0 flex-col gap-4 border-0 p-0", className)} {...props} />
}

function FormLegend({ className, ...props }: FieldsetPrimitive.Legend.Props) {
  return <FieldsetPrimitive.Legend data-slot="form-legend" className={cn("font-heading text-base font-medium text-foreground", className)} {...props} />
}

/** The row of buttons at the end of a form. */
function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="form-actions" className={cn("flex flex-wrap items-center gap-2", className)} {...props} />
}

export { Form, FormActions, FormDescription, FormField, FormFieldset, FormItem, FormLabel, FormLegend, FormMessage }
