import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "toast",
  title: "Toast",
  description:
    "shadcn/ui's Toast, which is Sonner now, in eight real examples: success, info, warning and error on a billing page, archive with Undo, toast.promise for uploads, a link as the action, an update notice that stays, a custom message toast, a stack of reminders and one toast updated in place by its id.",
  keywords: ["shadcn toast", "shadcn sonner", "shadcn toast example", "sonner toast promise", "shadcn toast undo", "shadcn toast custom"],
  shadcn: { heading: "Shadcn Toast (Sonner)", slug: "sonner", add: "sonner" },
  variants: [
    { id: "types", title: "Success, info, warning and error", description: "A billing page where each kind of toast does its job: a saved email, an export in the background, a downgrade warning and a card that can't be removed.", height: 440 },
    { id: "undo", title: "Archive with Undo", description: "Archive an email at once and bring it back from the toast's Undo action, in the same place in the list.", height: 480 },
    { id: "promise", title: "toast.promise for uploads", description: "One toast follows each upload from Uploading to done or failed, with the server's reason as the description.", height: 420 },
    { id: "link-action", title: "Description and a link", description: "Publish puts a real link in the toast's action slot; Schedule uses the cancel slot for Unschedule.", height: 420 },
    { id: "persistent", title: "A toast that stays", description: "An update notice with duration Infinity, a close button and a fixed id, so it waits for Reload or Later and never shows twice.", height: 400 },
    { id: "custom", title: "Custom content with toast.custom", description: "A new chat message drawn in your own JSX, with an avatar, a preview the settings can hide, and buttons that dismiss it by id.", height: 420 },
    { id: "stack", title: "A stack of toasts", description: "Four reminders sent one after another stack up, then fan out under the pointer or with Alt+T.", height: 520 },
    { id: "update-by-id", title: "Update one toast by its id", description: "Connecting turns into connected or not found in the same toast, Retry keeps it open, and Cancel removes it with toast.dismiss(id).", height: 420 },
  ],
  usage: {
    notes: [
      "shadcn/ui's toast is Sonner: the old toast component and its useToast hook were retired in its favour. npx shadcn@latest add sonner installs the sonner package and components/ui/sonner.tsx, a Toaster wearing your theme's popover colors, border and radius. Render <Toaster /> once in app/layout.tsx, after {children}. The examples on this page don't render one; the demo page does, at bottom-right.",
      "Then call toast() from any client component: toast.success, info, warning, error and loading set the icon, and the options take a description, an action, a cancel, an id, a duration and closeButton. toast.promise follows a promise, toast.custom draws your own JSX, and toast.dismiss(id) closes one from code.",
    ],
    code: `// app/layout.tsx
import { Toaster } from "@/components/ui/sonner"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  )
}

// components/save-button.tsx
"use client"

import { toast } from "sonner"

import { Button } from "@/components/ui/button"

export function SaveButton({ onUndo }: { onUndo: () => void }) {
  return (
    <Button
      onClick={() =>
        toast.success("Changes saved", {
          description: "Your team sees them now.",
          action: { label: "Undo", onClick: onUndo },
        })
      }
    >
      Save
    </Button>
  )
}`,
  },
  a11y: [
    "Toasts appear in a region with aria-live=\"polite\" labelled \"Notifications alt+T\", so screen readers read each new one without moving focus.",
    "Alt+T expands the stack and moves focus into it; Tab then reaches each toast's buttons and Escape collapses the stack. When focus leaves the toasts it goes back to where it was.",
    "Timers pause while the stack is expanded (on hover or after Alt+T), while it is pressed and while the browser tab is hidden, so a toast doesn't close mid-read.",
    "A toast goes away, so anything that must be acted on should also show on the page, or stay with duration: Infinity as the update example does.",
    "closeButton adds an × labelled \"Close toast\"; icon-only buttons inside toast.custom need their own aria-label, as in the message example.",
  ],
  faq: [
    { q: "Is the shadcn toast the same as Sonner?", a: "Yes. shadcn/ui retired its own toast component and useToast hook in favour of Sonner. npx shadcn@latest add sonner installs Sonner with a themed Toaster in components/ui/sonner.tsx, and you call toast() imported from \"sonner\"." },
    { q: "Where do I put the Toaster in Next.js?", a: "Once, in app/layout.tsx after {children}. Every toast() call in the app shows in it; a second Toaster would show each toast twice. The shadcn Toaster reads next-themes for light and dark, so put it inside your ThemeProvider if you have one." },
    { q: "How do I add an Undo button to a shadcn toast?", a: "Pass action: { label: \"Undo\", onClick: undo }. Clicking runs onClick and closes the toast; call event.preventDefault() inside onClick to keep it open." },
    { q: "How does toast.promise work?", a: "Pass the promise (or a function that returns one) and { loading, success, error }. success and error can be functions of the result or the error that return a string or { message, description }, as the upload example does." },
    { q: "How do I update or dismiss a toast?", a: "Every toast call returns an id. Call toast.success(\"Done\", { id }) to replace that toast in place, toast.dismiss(id) to close it, or toast.dismiss() to close them all. An update keeps the old options you don't overwrite." },
    { q: "How do I keep a toast open until the user closes it?", a: "Set duration: Infinity and closeButton: true. Give it a fixed id too, so showing it again doesn't stack a copy." },
    { q: "Will the toasts match my theme?", a: "Yes. The shadcn Toaster maps Sonner's colors to your --popover, --popover-foreground, --border and --radius, so it wears the installed theme. Every example on this page is live in all nine DressCode themes, light and dark." },
  ],
}

export default meta
