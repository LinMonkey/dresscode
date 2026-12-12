"use client"

// The questions of a form being built: each one is a card with its own text field, type and Required
// switch, and a grip on the left that drags it. Because the grip is the handle, typing, Space in the field
// and clicks on the switch never start a drag. The questions are numbered in the order they will appear.
import * as React from "react"
import { AtSign, CalendarDays, ListChecks, Plus, Type } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Sortable, SortableItem, SortableItemHandle, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type Kind = "text" | "email" | "date" | "choice"
type Question = { id: string; label: string; kind: Kind; required: boolean }

const KINDS: Record<Kind, { name: string; icon: React.ComponentType<{ className?: string }> }> = {
  text: { name: "Short answer", icon: Type },
  email: { name: "Email", icon: AtSign },
  date: { name: "Date", icon: CalendarDays },
  choice: { name: "Multiple choice", icon: ListChecks },
}

const START: Question[] = [
  { id: "q1", label: "Your name", kind: "text", required: true },
  { id: "q2", label: "Email address", kind: "email", required: true },
  { id: "q3", label: "Which day suits you?", kind: "date", required: false },
  { id: "q4", label: "How did you hear about us?", kind: "choice", required: false },
]

export default function DragAndDropFormBuilderExample() {
  const [questions, setQuestions] = React.useState(START)
  const next = React.useRef(START.length + 1)

  const update = (id: string, patch: Partial<Question>) => setQuestions((list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q)))

  return (
    <div className="grid w-full max-w-lg gap-3">
      <Sortable value={questions} onValueChange={setQuestions} getItemLabel={(q) => q.label || "Untitled question"}>
        <SortableList aria-label="Form questions">
          {questions.map((question, index) => {
            const kind = KINDS[question.kind]
            return (
              <SortableItem key={question.id} value={question.id} className="flex gap-2 rounded-xl border bg-card p-3 pl-1.5 shadow-xs">
                <SortableItemHandle className="mt-1" />
                <div className="grid min-w-0 flex-1 gap-2.5">
                  <div className="grid gap-1.5">
                    <Label htmlFor={`question-${question.id}`} className="text-xs text-muted-foreground">
                      Question {index + 1}
                    </Label>
                    <Input
                      id={`question-${question.id}`}
                      value={question.label}
                      placeholder="Untitled question"
                      onChange={(event) => update(question.id, { label: event.target.value })}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <kind.icon className="size-3.5" />
                      {kind.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <Switch id={`required-${question.id}`} size="sm" checked={question.required} onCheckedChange={(checked) => update(question.id, { required: checked })} />
                      <Label htmlFor={`required-${question.id}`} className="text-xs font-normal">
                        Required
                      </Label>
                    </div>
                  </div>
                </div>
              </SortableItem>
            )
          })}
        </SortableList>
      </Sortable>
      <Button
        variant="outline"
        className="justify-self-start"
        onClick={() => {
          const id = `q${next.current++}`
          setQuestions((list) => [...list, { id, label: "", kind: "text", required: false }])
          requestAnimationFrame(() => document.getElementById(`question-${id}`)?.focus())
        }}
      >
        <Plus />
        Add a question
      </Button>
    </div>
  )
}
