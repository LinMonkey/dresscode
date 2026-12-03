"use client"

// Kanban board: cards in columns that people drag to reorder, to move to another column and, if you
// let them, to reorder the columns themselves. Built on dnd kit (@dnd-kit/react, its new React package)
// for shadcn/ui; reads only the theme's variables.
//
//   <Kanban value={columns} onValueChange={setColumns} getItemLabel={(task) => task.title}>
//     <KanbanBoard>
//       {Object.entries(columns).map(([column, tasks]) => (
//         <KanbanColumn key={column} value={column}>
//           <KanbanColumnHeader>…</KanbanColumnHeader>
//           <KanbanColumnContent>
//             {tasks.map((task) => <KanbanItem key={task.id} value={task.id}>…</KanbanItem>)}
//           </KanbanColumnContent>
//         </KanbanColumn>
//       ))}
//     </KanbanBoard>
//     <KanbanOverlay />
//   </Kanban>
//
// The value is a record of column id → cards, in column order (so column ids shouldn't look like
// numbers if columns can be reordered). It changes while a card is dragged, so counts and totals follow
// the card; Escape puts it back, and onMove reports the drop. canMove can refuse a move (a full column).
// A KanbanItemHandle or KanbanColumnHandle is then the only place a drag starts; without one the whole
// card is its own handle. KanbanOverlay draws the lifted card that follows the pointer. useKanban()
// gives buttons and menus inside the board a moveItem() that does the same as a drag.
//
// Mouse: a drag starts after a few pixels, so buttons and menus inside a card still click. Touch: press
// and hold a moment, so a swipe still scrolls the board and the page. Keyboard: Tab to a card (or its
// handle), Space or Enter picks it up, the arrow keys move it up and down its column and to the column
// on either side, Space or Enter drops it and Escape puts it back. Every step is announced in a live
// region in plain words, naming the card and the column (getItemLabel, getColumnLabel).
import * as React from "react"
import { DragDropProvider, DragOverlay, useDroppable } from "@dnd-kit/react"
import type { DragDropManager, DragEndEvent, DragOverEvent, DragStartEvent } from "@dnd-kit/react"
import { useSortable } from "@dnd-kit/react/sortable"
import { GripVerticalIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type Id = string | number

/** Column id → the cards in it, in the order they show. The record's key order is the column order. */
type KanbanValue<T> = Record<string, T[]>

/** One card moving from one place to another; indexes count from 0. */
type KanbanMove<T> = { item: T; from: string; to: string; fromIndex: number; toIndex: number }

/** A whole column moving; indexes count from 0. */
type KanbanColumnMove = { column: string; fromIndex: number; toIndex: number }

/** What is being dragged, for KanbanOverlay and useKanban(). */
type KanbanActive<T> = { type: "item"; id: Id; item: T; column: string } | { type: "column"; column: string; items: T[] }

/** What the announcement functions get. Positions count from 1. */
type KanbanAnnouncement = {
  type: "item" | "column"
  /** The card's name (getItemLabel), or the column's name when a column moves. */
  label: string
  /** The name of the column the card is in (for a column, its own name). */
  column: string
  /** Where it is now: the card's place in its column, or the column's place on the board. */
  position: number
  /** Cards in that column, or columns on the board. */
  total: number
  /** True during a drag; false after moveItem() or moveColumn(). */
  dragging: boolean
  /** Names of the columns a left or right arrow jumped over because canMove said no. */
  skipped?: string[]
}

type KanbanAnnouncements = {
  pickedUp: (a: KanbanAnnouncement) => string
  moved: (a: KanbanAnnouncement) => string
  dropped: (a: KanbanAnnouncement) => string
  cancelled: (a: KanbanAnnouncement) => string
  /** canMove said no. `target` is the name of the column the card couldn't go to. */
  refused: (a: KanbanAnnouncement & { target: string }) => string
  /** An arrow key that can't go further. */
  edge: (a: KanbanAnnouncement & { direction: Direction }) => string
}

type Direction = "up" | "down" | "left" | "right"

const DEFAULT_ANNOUNCEMENTS: KanbanAnnouncements = {
  pickedUp: (a) =>
    a.type === "item"
      ? `Picked up ${a.label}. It is in ${a.column}, position ${a.position} of ${a.total}.`
      : `Picked up the ${a.label} column. It is column ${a.position} of ${a.total}.`,
  moved: (a) =>
    a.type === "item"
      ? `Moved ${a.dragging ? "" : `${a.label} `}to ${a.column}, position ${a.position} of ${a.total}.` +
        (a.skipped?.length ? ` It skipped ${a.skipped.join(" and ")}, which can't take it.` : "")
      : `Moved ${a.dragging ? "" : `the ${a.label} column `}to column ${a.position} of ${a.total}.`,
  dropped: (a) =>
    a.type === "item"
      ? `Dropped ${a.label} in ${a.column}, position ${a.position} of ${a.total}.`
      : `Dropped the ${a.label} column. It is column ${a.position} of ${a.total}.`,
  cancelled: (a) =>
    a.type === "item"
      ? `Cancelled. ${a.label} is back in ${a.column}, position ${a.position} of ${a.total}.`
      : `Cancelled. The ${a.label} column is back at column ${a.position} of ${a.total}.`,
  refused: (a) => `${a.label} can't move to ${a.target}. It stays in ${a.column}.`,
  edge: (a) => {
    if (a.type === "column") {
      return a.direction === "left" || a.direction === "right"
        ? `${a.label} is already the ${a.direction === "left" ? "first" : "last"} column.`
        : "Columns move with the left and right arrow keys."
    }
    if (a.direction === "up") return `${a.label} is already at the top of ${a.column}.`
    if (a.direction === "down") return `${a.label} is already at the bottom of ${a.column}.`
    return `${a.label} is already in the ${a.direction === "left" ? "first" : "last"} column.`
  },
}

const DEFAULT_INSTRUCTIONS = {
  item: "To move this card, press Space or Enter to pick it up. Then use the arrow keys to move it up and down its column or to the next column, Space or Enter to drop it, and Escape to put it back.",
  column: "To move this column, press Space or Enter to pick it up. Then use the left and right arrow keys to move it, Space or Enter to drop it, and Escape to put it back.",
}

const ITEM = "kanban-item"
const COLUMN = "kanban-column"
const COLUMNS_GROUP = "kanban-columns"
// dnd kit's CollisionPriority.Low and .Normal. A column with cards ranks below its cards, so the pointer
// picks the card under it; an empty column ranks as high as a card.
const LOW = 1
const NORMAL = 2
const ARROWS: Record<string, Direction> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }

const columnKey = (column: string) => `${COLUMN}:${column}`
const elementKey = (type: "item" | "column", id: Id) => `${type}:${String(id)}`
const defaultItemId = (item: unknown) => (item as { id: Id }).id

// dnd kit's own Accessibility plugin would announce "Draggable item 7 was moved over droppable target 3".
// The board says each step in plain words in its own live region, so that plugin is handed an empty
// set of announcements. @dnd-kit/react doesn't export the plugin to pick it out by name, so every default
// plugin gets these options; only Accessibility reads `announcements` (the others read keys of their own).
type PluginList = Exclude<NonNullable<React.ComponentProps<typeof DragDropProvider>["plugins"]>, (...args: never) => unknown>
const QUIET = { announcements: {} }
const plugins = (defaults: PluginList): PluginList =>
  defaults.map((plugin) => ("plugin" in plugin ? plugin : { plugin, options: QUIET }))

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}

type Place = { column: string; index: number }

function locate<T>(value: KanbanValue<T>, id: Id, getItemId: (item: T) => Id): Place | null {
  for (const [column, items] of Object.entries(value)) {
    const index = items.findIndex((item) => getItemId(item) === id)
    if (index !== -1) return { column, index }
  }
  return null
}

/** The value with one card moved. `to.index` is where it ends up. */
function moveCard<T>(value: KanbanValue<T>, from: Place, to: Place): KanbanValue<T> {
  const source = value[from.column].slice()
  const [item] = source.splice(from.index, 1)
  if (from.column === to.column) {
    source.splice(to.index, 0, item)
    return { ...value, [from.column]: source }
  }
  const target = value[to.column].slice()
  target.splice(to.index, 0, item)
  return { ...value, [from.column]: source, [to.column]: target }
}

/** The value with its columns in a new order. */
function moveColumnTo<T>(value: KanbanValue<T>, from: number, to: number): KanbanValue<T> {
  const keys = Object.keys(value)
  const [key] = keys.splice(from, 1)
  keys.splice(to, 0, key)
  return Object.fromEntries(keys.map((k) => [k, value[k]]))
}

type Operation = DragOverEvent["operation"]

/** Is the dragged card's middle below the middle of the card it is over? Then it goes after that card. */
function isBelow(operation: Operation) {
  const { shape, position, target } = operation
  const y = shape?.current.center.y ?? position.current.y
  return target?.shape ? y > target.shape.center.y : false
}

// ---------------------------------------------------------------------------------------------
// Context

type Drag = { type: "item" | "column"; id: Id; keyboard: boolean }

type KanbanContextValue = {
  value: KanbanValue<unknown>
  positions: Map<Id, Place>
  columnIds: string[]
  getItemId: (item: unknown) => Id
  itemLabel: (id: Id) => string
  columnLabel: (column: string) => string
  drag: Drag | null
  refused: string | null
  sortableColumns: boolean
  disabled: boolean
  itemInstructionsId: string
  columnInstructionsId: string
  registerElement: (key: string, element: HTMLElement) => () => void
  moveItem: (id: Id, column: string, index?: number) => boolean
  moveColumn: (column: string, index: number) => boolean
  announce: (message: string) => void
}

const KanbanContext = React.createContext<KanbanContextValue | null>(null)
/** Parts rendered inside KanbanOverlay draw a still copy: no dnd kit hooks, data-overlay set. */
const KanbanOverlayContext = React.createContext(false)

function useKanbanContext() {
  const context = React.useContext(KanbanContext)
  if (!context) throw new Error("Kanban parts must be used inside <Kanban>.")
  return context
}

/**
 * The board's value, what is being dragged, and moveItem()/moveColumn() for buttons and menus inside
 * <Kanban>: they move a card or column like a drag does, check canMove, call onMove, announce the move
 * and keep keyboard focus on the moved card.
 */
function useKanban<T = unknown>() {
  const context = useKanbanContext()
  const value = context.value as KanbanValue<T>
  let active: KanbanActive<T> | null = null
  if (context.drag?.type === "column") {
    const column = String(context.drag.id)
    active = { type: "column", column, items: value[column] ?? [] }
  } else if (context.drag) {
    const place = context.positions.get(context.drag.id)
    if (place) active = { type: "item", id: context.drag.id, item: value[place.column][place.index], column: place.column }
  }
  return { value, active, moveItem: context.moveItem, moveColumn: context.moveColumn, announce: context.announce }
}

// ---------------------------------------------------------------------------------------------
// The root

type KanbanProps<T> = {
  /** Column id → cards. Pair with onValueChange; it changes during a drag, not only at the drop. */
  value?: KanbanValue<T>
  /** The starting value when the board keeps its own state. */
  defaultValue?: KanbanValue<T>
  onValueChange?: (value: KanbanValue<T>) => void
  /** A card's id, unique on the board. Defaults to `item.id`. */
  getItemId?: (item: T) => Id
  /** A card's name for screen readers ("Fix login bug"). Defaults to its id. */
  getItemLabel?: (item: T) => string
  /** A column's name for screen readers and its group label ("In progress"). Defaults to its id. */
  getColumnLabel?: (column: string) => string
  /** Return false to refuse a move. `from` is where the card is now; `value` is the board right now. */
  canMove?: (move: KanbanMove<T> & { value: KanbanValue<T> }) => boolean
  /** A card was dropped somewhere new (or moved with moveItem). Save it here. */
  onMove?: (move: KanbanMove<T>) => void
  /** A column was dropped in a new place (or moved with moveColumn). */
  onColumnMove?: (move: KanbanColumnMove) => void
  /** Let people drag the columns too, by a KanbanColumnHandle in each header. */
  sortableColumns?: boolean
  /** Nothing can be dragged. */
  disabled?: boolean
  /** Replace any of the screen reader announcements, e.g. to translate them. */
  announcements?: Partial<KanbanAnnouncements>
  /** What a screen reader says about how to move a card or a column, after its name. */
  screenReaderInstructions?: { item?: string; column?: string }
  children?: React.ReactNode
}

function Kanban<T>({
  value: valueProp,
  defaultValue,
  onValueChange,
  getItemId: getItemIdProp,
  getItemLabel,
  getColumnLabel,
  canMove,
  onMove,
  onColumnMove,
  sortableColumns = false,
  disabled = false,
  announcements: announcementsProp,
  screenReaderInstructions,
  children,
}: KanbanProps<T>) {
  const [uncontrolled, setUncontrolled] = React.useState<KanbanValue<T>>(defaultValue ?? {})
  const value = valueProp ?? uncontrolled
  const getItemId = (getItemIdProp ?? defaultItemId) as (item: T) => Id
  const announcements = { ...DEFAULT_ANNOUNCEMENTS, ...announcementsProp }
  const id = React.useId()
  const itemInstructionsId = `${id}-item-instructions`
  const columnInstructionsId = `${id}-column-instructions`

  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [refused, setRefused] = React.useState<string | null>(null)
  const [message, setMessage] = React.useState("")

  // Read and written in event handlers only: the drag as it goes, the value before it, the value as it
  // is now (ahead of the next render when two moves come quickly), and work for after the next render.
  const dragRef = React.useRef<Drag | null>(null)
  const before = React.useRef<KanbanValue<T> | null>(null)
  const working = React.useRef<KanbanValue<T> | null>(null)
  const refusedRef = React.useRef<string | null>(null)
  const lastTarget = React.useRef<Id | null>(null)
  const manager = React.useRef<DragDropManager | null>(null)
  const elements = React.useRef(new Map<string, HTMLElement>())
  const pending = React.useRef<{ key: string; follow: boolean } | null>(null)
  const timer = React.useRef<number | undefined>(undefined)

  const positions = React.useMemo(() => {
    const map = new Map<Id, Place>()
    for (const [column, items] of Object.entries(value)) items.forEach((item, index) => map.set(getItemId(item), { column, index }))
    return map
  }, [value, getItemId])
  const columnIds = Object.keys(value)

  const itemName = (item: T) => getItemLabel?.(item) ?? String(getItemId(item))
  const columnLabel = (column: string) => getColumnLabel?.(column) ?? column
  const itemLabel = (itemId: Id) => {
    const place = positions.get(itemId)
    return place ? itemName(value[place.column][place.index]) : String(itemId)
  }

  function describeItem(current: KanbanValue<T>, itemId: Id, dragging: boolean): KanbanAnnouncement | null {
    const place = locate(current, itemId, getItemId)
    if (!place) return null
    const items = current[place.column]
    return { type: "item", label: itemName(items[place.index]), column: columnLabel(place.column), position: place.index + 1, total: items.length, dragging }
  }

  function describeColumn(current: KanbanValue<T>, column: string, dragging: boolean): KanbanAnnouncement {
    const keys = Object.keys(current)
    return { type: "column", label: columnLabel(column), column: columnLabel(column), position: keys.indexOf(column) + 1, total: keys.length, dragging }
  }

  function announce(text: string, delay = 0) {
    window.clearTimeout(timer.current)
    // The same words twice in a row wouldn't be read again; a trailing space makes them new.
    const show = () => setMessage((previous) => (previous === text ? `${text} ` : text))
    if (delay > 0) timer.current = window.setTimeout(show, delay)
    else show()
  }

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  function emit(next: KanbanValue<T>) {
    if (valueProp === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  function allowed(current: KanbanValue<T>, from: Place, to: Place) {
    const item = current[from.column][from.index]
    return canMove ? canMove({ item, from: from.column, to: to.column, fromIndex: from.index, toIndex: to.index, value: current }) : true
  }

  function setRefusedColumn(column: string | null) {
    refusedRef.current = column
    setRefused(column)
  }

  /** Move the dragged card if canMove allows it; announce a refusal once per column. */
  function dragCardTo(current: KanbanValue<T>, itemId: Id, from: Place, to: Place, delay: number, skipped: string[] = []) {
    if (from.column === to.column && from.index === to.index) return
    if (!allowed(current, from, to)) {
      if (refusedRef.current !== to.column) {
        setRefusedColumn(to.column)
        const here = describeItem(current, itemId, true)
        if (here) announce(announcements.refused({ ...here, target: columnLabel(to.column) }), delay)
      }
      return
    }
    if (refusedRef.current) setRefusedColumn(null)
    const next = moveCard(current, from, to)
    working.current = next
    emit(next)
    const now = describeItem(next, itemId, true)
    if (now) announce(announcements.moved(skipped.length ? { ...now, skipped } : now), delay)
  }

  function handleDragStart(event: DragStartEvent, dndManager: DragDropManager) {
    const { source, activatorEvent } = event.operation
    if (!source) return
    manager.current = dndManager
    const isColumn = source.type === COLUMN
    const next: Drag = {
      type: isColumn ? "column" : "item",
      id: isColumn ? (source.data as { column: string }).column : source.id,
      keyboard: activatorEvent instanceof KeyboardEvent,
    }
    dragRef.current = next
    before.current = value
    working.current = value
    setDrag(next)
    setRefusedColumn(null)
    const here = isColumn ? describeColumn(value, String(next.id), true) : describeItem(value, next.id, true)
    if (here) announce(announcements.pickedUp(here))
  }

  function handleDragOver(event: DragOverEvent) {
    // The order lives in the value, so dnd kit's own optimistic sorting (which moves DOM nodes) stays off.
    event.preventDefault()
    followPointer(event.operation)
  }

  /** A pointer drag is over something new: move the card (or column) there in the value. */
  function followPointer(operation: Operation) {
    const active = dragRef.current
    const current = working.current
    const { source, target } = operation
    // Keyboard drags move with the arrow keys below, one step at a time, never by what they pass over.
    if (!active || !current || active.keyboard || !source) return
    lastTarget.current = target?.id ?? null
    if (!target) {
      if (refusedRef.current) setRefusedColumn(null)
      return
    }
    if (target.id === source.id) return
    // The pointer moves fast: the words wait until it rests a moment.
    const delay = 400

    if (active.type === "column") {
      if (target.type !== COLUMN) return
      const keys = Object.keys(current)
      const fromIndex = keys.indexOf(String(active.id))
      const toIndex = keys.indexOf((target.data as { column: string }).column)
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return
      const next = moveColumnTo(current, fromIndex, toIndex)
      working.current = next
      emit(next)
      announce(announcements.moved(describeColumn(next, String(active.id), true)), delay)
      return
    }

    const from = locate(current, active.id, getItemId)
    if (!from) return
    let to: Place | null = null
    if (target.type === COLUMN) {
      const column = (target.data as { column: string }).column
      if (column === from.column) {
        if (refusedRef.current) setRefusedColumn(null)
        return
      }
      to = { column, index: current[column]?.length ?? 0 }
    } else {
      const over = locate(current, target.id, getItemId)
      if (!over) return
      to = over.column === from.column ? over : { column: over.column, index: over.index + (isBelow(operation) ? 1 : 0) }
    }
    dragCardTo(current, active.id, from, to, delay)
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
    setRefusedColumn(null)
    if (!active || !start || !end) return
    if (active.keyboard) pending.current = { key: elementKey(active.type, active.id), follow: false }

    if (active.type === "column") {
      const column = String(active.id)
      if (event.canceled) {
        if (end !== start) emit(start)
        announce(announcements.cancelled(describeColumn(start, column, false)))
        return
      }
      announce(announcements.dropped(describeColumn(end, column, false)))
      const fromIndex = Object.keys(start).indexOf(column)
      const toIndex = Object.keys(end).indexOf(column)
      if (fromIndex !== toIndex) onColumnMove?.({ column, fromIndex, toIndex })
      return
    }

    if (event.canceled) {
      if (end !== start) emit(start)
      const here = describeItem(start, active.id, false)
      if (here) announce(announcements.cancelled(here))
      return
    }
    const here = describeItem(end, active.id, false)
    if (here) announce(announcements.dropped(here))
    const from = locate(start, active.id, getItemId)
    const to = locate(end, active.id, getItemId)
    if (from && to && (from.column !== to.column || from.index !== to.index)) {
      onMove?.({ item: start[from.column][from.index], from: from.column, to: to.column, fromIndex: from.index, toIndex: to.index })
    }
  }

  // Keyboard drags: the arrow keys move the card one place in its column, or to the same row of the
  // column on either side (past a column canMove refuses). They're caught on window, before dnd kit's
  // keyboard sensor (on document) would move the card by its geometry.
  const onArrowKey = React.useEffectEvent((event: KeyboardEvent) => {
    const active = dragRef.current
    const direction = ARROWS[event.key]
    const current = working.current
    if (!active?.keyboard || !direction || !current) return
    event.preventDefault()
    event.stopPropagation()
    const keys = Object.keys(current)

    if (active.type === "column") {
      const column = String(active.id)
      const fromIndex = keys.indexOf(column)
      const toIndex = fromIndex + (direction === "left" ? -1 : direction === "right" ? 1 : 0)
      if (direction === "up" || direction === "down" || toIndex < 0 || toIndex >= keys.length) {
        announce(announcements.edge({ ...describeColumn(current, column, true), direction }))
        return
      }
      const next = moveColumnTo(current, fromIndex, toIndex)
      working.current = next
      emit(next)
      pending.current = { key: elementKey("column", column), follow: true }
      announce(announcements.moved(describeColumn(next, column, true)))
      return
    }

    const from = locate(current, active.id, getItemId)
    const here = describeItem(current, active.id, true)
    if (!from || !here) return
    if (direction === "up" || direction === "down") {
      const index = from.index + (direction === "up" ? -1 : 1)
      if (index < 0 || index >= current[from.column].length) {
        announce(announcements.edge({ ...here, direction }))
        return
      }
      pending.current = { key: elementKey("item", active.id), follow: true }
      dragCardTo(current, active.id, from, { column: from.column, index }, 0)
      return
    }
    const step = direction === "left" ? -1 : 1
    const skipped: string[] = []
    for (let c = keys.indexOf(from.column) + step; c >= 0 && c < keys.length; c += step) {
      const to = { column: keys[c], index: Math.min(from.index, current[keys[c]].length) }
      if (allowed(current, from, to)) {
        pending.current = { key: elementKey("item", active.id), follow: true }
        dragCardTo(current, active.id, from, to, 0, skipped.map(columnLabel))
        return
      }
      skipped.push(keys[c])
    }
    announce(
      skipped.length ? announcements.refused({ ...here, target: columnLabel(skipped[0]) }) : announcements.edge({ ...here, direction }),
    )
  })

  React.useEffect(() => {
    if (!drag?.keyboard) return
    window.addEventListener("keydown", onArrowKey, true)
    return () => window.removeEventListener("keydown", onArrowKey, true)
  }, [drag])

  // After a move renders: bring the card (or column) into view, slide the lifted copy onto it during a
  // keyboard drag, and keep focus on it, since a card that changes column is a new element.
  React.useLayoutEffect(() => {
    const job = pending.current
    if (!job) return
    const element = elements.current.get(job.key)
    if (!element) return
    pending.current = null
    const handle = element.querySelector<HTMLElement>(
      job.key.startsWith("column:") ? '[data-slot="kanban-column-handle"]' : '[data-slot="kanban-item-handle"]',
    )
    const activator = handle ?? element
    if (job.follow) {
      element.scrollIntoView({ block: "nearest", inline: "nearest" })
      const operation = manager.current?.dragOperation
      if (operation?.status.dragging) {
        const box = element.getBoundingClientRect()
        manager.current?.actions.move({ to: { x: box.left + box.width / 2, y: box.top + box.height / 2 } })
      }
    }
    if (document.activeElement !== activator) activator.focus({ preventScroll: !job.follow })
  }, [value, drag])

  const registerElement = React.useCallback((key: string, element: HTMLElement) => {
    elements.current.set(key, element)
    return () => {
      if (elements.current.get(key) === element) elements.current.delete(key)
    }
  }, [])

  function moveItem(itemId: Id, column: string, index?: number) {
    if (dragRef.current || !(column in value)) return false
    const from = locate(value, itemId, getItemId)
    if (!from) return false
    const last = column === from.column ? value[column].length - 1 : value[column].length
    const to = { column, index: Math.max(0, Math.min(index ?? last, last)) }
    if (to.column === from.column && to.index === from.index) return false
    const here = describeItem(value, itemId, false)
    if (!allowed(value, from, to)) {
      if (here) announce(announcements.refused({ ...here, target: columnLabel(column) }))
      return false
    }
    const next = moveCard(value, from, to)
    emit(next)
    onMove?.({ item: value[from.column][from.index], from: from.column, to: column, fromIndex: from.index, toIndex: to.index })
    const now = describeItem(next, itemId, false)
    if (now) announce(announcements.moved(now))
    pending.current = { key: elementKey("item", itemId), follow: false }
    return true
  }

  function moveColumn(column: string, index: number) {
    const keys = Object.keys(value)
    const fromIndex = keys.indexOf(column)
    const toIndex = Math.max(0, Math.min(index, keys.length - 1))
    if (dragRef.current || fromIndex < 0 || fromIndex === toIndex) return false
    const next = moveColumnTo(value, fromIndex, toIndex)
    emit(next)
    onColumnMove?.({ column, fromIndex, toIndex })
    announce(announcements.moved(describeColumn(next, column, false)))
    return true
  }

  const context: KanbanContextValue = {
    value: value as KanbanValue<unknown>,
    positions,
    columnIds,
    getItemId: getItemId as (item: unknown) => Id,
    itemLabel,
    columnLabel,
    drag,
    refused,
    sortableColumns,
    disabled,
    itemInstructionsId,
    columnInstructionsId,
    registerElement,
    moveItem,
    moveColumn,
    announce,
  }

  return (
    <DragDropProvider plugins={plugins} onDragStart={handleDragStart} onDragOver={handleDragOver} onDragEnd={handleDragEnd}>
      <KanbanContext.Provider value={context}>
        {children}
        <div data-slot="kanban-live" aria-live="assertive" aria-atomic="true" className="sr-only">
          {message}
        </div>
        <div id={itemInstructionsId} hidden>
          {screenReaderInstructions?.item ?? DEFAULT_INSTRUCTIONS.item}
        </div>
        {sortableColumns ? (
          <div id={columnInstructionsId} hidden>
            {screenReaderInstructions?.column ?? DEFAULT_INSTRUCTIONS.column}
          </div>
        ) : null}
      </KanbanContext.Provider>
    </DragDropProvider>
  )
}

// ---------------------------------------------------------------------------------------------
// The board and its columns

/** The row of columns. It scrolls sideways inside itself when the columns don't fit (phones); `relative`
 *  keeps absolutely placed bits inside cards (sr-only text) from widening the page. */
function KanbanBoard({ className, ...props }: React.ComponentProps<"div">) {
  const { drag } = useKanbanContext()
  return (
    <div
      data-slot="kanban-board"
      data-dragging={drag ? "" : undefined}
      className={cn("relative flex w-full min-w-0 items-start gap-3 overflow-x-auto overscroll-x-contain pb-1", className)}
      {...props}
    />
  )
}

type KanbanColumnProps = Omit<React.ComponentProps<"div">, "value"> & {
  /** The column's id: a key of the board's value. */
  value: string
}

type KanbanColumnContextValue = {
  column: string
  handleRef: (element: Element | null) => void
}

const KanbanColumnContext = React.createContext<KanbanColumnContextValue | null>(null)

const columnClasses = cn(
  "group/kanban-column flex w-65 shrink-0 flex-col gap-2 rounded-xl border border-transparent bg-muted p-2 text-sm transition-colors sm:w-auto sm:min-w-48 sm:flex-1 sm:basis-0",
  "data-drop-target:border-primary/30",
  "data-refused:border-destructive/50 data-refused:bg-destructive/5",
  "data-dragging:border-dashed data-dragging:border-primary/40 data-dragging:bg-primary/5 data-dragging:*:opacity-0",
  "data-overlay:shadow-xl data-overlay:ring-1 data-overlay:ring-foreground/10",
)

/** A column: a drop target for cards (also when it's empty), and with sortableColumns a card itself. */
function KanbanColumn(props: KanbanColumnProps) {
  const overlay = React.useContext(KanbanOverlayContext)
  const { sortableColumns } = useKanbanContext()
  if (overlay) return <KanbanColumnView {...props} overlay />
  return sortableColumns ? <KanbanSortableColumn {...props} /> : <KanbanDroppableColumn {...props} />
}

function KanbanDroppableColumn({ value, ref, ...props }: KanbanColumnProps) {
  const kanban = useKanbanContext()
  const empty = (kanban.value[value]?.length ?? 0) === 0
  const droppable = useDroppable({ id: columnKey(value), type: COLUMN, accept: ITEM, data: { column: value }, collisionPriority: empty ? NORMAL : LOW })
  const register = kanban.registerElement
  const dropRef = droppable.ref
  const columnRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      dropRef(element)
      assignRef(ref, element)
      if (!element) return
      const unregister = register(elementKey("column", value), element)
      return () => {
        unregister()
        dropRef(null)
        assignRef(ref, null)
      }
    },
    [dropRef, ref, register, value],
  )
  return <KanbanColumnView value={value} ref={columnRef} {...props} />
}

function KanbanSortableColumn({ value, ref, ...props }: KanbanColumnProps) {
  const kanban = useKanbanContext()
  const empty = (kanban.value[value]?.length ?? 0) === 0
  const sortable = useSortable({
    id: columnKey(value),
    index: Math.max(0, kanban.columnIds.indexOf(value)),
    group: COLUMNS_GROUP,
    type: COLUMN,
    accept: [COLUMN, ITEM],
    data: { column: value },
    collisionPriority: empty ? NORMAL : LOW,
    disabled: kanban.disabled ? { draggable: true, droppable: false } : false,
  })
  const register = kanban.registerElement
  const sortableRef = sortable.ref
  const columnRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      sortableRef(element)
      assignRef(ref, element)
      if (!element) return
      const unregister = register(elementKey("column", value), element)
      return () => {
        unregister()
        sortableRef(null)
        assignRef(ref, null)
      }
    },
    [sortableRef, ref, register, value],
  )
  return <KanbanColumnView value={value} ref={columnRef} handleRef={sortable.handleRef} dragging={sortable.isDragSource} {...props} />
}

function KanbanColumnView({
  value,
  overlay = false,
  dragging = false,
  handleRef,
  className,
  children,
  ...props
}: KanbanColumnProps & { overlay?: boolean; dragging?: boolean; handleRef?: (element: Element | null) => void }) {
  const kanban = useKanbanContext()
  const activeColumn = kanban.drag?.type === "item" ? kanban.positions.get(kanban.drag.id)?.column : undefined
  const columnContext = React.useMemo(() => ({ column: value, handleRef: handleRef ?? (() => {}) }), [value, handleRef])
  return (
    <KanbanColumnContext.Provider value={columnContext}>
      <div
        role="group"
        aria-label={kanban.columnLabel(value)}
        data-slot="kanban-column"
        data-column={value}
        data-dragging={dragging || undefined}
        data-drop-target={(!overlay && activeColumn === value) || undefined}
        data-refused={(!overlay && kanban.refused === value) || undefined}
        data-empty={(kanban.value[value]?.length ?? 0) === 0 || undefined}
        data-overlay={overlay || undefined}
        className={cn(columnClasses, className)}
        {...props}
      >
        {children}
      </div>
    </KanbanColumnContext.Provider>
  )
}

/** The column's top row: its name, a count, actions, and the KanbanColumnHandle if columns move. */
function KanbanColumnHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="kanban-column-header" className={cn("flex min-h-7 items-center gap-2 px-1 font-medium", className)} {...props} />
}

/** Where the column's cards go. Empty, it shows a dashed drop area. */
function KanbanColumnContent({ className, ...props }: React.ComponentProps<"div">) {
  const column = React.useContext(KanbanColumnContext)
  const kanban = useKanbanContext()
  const empty = column ? (kanban.value[column.column]?.length ?? 0) === 0 : false
  return (
    <div
      data-slot="kanban-column-content"
      data-empty={empty || undefined}
      className={cn(
        "flex min-h-20 flex-col gap-2 rounded-lg data-empty:border data-empty:border-dashed data-empty:border-foreground/15",
        className,
      )}
      {...props}
    />
  )
}

/** The grip that drags a column (with sortableColumns). Without sortableColumns it renders nothing. */
function KanbanColumnHandle({ className, children, ref, ...props }: React.ComponentProps<"button">) {
  const column = React.useContext(KanbanColumnContext)
  const kanban = useKanbanContext()
  const overlay = React.useContext(KanbanOverlayContext)
  const attach = column?.handleRef
  const handleRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      attach?.(element)
      assignRef(ref, element)
    },
    [attach, ref],
  )
  if (!column) throw new Error("KanbanColumnHandle must be used inside <KanbanColumn>.")
  if (!kanban.sortableColumns) return null
  return (
    <button
      ref={overlay ? ref : handleRef}
      type="button"
      data-slot="kanban-column-handle"
      aria-label={`Move the ${kanban.columnLabel(column.column)} column`}
      aria-describedby={kanban.columnInstructionsId}
      tabIndex={overlay ? -1 : undefined}
      className={cn(handleClasses, "size-6 justify-center text-muted-foreground hover:bg-background/60 hover:text-foreground", className)}
      {...props}
    >
      {children ?? <GripVerticalIcon />}
    </button>
  )
}

// ---------------------------------------------------------------------------------------------
// Cards

type KanbanItemProps = Omit<React.ComponentProps<"div">, "value"> & {
  /** The card's id, as getItemId returns it. */
  value: Id
  /** This card can't be dragged (other cards can still be dropped around it). */
  disabled?: boolean
}

type KanbanItemContextValue = { id: Id; handleRef: (element: Element | null) => void; disabled: boolean }

const KanbanItemContext = React.createContext<KanbanItemContextValue | null>(null)

const itemClasses = cn(
  "group/kanban-item relative flex flex-col gap-2 rounded-lg bg-card p-3 text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10 outline-none select-none [-webkit-touch-callout:none]",
  "transition-[box-shadow,background-color] focus-visible:ring-3 focus-visible:ring-ring/50",
  "not-has-data-[slot=kanban-item-handle]:cursor-grab data-disabled:cursor-default data-disabled:opacity-60",
  "data-dragging:bg-primary/5 data-dragging:text-transparent data-dragging:shadow-none data-dragging:ring-0 data-dragging:outline-1 data-dragging:-outline-offset-1 data-dragging:outline-primary/50 data-dragging:outline-dashed data-dragging:*:opacity-0",
  "data-overlay:cursor-grabbing data-overlay:shadow-lg data-overlay:ring-foreground/15 data-overlay:rotate-1 motion-reduce:data-overlay:rotate-0",
)

const handleClasses =
  "inline-flex shrink-0 cursor-grab items-center rounded-md outline-none select-none [-webkit-touch-callout:none] transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:cursor-default aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"

/** A card. Without a KanbanItemHandle inside, the whole card is the handle: focusable, a button for screen readers. */
function KanbanItem(props: KanbanItemProps) {
  const overlay = React.useContext(KanbanOverlayContext)
  return overlay ? <KanbanItemView {...props} overlay /> : <KanbanSortableItem {...props} />
}

function KanbanSortableItem({ value: id, disabled = false, ref, ...props }: KanbanItemProps) {
  const kanban = useKanbanContext()
  const place = kanban.positions.get(id)
  const locked = disabled || kanban.disabled
  const sortable = useSortable({
    id,
    index: place?.index ?? 0,
    group: place?.column,
    type: ITEM,
    accept: ITEM,
    data: { column: place?.column },
    disabled: locked ? { draggable: true, droppable: false } : false,
  })
  const [handle, setHandle] = React.useState<Element | null>(null)
  const sortableHandleRef = sortable.handleRef
  const handleRef = React.useCallback(
    (element: Element | null) => {
      sortableHandleRef(element)
      setHandle(element)
    },
    [sortableHandleRef],
  )
  const register = kanban.registerElement
  const sortableRef = sortable.ref
  const itemRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      sortableRef(element)
      assignRef(ref, element)
      if (!element) return
      const unregister = register(elementKey("item", id), element)
      return () => {
        unregister()
        sortableRef(null)
        assignRef(ref, null)
      }
    },
    [sortableRef, ref, register, id],
  )
  const itemContext = React.useMemo(() => ({ id, handleRef, disabled: locked }), [id, handleRef, locked])
  return (
    <KanbanItemContext.Provider value={itemContext}>
      <KanbanItemView
        ref={itemRef}
        value={id}
        disabled={locked}
        dragging={sortable.isDragSource}
        // The card is its own handle until a KanbanItemHandle inside it takes over.
        role={handle ? undefined : "button"}
        tabIndex={handle ? undefined : locked ? -1 : 0}
        aria-describedby={handle ? undefined : kanban.itemInstructionsId}
        {...props}
      />
    </KanbanItemContext.Provider>
  )
}

function KanbanItemView({
  value,
  disabled = false,
  overlay = false,
  dragging = false,
  className,
  ...props
}: KanbanItemProps & { overlay?: boolean; dragging?: boolean }) {
  return (
    <div
      data-slot="kanban-item"
      data-id={String(value)}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      data-overlay={overlay || undefined}
      className={cn(itemClasses, className)}
      {...props}
    />
  )
}

/**
 * The grip that drags its card; then the card itself isn't a drag target for the pointer, so the rest
 * of it can hold links, buttons and menus. Give it children (the card's title) to make them the grip.
 */
function KanbanItemHandle({ className, children, ref, "aria-label": ariaLabel, ...props }: React.ComponentProps<"button">) {
  const item = React.useContext(KanbanItemContext)
  const kanban = useKanbanContext()
  const overlay = React.useContext(KanbanOverlayContext)
  const attach = item?.handleRef
  const handleRef = React.useCallback(
    (element: HTMLButtonElement | null) => {
      attach?.(element)
      assignRef(ref, element)
    },
    [attach, ref],
  )
  if (!item && !overlay) throw new Error("KanbanItemHandle must be used inside <KanbanItem>.")
  const label = ariaLabel ?? (children ? undefined : `Move ${item ? kanban.itemLabel(item.id) : "card"}`)
  return (
    <button
      ref={overlay ? ref : handleRef}
      type="button"
      data-slot="kanban-item-handle"
      aria-label={label}
      aria-describedby={kanban.itemInstructionsId}
      tabIndex={overlay ? -1 : undefined}
      className={cn(
        handleClasses,
        children ? "min-w-0 text-left" : "-my-0.5 size-6 justify-center text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? <GripVerticalIcon />}
    </button>
  )
}

// ---------------------------------------------------------------------------------------------
// The lifted copy

type KanbanOverlayProps<T> = {
  /** What to draw under the pointer. Without it, the overlay is a still copy of the dragged card or column. */
  children?: (active: KanbanActive<T>) => React.ReactNode
  className?: string
  /** dnd kit's drop animation: null turns it off. */
  dropAnimation?: React.ComponentProps<typeof DragOverlay>["dropAnimation"]
}

/** The card (or column) that follows the pointer while the real one shows where it will land. */
function KanbanOverlay<T>({ children, className, dropAnimation }: KanbanOverlayProps<T>) {
  const kanban = useKanbanContext()
  return (
    <DragOverlay className={className} dropAnimation={dropAnimation}>
      {(source) => {
        if (!children) return <KanbanOverlayCopy element={source.element} value={kanban.value} />
        const value = kanban.value as KanbanValue<T>
        let active: KanbanActive<T> | null = null
        if (source.type === COLUMN) {
          const column = (source.data as { column: string }).column
          active = { type: "column", column, items: value[column] ?? [] }
        } else {
          const place = kanban.positions.get(source.id)
          if (place) active = { type: "item", id: source.id, item: value[place.column][place.index], column: place.column }
        }
        return active ? (
          <div inert aria-hidden="true">
            <KanbanOverlayContext.Provider value={true}>{children(active)}</KanbanOverlayContext.Provider>
          </div>
        ) : null
      }}
    </DragOverlay>
  )
}

/** A copy of the dragged element's DOM, so the overlay looks like the card without rendering it twice. It is
 *  taken again when the value changes, so a dragged column's count or rank stays current. */
function KanbanOverlayCopy({ element, value }: { element: Element | undefined; value: unknown }) {
  const host = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const box = host.current
    if (!box || !element) return
    const copy = element.cloneNode(true) as HTMLElement
    for (const node of [copy, ...Array.from(copy.querySelectorAll("*"))]) {
      node.removeAttribute("id")
      node.removeAttribute("data-dragging")
      node.removeAttribute("data-drop-target")
      node.removeAttribute("aria-describedby")
      for (const attribute of Array.from(node.attributes)) if (attribute.name.startsWith("data-dnd")) node.removeAttribute(attribute.name)
    }
    copy.setAttribute("data-overlay", "")
    box.replaceChildren(copy)
    return () => box.replaceChildren()
  }, [element, value])
  return <div ref={host} inert aria-hidden="true" />
}

export {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanColumnHeader,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
  useKanban,
}
export type { KanbanActive, KanbanAnnouncement, KanbanAnnouncements, KanbanColumnMove, KanbanMove, KanbanValue }
