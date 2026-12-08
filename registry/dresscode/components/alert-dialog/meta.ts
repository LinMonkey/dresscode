import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "alert-dialog",
  title: "Alert Dialog",
  description:
    "shadcn/ui's Alert Dialog on Base UI in seven real examples: a delete that waits for the server, a small permission prompt, leaving a page with unsaved changes, canceling a plan when the request can fail, a session timeout warning, archiving several projects and a publish confirmation with Don't ask again.",
  keywords: [
    "shadcn alert dialog",
    "shadcn confirm dialog",
    "shadcn alert dialog example",
    "shadcn delete confirmation",
    "shadcn alert dialog loading",
    "shadcn alert dialog controlled",
  ],
  shadcn: { heading: "Shadcn Alert Dialog", slug: "alert-dialog", add: "alert-dialog" },
  variants: [
    {
      id: "delete",
      title: "Delete with a pending state",
      description: "Focus starts on Cancel; Delete shows a spinner and the dialog closes only when the delete is done.",
      height: 300,
    },
    { id: "allow", title: "Small permission prompt", description: 'size="sm" with an icon asks before turning on notifications, with two equal buttons.', height: 320 },
    {
      id: "unsaved",
      title: "Leave with unsaved changes",
      description: "Section links open the dialog from code when the form has changes: keep editing, discard, or save and leave.",
      height: 340,
    },
    {
      id: "cancel-subscription",
      title: "Cancel a plan, with an error",
      description: "The first try fails and says so inside the dialog; Try again works and the card shows the plan's end date.",
      height: 340,
    },
    { id: "session", title: "Session timeout warning", description: "A one-minute countdown with Stay signed in and Sign out, announced at 30 and 10 seconds.", height: 400 },
    { id: "bulk", title: "Archive several items", description: "Pick projects, then confirm a dialog that lists them by name; Undo brings them back.", height: 400 },
    {
      id: "publish",
      title: "Confirm with Don't ask again",
      description: "A harmless confirmation that people can turn off, and a switch on the card that turns it back on.",
      height: 320,
    },
  ],
  usage: {
    notes: [
      'Install it with npx shadcn@latest add alert-dialog. AlertDialogTrigger takes your button through render={<Button variant="destructive" />}, and AlertDialogContent holds a header with AlertDialogTitle and AlertDialogDescription and a footer with AlertDialogCancel and AlertDialogAction. size="sm" gives a narrower, centered version with two equal buttons, and AlertDialogMedia adds an icon above the title.',
      "AlertDialogCancel closes the dialog, but AlertDialogAction is a plain Button that doesn't. For anything that takes time or can fail, keep open in state and set it to false when the work succeeds. To ask from code, such as when someone clicks a link with unsaved changes, leave out the trigger and set open yourself.",
    ],
    code: `"use client"

import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function DeleteProject({ onDelete }: { onDelete: () => Promise<void> }) {
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)

  async function confirm() {
    setPending(true)
    try {
      await onDelete()
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this project?</AlertDialogTitle>
          <AlertDialogDescription>Its files and history are deleted for everyone. This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={confirm} disabled={pending}>
            {pending ? "Deleting" : "Delete project"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}`,
  },
  a11y: [
    'The popup has role="alertdialog" and is always modal: Tab stays inside, the page behind can\'t be scrolled or clicked, and AlertDialogTitle and AlertDialogDescription become its name and description, so the question is read out when it opens.',
    "Opening moves focus to the first focusable element, or to initialFocus. Put it on Cancel for a delete, as the delete example does, and on the main button for a harmless confirmation.",
    "Esc closes it and a click outside doesn't. Closing returns focus to the trigger, or to finalFocus, which you need when the trigger is gone or disabled afterward.",
    "While an action is pending, keep the dialog open, ignore Esc in onOpenChange, and pass focusableWhenDisabled to the button so focus stays on it and it is announced as dimmed.",
    'Name the buttons by what they do ("Delete workspace", "Keep Pro") instead of Yes and No, so each one makes sense when heard on its own.',
  ],
  faq: [
    {
      q: "What's the difference between Dialog and Alert Dialog in shadcn?",
      a: 'Alert Dialog is for a question that needs an answer. It has role="alertdialog", is always modal, and a click outside doesn\'t close it, though Esc does. Use Dialog for forms and content that people can close any way they like.',
    },
    {
      q: "Why doesn't my alert dialog close when I click the action button?",
      a: "In the Base UI version, AlertDialogAction is a plain Button, not a close button. Keep open in state and call setOpen(false) in its onClick, or after the request finishes. Only AlertDialogCancel closes the dialog on its own.",
    },
    {
      q: "How do I show a loading state in a shadcn alert dialog?",
      a: 'Control open with state. When the action starts, set a pending flag that shows a spinner, disables Cancel and makes onOpenChange ignore Esc, then close the dialog when the work is done. If it fails, show the error inside the dialog in an element with role="alert", as the cancel plan example does.',
    },
    {
      q: "How do I open an alert dialog without a trigger?",
      a: "Render AlertDialog with open and onOpenChange and no AlertDialogTrigger, then set open from your own code, such as a link click or a timer. When it closes, focus goes back to the element that had it, or to the element you pass as finalFocus.",
    },
    {
      q: "How do I focus the Cancel button first?",
      a: "Put a ref on AlertDialogCancel and pass it to AlertDialogContent as initialFocus={cancelRef}. Without it, focus goes to the first focusable element in the popup, which is usually fine for harmless questions.",
    },
    {
      q: "Can a click outside close the alert dialog?",
      a: "No. Base UI's alert dialog never closes on an outside click and doesn't offer the disablePointerDismissal setting that Dialog has. Esc still closes it through onOpenChange. If people should be able to click away, use a Dialog instead.",
    },
    {
      q: "Will the alert dialog match my theme?",
      a: "Yes. It uses your --popover, --muted, --border, --primary, --destructive and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
