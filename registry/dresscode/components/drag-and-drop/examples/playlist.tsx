"use client"

// A playlist where the whole row is the grip and renderOverlay draws a small chip under the pointer instead
// of a copy of the row. onMove reports each drop, here shown as the last change under the list, and the
// total time follows the list. The track that is playing stays marked wherever it goes.
import * as React from "react"
import { AudioLines, Music2 } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Sortable, SortableItem, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

type Track = { id: string; title: string; artist: string; seconds: number }

const START: Track[] = [
  { id: "a", title: "Low Tide", artist: "Harbor Lights", seconds: 214 },
  { id: "b", title: "Paper Kites", artist: "June Ferry", seconds: 187 },
  { id: "c", title: "Northbound", artist: "The Quiet Hours", seconds: 251 },
  { id: "d", title: "Saltwater Room", artist: "Harbor Lights", seconds: 198 },
  { id: "e", title: "Late Bloom", artist: "Ada Wren", seconds: 232 },
]
const PLAYING = "c"

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export default function DragAndDropPlaylistExample() {
  const [tracks, setTracks] = React.useState(START)
  const [last, setLast] = React.useState<string | null>(null)
  const total = tracks.reduce((sum, track) => sum + track.seconds, 0)

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sunday morning</CardTitle>
        <CardDescription>
          {tracks.length} tracks · {Math.round(total / 60)} min
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Sortable
          value={tracks}
          onValueChange={setTracks}
          getItemLabel={(track) => `${track.title} by ${track.artist}`}
          onMove={({ item, fromIndex, toIndex }) => setLast(`${item.title} moved from ${fromIndex + 1} to ${toIndex + 1}.`)}
          renderOverlay={({ item }) => (
            <div className="inline-flex max-w-56 items-center gap-2 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground shadow-lg">
              <Music2 className="size-4 shrink-0" />
              <span className="truncate">{item.title}</span>
            </div>
          )}
          dropAnimation={null}
        >
          <SortableList render={<ol />} aria-label="Tracks in Sunday morning" className="flex flex-col gap-0.5">
            {tracks.map((track, index) => {
              const playing = track.id === PLAYING
              return (
                <SortableItem
                  key={track.id}
                  value={track.id}
                  aria-current={playing ? "true" : undefined}
                  className={cn("flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-muted data-dragging:rounded-md", playing && "bg-muted")}
                >
                  <span className="w-5 shrink-0 text-center text-xs text-muted-foreground tabular-nums">
                    {playing ? <AudioLines className="mx-auto size-4 text-primary" aria-label="Playing" /> : index + 1}
                  </span>
                  <span className="grid min-w-0 flex-1">
                    <span className={cn("truncate text-sm font-medium", playing && "text-primary")}>{track.title}</span>
                    <span className="truncate text-xs text-muted-foreground">{track.artist}</span>
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">{time(track.seconds)}</span>
                </SortableItem>
              )
            })}
          </SortableList>
        </Sortable>
        <p className="min-h-4 text-xs text-muted-foreground">{last ?? "Drag a track, or Tab to it and press Space."}</p>
      </CardContent>
    </Card>
  )
}
