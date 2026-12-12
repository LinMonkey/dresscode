"use client"

// Email recipients. validate refuses anything that doesn't look like an address and says why under the
// field; pasting "ana@hollis.co, Ben <ben@hollis.co>" adds both, keeping only the address. Each tag shows the
// address's first letter, drawn with renderTag and TagInputTag.
import * as React from "react"
import { Send } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TagInput, TagInputTag } from "@/registry/dresscode/components/tag-input/ui/tag-input"

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
const ROLES = [
  { value: "editor", label: "Can edit" },
  { value: "viewer", label: "Can view" },
]

export default function TagInputEmailsExample() {
  const [emails, setEmails] = React.useState(["mara@halden.co"])
  const [sent, setSent] = React.useState<string | null>(null)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Invite people</CardTitle>
        <CardDescription>They get an email with a link to the Spring menu.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="invite-emails">Email addresses</Label>
          <TagInput
            id="invite-emails"
            inputMode="email"
            value={emails}
            onValueChange={(next) => {
              setEmails(next)
              setSent(null)
            }}
            // "Ben <ben@hollis.co>" keeps the address only.
            transform={(text) => (/<([^>]+)>/.exec(text)?.[1] ?? text).trim().toLowerCase()}
            validate={(email) => (EMAIL.test(email) ? null : `${email} isn't an email address.`)}
            tagsLabel="Recipients"
            placeholder="name@company.com"
            renderTag={(email) => (
              <TagInputTag removeLabel={`Remove ${email}`} className="pl-0.5">
                <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-sm bg-primary text-[10px] font-semibold text-primary-foreground uppercase">
                  {email[0]}
                </span>
                <span className="truncate">{email}</span>
              </TagInputTag>
            )}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="invite-role">Access</Label>
          <Select items={ROLES} defaultValue="editor">
            <SelectTrigger id="invite-role" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status">
          {sent ?? `${emails.length} ${emails.length === 1 ? "person" : "people"}`}
        </p>
        <Button disabled={!emails.length} onClick={() => setSent(`Sent to ${emails.length}.`)}>
          <Send data-icon="inline-start" />
          Send invites
        </Button>
      </CardFooter>
    </Card>
  )
}
