"use client"

// A to-do list that people put in their own order: drag a row by its grip, or Tab to the grip and use the
// arrow keys. Each row keeps a checkbox and a due date, so the grip (SortableItemHandle) is the only place a
// drag starts and the checkbox still ticks. The count above follows the list as it changes.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { Sortable, SortableItem, SortableItemHandle, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type Task = { id: string; title: string; due: string; done: boolean }

const START: Task[] = [
  { id: "t1", title: "Send the April invoices", due: "Today", done: false },
  { id: "t2", title: "Book the venue walkthrough", due: "Tue", done: false },
  { id: "t3", title: "Reply to the press request", due: "Today", done: true },
  { id: "t4", title: "Order sample fabrics", due: "Thu", done: false },
  { id: "t5", title: "Update the size guide", due: "Fri", done: false },
]

export default function DragAndDropTodoExample() {
  const [tasks, setTasks] = React.useState(START)
  const done = tasks.filter((task) => task.done).length

  const toggle = (id: string, checked: boolean) => setTasks((list) => list.map((task) => (task.id === id ? { ...task, done: checked } : task)))

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>This week</CardTitle>
        <CardDescription>
          {done} of {tasks.length} done. Drag the grip to put them in your order.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Sortable value={tasks} onValueChange={setTasks} getItemLabel={(task) => task.title}>
          <SortableList aria-label="Tasks this week" className="gap-1.5">
            {tasks.map((task) => (
              <SortableItem key={task.id} value={task.id} className="flex items-center gap-2 rounded-lg border bg-card py-1.5 pr-3 pl-1.5">
                <SortableItemHandle />
                <Checkbox id={`todo-${task.id}`} checked={task.done} onCheckedChange={(checked) => toggle(task.id, checked)} />
                <label htmlFor={`todo-${task.id}`} className={cn("min-w-0 flex-1 truncate text-sm", task.done && "text-muted-foreground line-through")}>
                  {task.title}
                </label>
                <Badge variant={task.due === "Today" && !task.done ? "default" : "secondary"}>{task.due}</Badge>
              </SortableItem>
            ))}
          </SortableList>
        </Sortable>
      </CardContent>
    </Card>
  )
}
