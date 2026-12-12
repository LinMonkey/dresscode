"use client"

// Colored labels, like an issue tracker's. Each label gets one of the theme's five chart colors from its
// name, so the same label always has the same color and every theme recolors them. renderTag draws a
// TagInputTag with a dot and a tint of that color.
import * as React from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { TagInput, TagInputTag } from "@/registry/dresscode/components/tag-input/ui/tag-input"

/**
 * The same name always lands on the same chart color, mixed with a little of the text color so a dark
 * chart color still shows on a dark theme.
 */
function colorOf(label: string) {
  let hash = 0
  for (const char of label) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `color-mix(in oklch, var(--chart-${(hash % 5) + 1}) 70%, var(--foreground))`
}

export default function TagInputLabelsExample() {
  const [labels, setLabels] = React.useState(["bug", "checkout", "needs design", "p1"])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <p className="font-mono text-xs text-muted-foreground">#214</p>
        <CardTitle className="leading-snug">Gift card balance doesn&apos;t update after a partial refund</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label htmlFor="issue-labels">Labels</Label>
        <TagInput
          id="issue-labels"
          value={labels}
          onValueChange={setLabels}
          transform={(text) => text.trim().toLowerCase()}
          tagsLabel="Labels"
          placeholder="Add a label"
          renderTag={(label) => {
            const color = colorOf(label)
            return (
              <TagInputTag
                variant="outline"
                className="border-transparent text-foreground"
                style={{ backgroundColor: `color-mix(in oklch, ${color} 16%, transparent)`, borderColor: `color-mix(in oklch, ${color} 40%, transparent)` }}
              >
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <span className="truncate">{label}</span>
              </TagInputTag>
            )
          }}
        />
        <p className="text-sm text-muted-foreground">Each label keeps its color in every theme.</p>
      </CardContent>
    </Card>
  )
}
