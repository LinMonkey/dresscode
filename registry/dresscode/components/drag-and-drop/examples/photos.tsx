"use client"

// A product's photos in a grid, as a store admin sorts them: the first one is the cover. orientation="grid"
// lets the arrow keys move a photo along its row and up or down a row; Home makes it the cover. Each tile
// has a grip and a remove button, so only the grip starts a drag. The photos are samples from
// dresscodeui.com.
import * as React from "react"
import { X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sortable, SortableItem, SortableItemHandle, SortableList } from "@/registry/dresscode/components/drag-and-drop/ui/sortable"

// Sample photographs from dresscodeui.com; point src at your own.
const PHOTO = "https://dresscodeui.com/ecommerce"

type Photo = { id: string; alt: string; src: string }

const START: Photo[] = [
  { id: "oat", alt: "Oat sweater, folded", src: `${PHOTO}/sweater-oat.webp` },
  { id: "front", alt: "On model, front", src: `${PHOTO}/model-front.webp` },
  { id: "knit", alt: "Knit detail", src: `${PHOTO}/knit-detail.webp` },
  { id: "back", alt: "On model, back", src: `${PHOTO}/model-back.webp` },
  { id: "moss", alt: "Moss sweater, folded", src: `${PHOTO}/sweater-moss.webp` },
  { id: "charcoal", alt: "Charcoal sweater, folded", src: `${PHOTO}/sweater-charcoal.webp` },
]

export default function DragAndDropPhotosExample() {
  const [photos, setPhotos] = React.useState(START)

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-medium">Photos</h3>
        <p className="text-xs text-muted-foreground">The first photo is the cover.</p>
      </div>
      <Sortable value={photos} onValueChange={setPhotos} getItemLabel={(photo) => photo.alt} orientation="grid">
        <SortableList aria-label="Product photos" className="grid-cols-2 gap-2 sm:grid-cols-3">
          {photos.map((photo, index) => (
            <SortableItem key={photo.id} value={photo.id} className="overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} draggable={false} className="aspect-square w-full object-cover" />
              {index === 0 ? <Badge className="absolute bottom-2 left-2">Cover</Badge> : null}
              <SortableItemHandle className="absolute top-1.5 left-1.5 bg-background/85 text-foreground shadow-xs backdrop-blur-sm hover:bg-background" />
              <Button
                variant="secondary"
                size="icon-xs"
                aria-label={`Remove ${photo.alt}`}
                className="absolute top-1.5 right-1.5 bg-background/85 shadow-xs backdrop-blur-sm hover:bg-background"
                onClick={() => setPhotos((list) => list.filter((p) => p.id !== photo.id))}
              >
                <X />
              </Button>
            </SortableItem>
          ))}
        </SortableList>
      </Sortable>
      {photos.length < START.length ? (
        <Button variant="link" size="sm" className="justify-self-start px-0" onClick={() => setPhotos(START)}>
          Bring the photos back
        </Button>
      ) : null}
    </div>
  )
}
