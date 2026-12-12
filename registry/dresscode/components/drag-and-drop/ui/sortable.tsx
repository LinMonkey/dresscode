"use client"

// Drag and drop sorting for one list: rows, a strip or a grid of tiles that people drag into a new
// order. Built on dnd kit (@dnd-kit/react, its new React package) for shadcn/ui; reads only the theme's
// variables.
//
//   <Sortable value={tasks} onValueChange={setTasks} getItemLabel={(task) => task.title}>
//     <SortableList aria-label="Tasks">
//       {tasks.map((task) => (
//         <SortableItem key={task.id} value={task.id}>
//           <SortableItemHandle />
//           {task.title}
//         </SortableItem>
//       ))}
//     </SortableList>
//   </Sortable>
//
// The value is the list in its order. It changes while an item is dragged, so a number beside each row
// follows the drag; Escape puts it back and onMove reports the drop. SortableList is a <ul> and
// SortableItem an <li>: pass render={<TableBody />} and render={<TableRow />} (or any element) to sort
// something else. A SortableItemHandle is then the only place a drag starts; without one the whole item
// is its own handle. The dragged item leaves a dashed space behind and a copy follows the pointer
// (renderOverlay draws something else). useSortableList() gives buttons and menus a moveItem() that
// does what a drag does.
//
// Mouse: on a grip the drag starts at once; on an item that is its own handle, after a few pixels, so a
// click still clicks. Touch: press and hold a quarter second, so a swipe still scrolls the page. Keyboard: Tab to the handle (or item),
// Space or Enter picks it up, the arrow keys move it (up and down in a column, left and right in a row,
// all four in a grid), Home and End send it to the start or the end, Space or Enter drops it and Escape
// puts it back. Every step is read out in plain words: "Moved Oat linen to position 2 of 5."
import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { DragDropProvider, DragOverlay } from "@dnd-kit/react"
import type { DragDropManager, DragEndEvent, DragOverEvent, DragStartEvent } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Id = string | number

/** vertical: a column, moved with up and down. horizontal: a row, left and right. grid: tiles, all four arrows. */
type SortableOrientation = "vertical" | "horizontal" | "grid"

/** One item moving; indexes count from 0. */
type SortableMove<T> = { item: T; fromIndex: number; toIndex: number }

/** What the announcement functions get. Positions count from 1. */
type SortableAnnouncement = {
  /** The item's name (getItemLabel). */
  label: string
  /** Where it is now. */
  position: number
  /** Items in the list. */
  total: number
  /** True during a drag; false after moveItem(). */
  dragging: boolean
}

type SortableDirection = "up" | "down" | "left" | "right" | "start" | "end"

type SortableAnnouncements = {
  pickedUp: (a: SortableAnnouncement) => string
  moved: (a: SortableAnnouncement) => string
  dropped: (a: SortableAnnouncement) => string
  cancelled: (a: SortableAnnouncement) => string
  /** A key that can't go further. `row` is true for up and down in a grid. */
  edge: (a: SortableAnnouncement & { direction: SortableDirection; row: boolean }) => string
}

const DEFAULT_ANNOUNCEMENTS: SortableAnnouncements = {
  pickedUp: (a) => `Picked up ${a.label}. It is at position ${a.position} of ${a.total}.`,
  moved: (a) => `Moved ${a.dragging ? "" : `${a.label} `}to position ${a.position} of ${a.total}.`,
  dropped: (a) => `Dropped ${a.label} at position ${a.position} of ${a.total}.`,
  cancelled: (a) => `Cancelled. ${a.label} is back at position ${a.position} of ${a.total}.`,
  edge: (a) => {
    if (a.row) return `${a.label} is already in the ${a.direction === "up" ? "top" : "bottom"} row.`
    return a.direction === "up" || a.direction === "left" || a.direction === "start" ? `${a.label} is already first.` : `${a.label} is already last.`
  },
}

const DEFAULT_INSTRUCTIONS: Record<SortableOrientation, string> = {
  vertical:
    "To move this item, press Space or Enter to pick it up. Then use the up and down arrow keys to move it, Home or End to send it to the start or the end, Space or Enter to drop it, and Escape to put it back.",
  horizontal:
    "To move this item, press Space or Enter to pick it up. Then use the left and right arrow keys to move it, Home or End to send it to the start or the end, Space or Enter to drop it, and Escape to put it back.",
  grid: "To move this item, press Space or Enter to pick it up. Then use the arrow keys to move it, Home or End to send it to the start or the end, Space or Enter to drop it, and Escape to put it back.",
}

const ITEM = "sortable-item"
const KEYS: Record<string, SortableDirection> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Home: "start",
  End: "end",
}

const defaultItemId = (item: unknown) => (item as { id: Id }).id

// dnd kit's own Accessibility plugin would announce "Draggable item 7 was moved over droppable target 3".
// The list says each step in plain words in its own live region, so that plugin is handed an empty set
// of announcements. @dnd-kit/react doesn't export the plugin to pick it out by name, so every default
// plugin gets these options; only Accessibility reads `announcements` (the others read keys of their own).
type PluginList = Exclude<NonNullable<React.ComponentProps<typeof DragDropProvider>["plugins"]>, (...args: never) => unknown>
const QUIET = { announcements: {} }
const plugins = (defaults: PluginList): PluginList => defaults.map((plugin) => ("plugin" in plugin ? plugin : { plugin, options: QUIET }))

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

function indexIn<T>(value: T[], id: Id, getItemId: (item: T) => Id) {
  return value.findIndex((item) => getItemId(item) === id)
}

/** The list with one item moved. `to` is where it ends up. */
function moveTo<T>(value: T[], from: number, to: number): T[] {
  const next = value.slice()
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** How many tiles fit in a grid's first row: the ones that share the first tile's top. */
function columnsOf(elements: HTMLElement[]) {
  if (!elements.length) return 1
  const top = elements[0].getBoundingClientRect().top
  let count = 0
  for (const element of elements) {
    if (Math.abs(element.getBoundingClientRect().top - top) > 4) break
    count++
  }
  return Math.max(1, count)
}

// ---------------------------------------------------------------------------------------------
// Context

type Drag = { id: Id; keyboard: boolean }

type SortableContextValue = {
  value: unknown[]
  positions: Map<Id, number>
  getItemId: (item: unknown) => Id
  itemLabel: (id: Id) => string
  drag: Drag | null
  orientation: SortableOrientation
  disabled: boolean
  group: string
  instructionsId: string
  registerElement: (id: Id, element: HTMLElement) => () => void
  moveItem: (id: Id, index: number, options?: { focus?: boolean }) => boolean
  announce: (message: string) => void
}

const SortableContext = React.createContext<SortableContextValue | null>(null)
/** Parts rendered inside renderOverlay draw a still copy: no dnd kit hooks, data-overlay set. */
const SortableOverlayContext = React.createContext(false)

function useSortableContext() {
  const context = React.useContext(SortableContext)
  if (!context) throw new Error("Sortable parts must be used inside <Sortable>.")
  return context
}

/**
 * The list, what is being dragged, and moveItem() for buttons and menus inside <Sortable>: it moves an
 * item like a drag does, calls onMove and announces the move. It keeps focus on what had it inside the
 * moved item (or its handle); pass { focus: false } from a menu, which puts focus back on its own trigger.
 */
function useSortableList<T = unknown>() {
  const context = useSortableContext()
  const value = context.value as T[]
  let active: { id: Id; item: T; index: number } | null = null
  if (context.drag) {
    const index = context.positions.get(context.drag.id)
    if (index !== undefined) active = { id: context.drag.id, item: value[index], index }
  }
  return { value, active, moveItem: context.moveItem, announce: context.announce }
}

// ---------------------------------------------------------------------------------------------
// The root

type SortableProps<T> = {
  /** The items in order. Pair with onValueChange; it changes during a drag, not only at the drop. */
  value?: T[]
  /** The starting list when Sortable keeps its own state. */
  defaultValue?: T[]
  onValueChange?: (value: T[]) => void
  /** An item's id, unique in the list. Defaults to `item.id`. */
  getItemId?: (item: T) => Id
  /** An item's name for screen readers ("Oat linen sheets"). Defaults to its id. */
  getItemLabel?: (item: T) => string
  /** An item was dropped in a new place (or moved with moveItem). Save it here. */
  onMove?: (move: SortableMove<T>) => void
  /** Which arrow keys move an item. Defaults to vertical. */
  orientation?: SortableOrientation
  /** Nothing can be dragged. */
  disabled?: boolean
  /** Draw this under the pointer instead of a copy of the dragged item. */
  renderOverlay?: (active: { item: T; index: number }) => React.ReactNode
  /** dnd kit's drop animation for the copy under the pointer: null turns it off. */
  dropAnimation?: React.ComponentProps<typeof DragOverlay>["dropAnimation"]
  /** Replace any of the screen reader announcements, e.g. to translate them. */
  announcements?: Partial<SortableAnnouncements>
  /** What a screen reader says about how to move an item, after its name. */
  screenReaderInstructions?: string
  children?: React.ReactNode
}

function Sortable<T>({
  value: valueProp,
  defaultValue,
  onValueChange,
  getItemId: getItemIdProp,
  getItemLabel,
  onMove,
  orientation = "vertical",
  disabled = false,
  renderOverlay,
  dropAnimation,
  announcements: announcementsProp,
  screenReaderInstructions,
  children,
}: SortableProps<T>) {
  const [uncontrolled, setUncontrolled] = React.useState<T[]>(defaultValue ?? [])
  const value = valueProp ?? uncontrolled
  const getItemId = (getItemIdProp ?? defaultItemId) as (item: T) => Id
  const announcements = { ...DEFAULT_ANNOUNCEMENTS, ...announcementsProp }
  const id = React.useId()
  const instructionsId = `${id}-instructions`

  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [message, setMessage] = React.useState("")

  // Read and written in event handlers only: the drag as it goes, the list before it, the list as it is
  // now (ahead of the next render when two moves come quickly), and work for after the next render.
  const dragRef = React.useRef<Drag | null>(null)
  const before = React.useRef<T[] | null>(null)
  const working = React.useRef<T[] | null>(null)
  const lastTarget = React.useRef<Id | null>(null)
  const manager = React.useRef<DragDropManager | null>(null)
  const elements = React.useRef(new Map<Id, HTMLElement>())
  const pending = React.useRef<{ id: Id; follow: boolean; focus: HTMLElement | null } | null>(null)
  const timer = React.useRef<number | undefined>(undefined)

  const positions = React.useMemo(() => {
    const map = new Map<Id, number>()
    value.forEach((item, index) => map.set(getItemId(item), index))
    return map
  }, [value, getItemId])

  const itemName = (item: T) => getItemLabel?.(item) ?? String(getItemId(item))
  const itemLabel = (itemId: Id) => {
    const index = positions.get(itemId)
    return index === undefined ? String(itemId) : itemName(value[index])
  }

  function describe(current: T[], itemId: Id, dragging: boolean): SortableAnnouncement | null {
    const index = indexIn(current, itemId, getItemId)
    if (index < 0) return null
    return { label: itemName(current[index]), position: index + 1, total: current.length, dragging }
  }

  function announce(text: string, delay = 0) {
    window.clearTimeout(timer.current)
    // The same words twice in a row wouldn't be read again; a trailing space makes them new.
    const show = () => setMessage((previous) => (previous === text ? `${text} ` : text))
    if (delay > 0) timer.current = window.setTimeout(show, delay)
    else show()
  }

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  function emit(next: T[]) {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  function dragItemTo(current: T[], itemId: Id, from: number, to: number, delay: number) {
    if (from === to) return
    const next = moveTo(current, from, to)
    working.current = next
    emit(next)
    const now = describe(next, itemId, true)
    if (now) announce(announcements.moved(now), delay)
  }

  function handleDragStart(event: DragStartEvent, dndManager: DragDropManager) {
    const { source, activatorEvent } = event.operation
    if (!source) return
    manager.current = dndManager
    const next: Drag = { id: source.id, keyboard: activatorEvent instanceof KeyboardEvent }
    dragRef.current = next
    before.current = value
    working.current = value
    setDrag(next)
    const here = describe(value, next.id, true)
    if (here) announce(announcements.pickedUp(here))
  }

  function handleDragOver(event: DragOverEvent) {
    // The order lives in the value, so dnd kit's own optimistic sorting (which moves DOM nodes) stays off.
    event.preventDefault()
    followPointer(event.operation)
  }

  /** A pointer drag is over another item: move the dragged one to its place in the value. */
  function followPointer(operation: DragOverEvent["operation"]) {
    const active = dragRef.current
    const current = working.current
    const { source, target } = operation
    // Keyboard drags move with the arrow keys below, one step at a time, never by what they pass over.
    if (!active || !current || active.keyboard || !source) return
    lastTarget.current = target?.id ?? null
    if (!target || target.id === source.id) return
    const from = indexIn(current, active.id, getItemId)
    const to = indexIn(current, target.id, getItemId)
    if (from < 0 || to < 0) return
    // The pointer moves fast: the words wait until it rests a moment.
    dragItemTo(current, active.id, from, to, 400)
  }

  function handleDragEnd(event: DragEndEvent) {
    // A quick flick can drop on a target before its dragover was handled: take it now.
    const { target } = event.operation
    if (!event.canceled && target && target.id !== lastTarget.current) followPointer(event.operation)
    lastTarget.current = null
    const active = dragRef.current
    const start = before.current
    const end = working.current
    dragRef.current = null
    before.current = null
    working.current = null
    setDrag(null)
    if (!active || !start || !end) return
    if (active.keyboard) pending.current = { id: active.id, follow: false, focus: null }

    if (event.canceled) {
      if (end !== start) emit(start)
      const here = describe(start, active.id, false)
      if (here) announce(announcements.cancelled(here))
      return
    }
    const here = describe(end, active.id, false)
    if (here) announce(announcements.dropped(here))
    const fromIndex = indexIn(start, active.id, getItemId)
    const toIndex = indexIn(end, active.id, getItemId)
    if (fromIndex >= 0 && toIndex >= 0 && fromIndex !== toIndex) onMove?.({ item: start[fromIndex], fromIndex, toIndex })
  }

  // Keyboard drags: the arrow keys move the item one place (a row at a time with up and down in a grid),
  // Home and End to either end. They're caught on window, before dnd kit's keyboard sensor (on document)
  // would move the item by its geometry.
  const onKey = React.useEffectEvent((event: KeyboardEvent) => {
    const active = dragRef.current
    const direction = KEYS[event.key]
    const current = working.current
    if (!active?.keyboard || !direction || !current) return
    event.preventDefault()
    event.stopPropagation()
    const from = indexIn(current, active.id, getItemId)
    const here = describe(current, active.id, true)
    if (from < 0 || !here) return
    const last = current.length - 1
    let to: number
    let row = false
    if (direction === "start") to = 0
    else if (direction === "end") to = last
    else if (orientation === "vertical") {
      if (direction === "left" || direction === "right") return
      to = from + (direction === "up" ? -1 : 1)
    } else if (orientation === "horizontal") {
      if (direction === "up" || direction === "down") return
      to = from + (direction === "left" ? -1 : 1)
    } else if (direction === "left" || direction === "right") {
      to = from + (direction === "left" ? -1 : 1)
    } else {
      row = true
      const tiles = current.map((item) => elements.current.get(getItemId(item))).filter((element): element is HTMLElement => !!element)
      const columns = columnsOf(tiles)
      to = from + (direction === "up" ? -columns : columns)
      // Down from the row above a short last row lands on the last tile.
      if (direction === "down" && to > last && Math.floor(from / columns) < Math.floor(last / columns)) to = last
    }
    if (to < 0 || to > last || to === from) {
      announce(announcements.edge({ ...here, direction, row }))
      return
    }
    pending.current = { id: active.id, follow: true, focus: null }
    dragItemTo(current, active.id, from, to, 0)
  })

  React.useEffect(() => {
    if (!drag?.keyboard) return
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [drag])

  // After a move renders: bring the item into view, slide the lifted copy onto it during a keyboard drag,
  // and keep focus where it was, since an element React moves in the DOM loses focus.
  React.useLayoutEffect(() => {
    const job = pending.current
    if (!job) return
    const element = elements.current.get(job.id)
    if (!element) return
    pending.current = null
    if (job.follow) {
      element.scrollIntoView({ block: "nearest", inline: "nearest" })
      const operation = manager.current?.dragOperation
      if (operation?.status.dragging) {
        const box = element.getBoundingClientRect()
        manager.current?.actions.move({ to: { x: box.left + box.width / 2, y: box.top + box.height / 2 } })
      }
    }
    const target = job.focus && job.focus.isConnected ? job.focus : (element.querySelector<HTMLElement>('[data-slot="sortable-item-handle"]') ?? element)
    if (document.activeElement !== target) target.focus({ preventScroll: !job.follow })
  }, [value, drag])

  const registerElement = React.useCallback((itemId: Id, element: HTMLElement) => {
    elements.current.set(itemId, element)
    return () => {
      if (elements.current.get(itemId) === element) elements.current.delete(itemId)
    }
  }, [])

  function moveItem(itemId: Id, index: number, options?: { focus?: boolean }) {
    const from = positions.get(itemId)
    if (dragRef.current || from === undefined) return false
    const to = Math.max(0, Math.min(index, value.length - 1))
    if (to === from) return false
    const next = moveTo(value, from, to)
    emit(next)
    onMove?.({ item: value[from], fromIndex: from, toIndex: to })
    const now = describe(next, itemId, false)
    if (now) announce(announcements.moved(now))
    if (options?.focus !== false) {
      const element = elements.current.get(itemId)
      const focused = document.activeElement instanceof HTMLElement ? document.activeElement : null
      pending.current = { id: itemId, follow: false, focus: element && focused && element.contains(focused) ? focused : null }
    }
    return true
  }

  const context: SortableContextValue = {
    value: value as unknown[],
    positions,
    getItemId: getItemId as (item: unknown) => Id,
    itemLabel,
    drag,
    orientation,
    disabled,
    group: id,
    instructionsId,
    registerElement,
    moveItem,
    announce,
  }

  return (
    <DragDropProvider plugins={plugins} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <SortableContext.Provider value={context}>
        {children}
        <DragOverlay dropAnimation={dropAnimation}>
          {(source) => {
            if (!renderOverlay) return <SortableOverlayCopy element={source.element} value={value} />
            const index = positions.get(source.id)
            return index === undefined ? null : (
              <div inert aria-hidden="true">
                <SortableOverlayContext.Provider value={true}>{renderOverlay({ item: value[index], index })}</SortableOverlayContext.Provider>
              </div>
            )
          }}
        </DragOverlay>
        <div data-slot="sortable-live" aria-live="assertive" aria-atomic="true" className="sr-only">
          {message}
        </div>
        <div id={instructionsId} hidden>
          {screenReaderInstructions ?? DEFAULT_INSTRUCTIONS[orientation]}
        </div>
      </SortableContext.Provider>
    </DragDropProvider>
  )
}

// ---------------------------------------------------------------------------------------------
// The list and its items

const LIST_LAYOUT: Record<SortableOrientation, string> = {
  vertical: "flex flex-col gap-2",
  horizontal: "flex flex-row gap-2",
  grid: "grid gap-2",
}

/** The list: a <ul> laid out as a column, a row or a grid (by orientation). With render, only your classes apply. */
function SortableList({ className, render, ref, ...props }: useRender.ComponentProps<"ul">) {
  const sortable = useSortableContext()
  return useRender({
    defaultTagName: "ul",
    render,
    ref,
    props: mergeProps<"ul">(
      {
        className: cn("relative", !render && LIST_LAYOUT[sortable.orientation], className),
      },
      props,
    ),
    state: { slot: "sortable-list", orientation: sortable.orientation, dragging: !!sortable.drag },
  })
}

type SortableItemProps = Omit<useRender.ComponentProps<"li">, "value"> & {
  /** The item's id, as getItemId returns it. */
  value: Id
  /** This item can't be dragged (others can still move around it). */
  disabled?: boolean
}

type SortableItemContextValue = { id: Id; handleRef: (element: Element | null) => void; disabled: boolean }

const SortableItemContext = React.createContext<SortableItemContextValue | null>(null)

const itemClasses = cn(
  "group/sortable-item relative outline-none not-data-handle:select-none not-data-handle:[-webkit-touch-callout:none]",
  "not-data-handle:focus-visible:ring-3 not-data-handle:focus-visible:ring-ring/50",
  "data-handle:cursor-auto not-data-handle:cursor-grab data-disabled:cursor-default",
  "data-dragging:bg-primary/5 data-dragging:text-transparent data-dragging:shadow-none data-dragging:outline-2 data-dragging:-outline-offset-2 data-dragging:outline-primary/40 data-dragging:outline-dashed data-dragging:*:opacity-0",
  "data-overlay:cursor-grabbing data-overlay:shadow-lg data-overlay:ring-1 data-overlay:ring-foreground/15",
)

const handleClasses =
  "inline-flex shrink-0 cursor-grab items-center rounded-md outline-none select-none [-webkit-touch-callout:none] transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"

/** An item. Without a SortableItemHandle inside, the whole item is the handle: focusable, Space or Enter picks it up. */
function SortableItem(props: SortableItemProps) {
  const overlay = React.useContext(SortableOverlayContext)
  return overlay ? <SortableItemView {...props} overlay /> : <SortableItemLive {...props} />
}

function SortableItemLive({ value: id, disabled = false, ref, ...props }: SortableItemProps) {
  const sortable = useSortableContext()
  const index = sortable.positions.get(id) ?? 0
  const locked = disabled || sortable.disabled
  const dnd = useSortable({
    id,
    index,
    group: sortable.group,
    type: ITEM,
    accept: ITEM,
    disabled: locked ? { draggable: true, droppable: false } : false,
  })
  const [handle, setHandle] = React.useState<Element | null>(null)
  const dndHandleRef = dnd.handleRef
  const handleRef = React.useCallback(
    (element: Element | null) => {
      dndHandleRef(element)
      setHandle(element)
    },
    [dndHandleRef],
  )
  const register = sortable.registerElement
  const dndRef = dnd.ref
  const itemRef = React.useCallback(
    (element: HTMLElement | null) => {
      dndRef(element)
      assignRef(ref as React.Ref<HTMLElement>, element)
      if (!element) return
      const unregister = register(id, element)
      return () => {
        unregister()
        dndRef(null)
        assignRef(ref as React.Ref<HTMLElement>, null)
      }
    },
    [dndRef, ref, register, id],
  )
  const itemContext = React.useMemo(() => ({ id, handleRef, disabled: locked }), [id, handleRef, locked])
  return (
    <SortableItemContext.Provider value={itemContext}>
      <SortableItemView
        ref={itemRef}
        value={id}
        disabled={locked}
        dragging={dnd.isDragSource}
        handle={!!handle}
        // The item is its own handle until a SortableItemHandle inside it takes over. It keeps its own role
        // (a list item stays a list item), so lists and tables still read as lists and tables.
        tabIndex={handle ? undefined : locked ? -1 : 0}
        aria-roledescription={handle ? undefined : "sortable item"}
        aria-describedby={handle ? undefined : sortable.instructionsId}
        {...props}
      />
    </SortableItemContext.Provider>
  )
}

function SortableItemView({
  value,
  disabled = false,
  overlay = false,
  dragging = false,
  handle = false,
  className,
  render,
  ref,
  ...props
}: SortableItemProps & { overlay?: boolean; dragging?: boolean; handle?: boolean }) {
  return useRender({
    defaultTagName: "li",
    render,
    ref,
    props: mergeProps<"li">({ className: cn(itemClasses, className) }, props),
    state: { slot: "sortable-item", id: String(value), dragging, disabled, overlay, handle },
  })
}

/**
 * The grip that drags its item; then the item itself isn't a drag target for the pointer, so the rest of
 * it can hold fields, links, buttons and menus. Give it children (the item's title) to make them the grip.
 */
function SortableItemHandle({ className, children, ref, "aria-label": ariaLabel, ...props }: React.ComponentProps<"button">) {
  const item = React.useContext(SortableItemContext)
  const sortable = useSortableContext()
  const overlay = React.useContext(SortableOverlayContext)
  const attach = item?.handleRef
  const handleRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      attach?.(element)
      assignRef(ref, element)
    },
    [attach, ref],
  )
  if (!item && !overlay) throw new Error("SortableItemHandle must be used inside <SortableItem>.")
  const label = ariaLabel ?? (children ? undefined : `Move ${item ? sortable.itemLabel(item.id) : "item"}`)
  return (
    <button
      ref={overlay ? ref : handleRef}
      type="button"
      data-slot="sortable-item-handle"
      aria-label={label}
      aria-describedby={sortable.instructionsId}
      disabled={item?.disabled || undefined}
      tabIndex={overlay ? -1 : undefined}
      className={cn(handleClasses, children ? "min-w-0 text-left" : "size-7 justify-center text-muted-foreground hover:bg-muted hover:text-foreground", className)}
      {...props}
    >
      {children ?? <GripVerticalIcon />}
    </button>
  )
}

// ---------------------------------------------------------------------------------------------
// The lifted copy

/**
 * A copy of the dragged element's DOM, so the copy under the pointer looks like the item without rendering
 * it twice. A table row is copied into a table of its own, its cells as wide as the real ones.
 */
function SortableOverlayCopy({ element, value }: { element: Element | undefined; value: unknown }) {
  const host = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const box = host.current
    if (!box || !element) return
    const copy = element.cloneNode(true) as HTMLElement
    for (const node of [copy, ...Array.from(copy.querySelectorAll("*"))]) {
      node.removeAttribute("id")
      node.removeAttribute("data-dragging")
      node.removeAttribute("aria-describedby")
      for (const attribute of Array.from(node.attributes)) if (attribute.name.startsWith("data-dnd")) node.removeAttribute(attribute.name)
    }
    copy.setAttribute("data-overlay", "")
    if (element.tagName === "TR") {
      const widths = Array.from(element.children).map((cell) => cell.getBoundingClientRect().width)
      Array.from(copy.children).forEach((cell, i) => ((cell as HTMLElement).style.width = `${widths[i]}px`))
      const table = document.createElement("table")
      table.className = "w-full caption-bottom text-sm"
      table.style.tableLayout = "fixed"
      const body = document.createElement("tbody")
      body.appendChild(copy)
      table.appendChild(body)
      box.replaceChildren(table)
    } else {
      box.replaceChildren(copy)
    }
    return () => box.replaceChildren()
  }, [element, value])
  return <div ref={host} inert aria-hidden="true" className="list-none" />
}

export { Sortable, SortableItem, SortableItemHandle, SortableList, useSortableList }
export type { SortableAnnouncement, SortableAnnouncements, SortableDirection, SortableMove, SortableOrientation }
