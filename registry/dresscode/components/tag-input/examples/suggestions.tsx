"use client"

// Skills with suggestions: as people type, a list offers matching skills (the ones already added are left
// out). ArrowDown and Enter, or a click, add one; anything not in the list can still be typed and added.
import * as React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { TagInput } from "@/registry/dresscode/components/tag-input/ui/tag-input"

const SKILLS = [
  "Art direction",
  "Brand identity",
  "Copywriting",
  "Design systems",
  "Figma",
  "Illustration",
  "Motion design",
  "Packaging",
  "Photography",
  "Product design",
  "Prototyping",
  "React",
  "Tailwind CSS",
  "Type design",
  "TypeScript",
  "User research",
  "UX writing",
  "Web design",
]

export default function TagInputSuggestionsExample() {
  const [skills, setSkills] = React.useState(["Brand identity", "Packaging"])

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Your profile</CardTitle>
        <CardDescription>Clients search studios by skill.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <Label htmlFor="profile-skills">Skills</Label>
        <TagInput id="profile-skills" value={skills} onValueChange={setSkills} suggestions={SKILLS} tagsLabel="Skills" placeholder="Type a skill, like Figma" />
        <p className="text-sm text-muted-foreground">Pick from the list or type your own.</p>
      </CardContent>
    </Card>
  )
}
