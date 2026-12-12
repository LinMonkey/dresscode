"use client"

// Tags on a journal post. Enter or a comma adds one; transform makes each tag lowercase and drops a leading
// "#", so "#Linen" and "linen" end up the same tag, and typing one that's already there flashes it instead
// of adding it twice.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/registry/dresscode/components/tag-input/ui/tag-input"

export default function TagInputArticleExample() {
  const [tags, setTags] = React.useState(["linen", "care", "laundry"])

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Post settings</CardTitle>
        <CardDescription>Shown under the title and used for related posts.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="article-title">Title</Label>
          <Input id="article-title" defaultValue="How to wash linen so it lasts" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="article-tags">Tags</Label>
          <TagInput
            id="article-tags"
            value={tags}
            onValueChange={setTags}
            transform={(text) => text.trim().replace(/^#+/, "").toLowerCase()}
            placeholder="Add a tag"
            aria-describedby="article-tags-hint"
          />
          <p id="article-tags-hint" className="text-sm text-muted-foreground">
            Press Enter or a comma to add one.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
