import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "dialog",
  title: "Dialog",
  description:
    "shadcn/ui's Dialog, the modal, on Base UI in eight real examples: an edit-profile form, inviting several teammates, long terms that scroll inside the modal, a modal opened from code, a nested discard-changes dialog, a modal that goes full screen on phones, a shortcuts modal opened with ? and a receipt viewer with previous and next.",
  keywords: ["shadcn modal", "shadcn dialog", "shadcn dialog form", "shadcn modal scroll", "shadcn nested dialog", "shadcn dialog controlled"],
  shadcn: { heading: "Shadcn Modal (Dialog)", slug: "dialog", add: "dialog" },
  variants: [
    { id: "edit-profile", title: "Edit profile form", description: "A controlled modal with a real form: Save stays open while the request runs, then closes it and updates the card behind.", height: 460 },
    { id: "invite", title: "Invite several teammates", description: "Type or paste emails that turn into chips, pick one role for the batch, and send them all from one modal.", height: 420 },
    { id: "terms", title: "Long content that scrolls", description: "A terms modal capped at the screen's height: header and footer stay put, the text scrolls, and Accept unlocks at the end.", height: 480 },
    { id: "export-ready", title: "Opened from code", description: "No trigger: the modal opens itself when an export finishes, and finalFocus returns focus to the Export button.", height: 320 },
    { id: "discard-changes", title: "Confirm before discarding", description: "Closing a modal with an unsaved note opens a nested alert dialog that asks to keep editing or discard.", height: 440 },
    { id: "full-screen-phone", title: "Full screen on phones", description: "A shipping-address modal that's centered on desktop and fills the screen on phones, with fixed title and Save bar.", height: 520 },
    { id: "shortcuts", title: "Keyboard shortcuts on ?", description: "Press ? to open a shortcuts list you can filter; a document key listener opens the modal unless you're typing.", height: 480 },
    { id: "receipt-preview", title: "Receipt viewer", description: "One modal for a list of expenses: step through receipts with Previous, Next or the arrow keys and approve as you go.", height: 420 },
  ],
  usage: {
    notes: [
      "Install it with npx shadcn@latest add dialog. Dialog is shadcn/ui's modal, built on Base UI's Dialog: while it's open the page behind can't be clicked or scrolled, focus stays inside, and Esc or a click outside closes it. DialogTrigger opens it; render={<Button variant=\"outline\" />} draws your own button (Base UI's render takes the place of Radix's asChild).",
      "To close the modal from code (after a save) or open it from code (when an export finishes), pass open and onOpenChange and keep the state yourself. onOpenChange(open, details) sees every attempt to close, with details.reason saying how, so it can ask first. DialogContent has a close button built in (showCloseButton={false} hides it) and takes initialFocus and finalFocus.",
    ],
    code: `"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function RenameBoard() {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Rename</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename board</DialogTitle>
          <DialogDescription>Everyone with access sees the new name.</DialogDescription>
        </DialogHeader>
        <form id="rename-board" className="grid gap-2" onSubmit={(e) => { e.preventDefault(); setOpen(false) }}>
          <Label htmlFor="board-name">Name</Label>
          <Input id="board-name" defaultValue="Q1 launch" required />
        </form>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="submit" form="rename-board">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`,
  },
  a11y: [
    "The popup has role=\"dialog\", and DialogTitle and DialogDescription become its accessible name and description, so give every modal a title (sr-only if you don't want it seen).",
    "Opening moves focus into the modal, to the first focusable element or to initialFocus; Tab and Shift+Tab stay inside, and closing returns focus to the trigger, or to finalFocus when there is none.",
    "Esc closes it, and so does a click on the backdrop unless disablePointerDismissal is set; the page behind can't be scrolled or clicked meanwhile.",
    "The built-in close button is an icon with a visually hidden \"Close\" label.",
    "With a nested dialog open, Esc closes only the top one and focus goes back to the dialog under it.",
  ],
  faq: [
    { q: "Is a shadcn modal the same as a dialog?", a: "Yes. shadcn/ui calls its modal Dialog (npx shadcn@latest add dialog). For a yes-or-no question that must be answered, such as confirming a delete, it also has Alert Dialog, which doesn't close on an outside click." },
    { q: "How do I close a shadcn dialog after submitting a form?", a: "Make it controlled: keep open in state, pass open and onOpenChange to Dialog, and call setOpen(false) when the save succeeds. The edit-profile example keeps it open while saving, then closes it." },
    { q: "How do I make a shadcn dialog scrollable?", a: "Cap DialogContent's height (max-h-[calc(100dvh-2rem)]), make it a three-row grid (grid-rows-[auto_minmax(0,1fr)_auto]) and put overflow-y-auto on the middle part. The header and footer stay put and only the content scrolls." },
    { q: "How do I open a shadcn dialog from code, without a trigger?", a: "Render Dialog with open and onOpenChange and set open to true from any handler or effect. Pass finalFocus={ref} to DialogContent so focus has somewhere to go when it closes." },
    { q: "How do I stop a dialog from closing when there are unsaved changes?", a: "In onOpenChange, when open is false and the form is dirty, don't update the state; open a confirmation instead. A nested AlertDialog inside DialogContent works, as the discard-changes example shows." },
    { q: "How do I change the width of a shadcn dialog?", a: "Pass a class to DialogContent, such as sm:max-w-lg; the default is sm:max-w-sm. For a full-screen modal on phones, add max-sm: classes that pin it to the edges, as the shipping-address example does." },
    { q: "Does it work with my theme?", a: "Yes. It reads shadcn/ui's popover, border and radius variables, so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
