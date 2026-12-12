"use client"

// At most five: max stops the sixth with a message instead of adding it, and the counter beside the label
// shows how many are left. Removing one makes room again.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { TagInput } from "@/registry/dresscode/components/tag-input/ui/tag-input"

const MAX = 5

export default function TagInputMaxExample() {
  const [topics, setTopics] = React.useState(["Weeknight dinners", "Baking", "Coffee"])
  const left = MAX - topics.length

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Your newsletter</CardTitle>
        <CardDescription>We pick the recipes in each issue from these topics.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor="max-topics">Topics</Label>
          <span className={cn("text-xs tabular-nums", left ? "text-muted-foreground" : "font-medium text-foreground")} aria-hidden="true">
            {topics.length}/{MAX}
          </span>
        </div>
        <TagInput id="max-topics" value={topics} onValueChange={setTopics} max={MAX} tagsLabel="Topics" placeholder="Add a topic" aria-describedby="max-topics-hint" />
        <p id="max-topics-hint" className="text-sm text-muted-foreground">
          {left ? `Up to ${MAX}. ${left} more ${left === 1 ? "fits" : "fit"}.` : "That's five. Remove one to add another."}
        </p>
      </CardContent>
    </Card>
  )
}
