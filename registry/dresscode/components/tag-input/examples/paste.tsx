"use client"

// Pasting a list: text with commas, semicolons, tabs or new lines becomes one tag per piece, so a column
// copied from a spreadsheet arrives whole. Pieces that fail validate are skipped and counted, and the
// message under the field names the first one.
import * as React from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/registry/dresscode/components/tag-input/ui/tag-input"

const SAMPLE = "11201\n11205, 11211; 11215\n1122\n11217"

export default function TagInputPasteExample() {
  const [zips, setZips] = React.useState<string[]>([])
  const [copied, setCopied] = React.useState(false)

  async function copy() {
    await navigator.clipboard.writeText(SAMPLE)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Delivery area</CardTitle>
        <CardDescription>Same-day delivery goes to these ZIP codes.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2 rounded-lg border border-dashed p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">Try it with a list</p>
            <Button variant="outline" size="sm" onClick={copy}>
              {copied ? <Check data-icon="inline-start" /> : <Copy data-icon="inline-start" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <pre className="font-mono text-xs whitespace-pre-wrap text-muted-foreground">{SAMPLE}</pre>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="paste-zips">ZIP codes</Label>
          <TagInput
            id="paste-zips"
            inputMode="numeric"
            value={zips}
            onValueChange={setZips}
            validate={(zip) => (/^\d{5}$/.test(zip) ? null : `${zip} isn't a ZIP code: it needs 5 digits.`)}
            tagsLabel="ZIP codes"
            placeholder="Paste or type ZIP codes"
          />
          <p className="text-sm text-muted-foreground">{zips.length ? `${zips.length} ZIP codes` : "None yet"}</p>
        </div>
      </CardContent>
    </Card>
  )
}
