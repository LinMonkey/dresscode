"use client"

// Tree view: a nested list people open and close, such as a file explorer, a docs sidebar, a set of
// permissions or an org chart. Pass the data as `items`: each item has an id and a label, and can have an
// icon, children, an href (the row becomes a link), disabled, or hasChildren for children that
// `loadChildren` fetches the first time it opens (with a spinner, aria-busy and a status message).
//
// Selection: selectionMode "single" (the default), "multiple" or "none" (navigation, with `current`
// marking the page you are on). `checkboxes` gives every row a tri-state check box instead: checking a
// parent checks everything under it, and a parent with only some checked shows aria-checked="mixed".
// Open items and selection are controlled (expanded/selected + their onChange) or not (defaultExpanded/
// defaultSelected). onAction runs an item's main action: Enter, a click, or a double-click when several
// can be selected.
//
// It follows the WAI-ARIA Tree View pattern: role="tree", treeitems with aria-level, aria-setsize,
// aria-posinset, aria-expanded and aria-selected (or aria-checked), children in role="group", and one Tab
// stop (roving tabindex). ArrowDown/ArrowUp move through the visible items, ArrowRight opens a closed
// parent or moves to its first child, ArrowLeft closes an open parent or moves to the parent, Home/End go
// to the first/last item, * opens every sibling, typing letters jumps to the next item starting with
// them, Enter activates and Space selects (or checks). With multiple selection, Shift+Arrow, Shift+Space
// and Shift+click select a range, Ctrl/Cmd+A selects everything and Ctrl+Shift+Home/End select to the
// first/last item. Built for shadcn/ui; reads only the theme's variables.
//
//   <TreeView aria-label="Files" items={items} onAction={open} />         the tree
//   renderItem={(item, state) => …} with TreeViewItemIcon, TreeViewItemLabel, TreeViewItemMeta and
//   TreeViewHighlight                                                       your own row content
//   findTreeItem, getTreeAncestorIds, getTreeParentIds, filterTree          helpers for the data
import * as React from "react"
import { CheckIcon, ChevronRightIcon, LoaderCircleIcon, MinusIcon, TriangleAlertIcon } from "lucide-react"

import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------------------------
// Types

/**
 * One item of the tree. Add your own fields with the type argument, e.g. TreeViewItem<{ size: number }>;
 * renderItem, onAction and the helpers then hand your items back with those fields.
 */
type TreeViewItem<Data extends object = object> = Data & {
  /** Unique in the whole tree. */
  id: string
  /** The row's text. Type-ahead matches its start. */
  label: string
  icon?: React.ReactNode
  children?: readonly TreeViewItem<Data>[]
  /** Has children that are not loaded yet: loadChildren fetches them the first time the item opens. */
  hasChildren?: boolean
  /** Shown, focusable and announced, but it can't be selected, checked, opened or activated. */
  disabled?: boolean
  /** Makes the row a link. A click or Enter follows it; onAction can call preventDefault() and route instead. */
  href?: string
}

/** What renderItem gets about the row it draws. */
type TreeViewItemState = {
  level: number
  /** Has children, loaded or not. */
  isParent: boolean
  expanded: boolean
  selected: boolean
  /** In checkbox mode: true, false or "mixed". */
  checked: boolean | "mixed"
  disabled: boolean
  /** Its children are being loaded. */
  loading: boolean
  /** Loading its children failed; opening it again retries. */
  failed: boolean
  /** It is the `current` item (aria-current="page"). */
  current: boolean
}

type TreeViewMessages = {
  /** Announced while children load, e.g. "Loading Photos…". */
  loading: (labels: string) => string
  /** Announced when they arrive. */
  loaded: (label: string, count: number) => string
  /** Announced, and read after the row's name, when they could not be loaded. */
  failed: (label: string) => string
}

const defaultMessages: TreeViewMessages = {
  loading: (labels) => `Loading ${labels}…`,
  loaded: (label, count) => `${label}: ${count} ${count === 1 ? "item" : "items"}`,
  failed: (label) => `Couldn't load ${label}`,
}

type TreeViewSelectionMode = "none" | "single" | "multiple"

type TreeViewProps<T extends TreeViewItem> = Omit<React.ComponentProps<"ul">, "children" | "defaultValue" | "onSelect"> & {
  items: readonly T[]
  /** Ids of the open items, when controlled. */
  expanded?: string[]
  defaultExpanded?: string[]
  onExpandedChange?: (ids: string[]) => void
  /** "single" (default), "multiple", or "none" for navigation. `checkboxes` implies "multiple". */
  selectionMode?: TreeViewSelectionMode
  /** With multiple selection: "toggle" (default) adds or removes the clicked item; "replace" selects only it unless Ctrl/Cmd is held. */
  selectionBehavior?: "toggle" | "replace"
  /** Ids of the selected items, in tree order, when controlled. In checkbox mode, the checked items without children. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** A tri-state check box per row (aria-checked). Checking a parent checks every enabled item under it. */
  checkboxes?: boolean
  /** The id of the item for the page you are on: it gets aria-current="page" and a marked row. */
  current?: string
  /** The item's main action: Enter or a click (a double-click with multiple selection or check boxes). */
  onAction?: (item: T, event: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>) => void
  /** A click on a parent also opens or closes it. Default: on, except with multiple selection or check boxes. */
  expandOnClick?: boolean
  /** Fetches the children of an item with hasChildren, the first time it opens. A rejected promise closes it again; opening it retries. */
  loadChildren?: (item: T) => Promise<readonly T[]>
  onLoadError?: (item: T, error: unknown) => void
  /** Draws a row's content after the chevron (and check box). Default: the icon and the label. */
  renderItem?: (item: T, state: TreeViewItemState) => React.ReactNode
  /** Vertical lines that show which items share a parent. */
  guides?: boolean
  /** Row height: 32px by default, 28px with "sm". */
  size?: "default" | "sm"
  /** The live region's words, for other languages. */
  messages?: Partial<TreeViewMessages>
}

/** One item placed in the tree: where it sits and its loaded children. */
type TreeNode<T extends TreeViewItem> = {
  item: T
  id: string
  parentId: string | null
  level: number
  posinset: number
  setsize: number
  /** null while the children are not loaded. */
  children: TreeNode<T>[] | null
  isParent: boolean
}

function buildIndex<T extends TreeViewItem>(items: readonly T[], loaded: Record<string, readonly T[]>) {
  const byId = new Map<string, TreeNode<T>>()
  const order = new Map<string, number>()
  const walk = (list: readonly T[], parentId: string | null, level: number): TreeNode<T>[] =>
    list.map((item, index) => {
      const kids = (item.children as readonly T[] | undefined) ?? loaded[item.id]
      order.set(item.id, order.size)
      const children = kids ? walk(kids, item.id, level + 1) : null
      const node: TreeNode<T> = {
        item,
        id: item.id,
        parentId,
        level,
        posinset: index + 1,
        setsize: list.length,
        children,
        isParent: kids ? kids.length > 0 : !!item.hasChildren,
      }
      byId.set(item.id, node)
      return node
    })
  const roots = walk(items, null, 1)
  return { roots, byId, order }
}

/** The ids a check box toggles: every enabled item without (loaded) children under the node, or the node itself. */
function checkableIds<T extends TreeViewItem>(node: TreeNode<T>): string[] {
  if (node.item.disabled) return []
  if (!node.children || node.children.length === 0) return [node.id]
  return node.children.flatMap(checkableIds)
}

function checkableItemIds(items: readonly TreeViewItem[]): string[] {
  return items.flatMap((item) => (item.disabled ? [] : item.children?.length ? checkableItemIds(item.children) : [item.id]))
}

const isPrintable = (event: React.KeyboardEvent) => event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey

// ---------------------------------------------------------------------------------------------
// The tree

function TreeView<T extends TreeViewItem>({
  items,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  selectionMode: selectionModeProp = "single",
  selectionBehavior = "toggle",
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  checkboxes = false,
  current,
  onAction,
  expandOnClick,
  loadChildren,
  onLoadError,
  renderItem,
  guides = true,
  size = "default",
  messages: messagesProp,
  className,
  onKeyDown,
  onFocus,
  ...props
}: TreeViewProps<T>) {
  const baseId = React.useId()
  const selectionMode: TreeViewSelectionMode = checkboxes ? "multiple" : selectionModeProp
  const multiple = selectionMode === "multiple"
  const clickExpands = expandOnClick ?? (!checkboxes && !multiple)
  const messages: TreeViewMessages = { ...defaultMessages, ...messagesProp }
  const lazy = loadChildren !== undefined

  const [loaded, setLoaded] = React.useState<Record<string, readonly T[]>>({})
  const [failed, setFailed] = React.useState<Record<string, true>>({})
  const [announcement, setAnnouncement] = React.useState("")
  const index = React.useMemo(() => buildIndex(items, loaded), [items, loaded])

  // Open items
  const [expandedState, setExpandedState] = React.useState<string[]>(defaultExpanded ?? [])
  const expandedIds = expandedProp ?? expandedState
  const expandedSet = React.useMemo(() => new Set(expandedIds), [expandedIds])
  const setExpanded = (next: string[]) => {
    if (expandedProp === undefined) setExpandedState(next)
    onExpandedChange?.(next)
  }
  // An item whose children failed to load is closed again; opening it (here or from outside) retries.
  const [prevExpanded, setPrevExpanded] = React.useState(expandedIds)
  if (prevExpanded !== expandedIds) {
    setPrevExpanded(expandedIds)
    const reopened = expandedIds.filter((id) => failed[id] && !prevExpanded.includes(id))
    if (reopened.length) {
      setFailed((prev) => {
        const next = { ...prev }
        for (const id of reopened) delete next[id]
        return next
      })
    }
  }

  // Selection
  const [selectedState, setSelectedState] = React.useState<string[]>(defaultSelected ?? [])
  const selectedIds = selectedProp ?? selectedState
  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds])
  const setSelected = (next: Iterable<string>) => {
    const rank = (id: string) => index.order.get(id) ?? Number.MAX_SAFE_INTEGER
    const list = [...new Set(next)].sort((a, b) => rank(a) - rank(b))
    if (selectedProp === undefined) setSelectedState(list)
    onSelectedChange?.(list)
  }

  // Check boxes: an item without children is checked when its id is selected; a parent from its children.
  const checkState = React.useMemo(() => {
    const map = new Map<string, boolean | "mixed">()
    if (!checkboxes) return map
    const visit = (node: TreeNode<T>): boolean | "mixed" => {
      let state: boolean | "mixed"
      if (!node.children || node.children.length === 0) state = selectedSet.has(node.id)
      else {
        const states = node.children.map(visit)
        state = states.every((s) => s === true) ? true : states.some((s) => s !== false) ? "mixed" : false
      }
      map.set(node.id, state)
      return state
    }
    index.roots.forEach(visit)
    return map
  }, [checkboxes, index, selectedSet])

  // The rows on screen, top to bottom.
  const visible = React.useMemo(() => {
    const out: TreeNode<T>[] = []
    const walk = (nodes: TreeNode<T>[]) => {
      for (const node of nodes) {
        out.push(node)
        if (node.children && expandedSet.has(node.id)) walk(node.children)
      }
    }
    walk(index.roots)
    return out
  }, [index, expandedSet])
  const visibleIndex = React.useMemo(() => new Map(visible.map((node, i) => [node.id, i])), [visible])

  // Lazy children: an open item with hasChildren and nothing loaded is loading until its promise settles.
  const loadingNodes = React.useMemo(
    () => (lazy ? visible.filter((n) => n.children === null && n.item.hasChildren && expandedSet.has(n.id) && !failed[n.id]) : []),
    [lazy, visible, expandedSet, failed],
  )
  const loadingIds = new Set(loadingNodes.map((n) => n.id))

  // The latest props and setters, for the promise callbacks below.
  const latest = React.useRef<{
    loadChildren?: (item: T) => Promise<readonly T[]>
    onLoadError?: (item: T, error: unknown) => void
    expandedIds: string[]
    setExpanded: (next: string[]) => void
    selectedIds: string[]
    setSelected: (next: Iterable<string>) => void
    checkboxes: boolean
    messages: TreeViewMessages
  } | null>(null)
  React.useEffect(() => {
    latest.current = { loadChildren, onLoadError, expandedIds, setExpanded, selectedIds, setSelected, checkboxes, messages }
  })
  const inFlight = React.useRef(new Set<string>())
  React.useEffect(() => {
    const load = latest.current?.loadChildren
    if (!load) return
    for (const { item } of loadingNodes) {
      if (inFlight.current.has(item.id)) continue
      inFlight.current.add(item.id)
      Promise.resolve()
        .then(() => load(item))
        .then(
          (children) => {
            inFlight.current.delete(item.id)
            setLoaded((prev) => ({ ...prev, [item.id]: children }))
            const now = latest.current
            if (!now) return
            // A checked folder whose contents arrive: check what is inside it instead.
            if (now.checkboxes && now.selectedIds.includes(item.id) && children.length) {
              const next = [...now.selectedIds.filter((id) => id !== item.id), ...checkableItemIds(children)]
              now.selectedIds = next
              now.setSelected(next)
            }
            setAnnouncement(now.messages.loaded(item.label, children.length))
          },
          (error: unknown) => {
            inFlight.current.delete(item.id)
            setFailed((prev) => ({ ...prev, [item.id]: true }))
            const now = latest.current
            if (!now) return
            const next = now.expandedIds.filter((id) => id !== item.id)
            now.expandedIds = next
            now.setExpanded(next)
            now.onLoadError?.(item, error)
            setAnnouncement(now.messages.failed(item.label))
          },
        )
    }
  }, [loadingNodes])
  const status = loadingNodes.length ? messages.loading(loadingNodes.map((n) => n.item.label).join(", ")) : announcement

  // Roving tabindex: the active item, or its nearest visible ancestor, or the first selected/current/visible one.
  const [activeId, setActiveId] = React.useState<string | null>(null)
  let tabStop: string | null = activeId
  while (tabStop !== null && !visibleIndex.has(tabStop)) tabStop = index.byId.get(tabStop)?.parentId ?? null
  if (tabStop === null) {
    const firstSelected = !checkboxes && selectionMode !== "none" ? visible.find((n) => selectedSet.has(n.id)) : undefined
    tabStop = firstSelected?.id ?? (current !== undefined && visibleIndex.has(current) ? current : (visible[0]?.id ?? null))
  }

  const domId = (id: string) => `${baseId}-${encodeURIComponent(id)}`
  const focusItem = (id: string) => {
    setActiveId(id)
    document.getElementById(domId(id))?.focus()
  }

  const setOpen = (node: TreeNode<T>, open: boolean) => {
    if (node.item.disabled || !node.isParent || expandedSet.has(node.id) === open) return
    setExpanded(open ? [...expandedIds, node.id] : expandedIds.filter((id) => id !== node.id))
  }
  const toggleOpen = (node: TreeNode<T>) => setOpen(node, !expandedSet.has(node.id))

  // Multiple selection keeps an anchor for ranges, and what was selected apart from the range.
  const anchor = React.useRef<{ id: string; base: Set<string> } | null>(null)
  const setAnchor = (id: string, selection: Set<string>) => {
    const base = new Set(selection)
    base.delete(id)
    anchor.current = { id, base }
  }
  const selectOnly = (id: string) => {
    setSelected([id])
    setAnchor(id, new Set([id]))
  }
  const toggleSelected = (id: string) => {
    const next = new Set(selectedSet)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
    setAnchor(id, next)
  }
  const selectRange = (fromId: string, toId: string) => {
    if (!anchor.current || !visibleIndex.has(anchor.current.id)) setAnchor(fromId, selectedSet)
    const { id, base } = anchor.current!
    const a = visibleIndex.get(id)!
    const b = visibleIndex.get(toId)
    if (b === undefined) return
    const next = new Set(base)
    for (const node of visible.slice(Math.min(a, b), Math.max(a, b) + 1)) if (!node.item.disabled) next.add(node.id)
    setSelected(next)
  }
  const toggleChecked = (node: TreeNode<T>) => {
    const ids = checkableIds(node)
    if (!ids.length) return
    const all = ids.every((id) => selectedSet.has(id))
    const next = new Set(selectedSet)
    for (const id of ids) {
      if (all) next.delete(id)
      else next.add(id)
    }
    setSelected(next)
  }
  /** Space, or Enter where it selects: what "pick this item" means in the current mode. */
  const choose = (node: TreeNode<T>, range: boolean) => {
    if (node.item.disabled) return
    if (checkboxes) toggleChecked(node)
    else if (multiple) {
      if (range && tabStop) selectRange(tabStop, node.id)
      else toggleSelected(node.id)
    } else if (selectionMode === "single") selectOnly(node.id)
  }

  function handleRowClick(node: TreeNode<T>, event: React.MouseEvent<HTMLElement>) {
    const { item } = node
    // Let the browser open a link in a new tab or window.
    if (item.href && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0)) return
    setActiveId(node.id)
    if (item.disabled) {
      event.preventDefault()
      return
    }
    if (checkboxes) toggleChecked(node)
    else if (multiple) {
      if (event.shiftKey && tabStop) selectRange(anchor.current?.id ?? tabStop, node.id)
      else if (selectionBehavior === "replace" && !(event.ctrlKey || event.metaKey)) selectOnly(node.id)
      else toggleSelected(node.id)
    } else {
      if (selectionMode === "single") selectOnly(node.id)
      if (node.isParent && clickExpands) toggleOpen(node)
      onAction?.(item, event)
    }
  }

  function activate(node: TreeNode<T>, event: React.KeyboardEvent<HTMLElement>) {
    if (node.item.disabled) return
    if (node.item.href) {
      // The row is the link: clicking it follows the href and runs the same logic as a pointer click.
      document.getElementById(`${domId(node.id)}-row`)?.click()
      return
    }
    if (!multiple) {
      if (selectionMode === "single") selectOnly(node.id)
      if (node.isParent && (clickExpands || !onAction)) toggleOpen(node)
      onAction?.(node.item, event)
    } else if (onAction) onAction(node.item, event)
    else if (node.isParent) toggleOpen(node)
    else choose(node, false)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement
    if (target.getAttribute("role") !== "treeitem" || target.closest('[role="tree"]') !== event.currentTarget) return
    const node = index.byId.get(target.dataset.itemId ?? "")
    const at = node ? visibleIndex.get(node.id) : undefined
    if (!node || at === undefined) return
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const mod = event.ctrlKey || event.metaKey
    const ranged = multiple && !checkboxes
    const moveTo = (to: TreeNode<T> | undefined) => {
      if (!to) return
      if (event.shiftKey && ranged) selectRange(node.id, to.id)
      focusItem(to.id)
    }
    const key = rtl && event.key === "ArrowRight" ? "ArrowLeft" : rtl && event.key === "ArrowLeft" ? "ArrowRight" : event.key

    if (key === "ArrowDown") moveTo(visible[at + 1])
    else if (key === "ArrowUp") moveTo(visible[at - 1])
    else if (key === "ArrowRight") {
      if (node.isParent && !expandedSet.has(node.id)) setOpen(node, true)
      else if (node.isParent && node.children?.length) focusItem(node.children[0].id)
    } else if (key === "ArrowLeft") {
      if (node.isParent && expandedSet.has(node.id)) setOpen(node, false)
      else if (node.parentId !== null) focusItem(node.parentId)
    } else if (key === "Home" || key === "End") {
      const to = key === "Home" ? visible[0] : visible[visible.length - 1]
      if (mod && event.shiftKey && ranged && to) {
        setAnchor(node.id, selectedSet)
        selectRange(node.id, to.id)
        focusItem(to.id)
      } else moveTo(to)
    } else if (key === "Enter") activate(node, event)
    else if (key === " ") {
      if (selectionMode === "none") activate(node, event)
      else choose(node, event.shiftKey)
    } else if (key === "*") {
      const siblings = node.parentId === null ? index.roots : (index.byId.get(node.parentId)?.children ?? [])
      const open = siblings.filter((n) => n.isParent && !n.item.disabled && !expandedSet.has(n.id)).map((n) => n.id)
      if (open.length) setExpanded([...expandedIds, ...open])
    } else if (mod && key.toLowerCase() === "a" && multiple) {
      const all = checkboxes ? index.roots.flatMap(checkableIds) : visible.filter((n) => !n.item.disabled).map((n) => n.id)
      const everything = all.every((id) => selectedSet.has(id))
      setSelected(everything ? [...selectedSet].filter((id) => !all.includes(id)) : [...selectedSet, ...all])
    } else if (isPrintable(event)) {
      typeAhead(event.key, at)
    } else return
    event.preventDefault()
  }

  // Type-ahead: letters typed within half a second build a prefix; the same letter again cycles.
  const typed = React.useRef({ text: "", timer: 0 })
  function typeAhead(char: string, at: number) {
    const t = typed.current
    window.clearTimeout(t.timer)
    t.text += char.toLowerCase()
    t.timer = window.setTimeout(() => (t.text = ""), 500)
    const cycling = [...t.text].every((c) => c === t.text[0])
    const query = cycling ? t.text[0] : t.text
    const start = cycling ? at + 1 : at
    for (let k = 0; k < visible.length; k++) {
      const node = visible[(start + k) % visible.length]
      if (node.item.label.toLowerCase().startsWith(query)) {
        focusItem(node.id)
        return
      }
    }
  }

  function handleFocus(event: React.FocusEvent<HTMLUListElement>) {
    onFocus?.(event)
    const target = event.target as HTMLElement
    if (target.getAttribute("role") !== "treeitem" || target.closest('[role="tree"]') !== event.currentTarget) return
    const id = target.dataset.itemId
    if (id !== undefined && id !== activeId) setActiveId(id)
  }

  function renderNodes(nodes: TreeNode<T>[]): React.ReactNode {
    return nodes.map((node) => {
      const { item, id, level } = node
      const open = node.isParent && expandedSet.has(id)
      const disabled = !!item.disabled
      const state: TreeViewItemState = {
        level,
        isParent: node.isParent,
        expanded: open,
        selected: !checkboxes && selectionMode !== "none" && selectedSet.has(id),
        checked: checkboxes ? (checkState.get(id) ?? false) : false,
        disabled,
        loading: loadingIds.has(id),
        failed: !!failed[id],
        current: current === id,
      }
      const rowId = `${domId(id)}-row`
      const link = item.href !== undefined && !disabled
      const Row = item.href !== undefined ? "a" : "div"
      const rowStart = `calc(${level - 1} * var(--tree-view-indent) + var(--tree-view-pad))`
      return (
        <li
          key={id}
          id={domId(id)}
          role="treeitem"
          data-slot="tree-view-item"
          data-item-id={id}
          aria-level={level}
          aria-setsize={node.setsize}
          aria-posinset={node.posinset}
          aria-expanded={node.isParent ? open : undefined}
          aria-selected={!checkboxes && selectionMode !== "none" ? state.selected : undefined}
          aria-checked={checkboxes ? state.checked : undefined}
          aria-disabled={disabled || undefined}
          aria-busy={state.loading || undefined}
          aria-current={state.current ? "page" : undefined}
          aria-labelledby={rowId}
          tabIndex={id === tabStop ? 0 : -1}
          className="outline-none [&:focus-visible>[data-slot=tree-view-row]]:inset-ring-3 [&:focus-visible>[data-slot=tree-view-row]]:inset-ring-ring/50"
        >
          <Row
            id={rowId}
            data-slot="tree-view-row"
            href={link ? item.href : undefined}
            tabIndex={Row === "a" ? -1 : undefined}
            data-selected={state.selected || undefined}
            data-current={state.current || undefined}
            data-disabled={disabled || undefined}
            onMouseDown={
              Row === "a"
                ? (event: React.MouseEvent<HTMLElement>) => {
                    // Keep focus on the treeitem, not the link inside it.
                    event.preventDefault()
                    if (event.button === 0) (event.currentTarget.parentElement as HTMLElement | null)?.focus()
                  }
                : undefined
            }
            onClick={(event: React.MouseEvent<HTMLElement>) => handleRowClick(node, event)}
            onDoubleClick={(event: React.MouseEvent<HTMLElement>) => {
              if (multiple && !disabled) onAction?.(item, event)
            }}
            style={{ "--tree-view-row-start": rowStart } as React.CSSProperties}
            className={cn(
              "group/tree-view-row flex h-8 w-full min-w-0 cursor-default items-center gap-1.5 rounded-md ps-(--tree-view-row-start) pe-2 text-start text-sm text-foreground outline-none select-none transition-colors group-data-[size=sm]/tree-view:h-7 group-data-[size=sm]/tree-view:text-[0.8rem]",
              "hover:bg-muted data-selected:bg-primary/10 data-selected:hover:bg-primary/15 data-current:bg-muted data-current:font-medium",
              "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent",
              "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              link && "cursor-pointer",
            )}
          >
            <span
              aria-hidden="true"
              data-slot="tree-view-toggle"
              onClick={(event) => {
                if (!node.isParent) return
                event.stopPropagation()
                event.preventDefault()
                setActiveId(id)
                toggleOpen(node)
              }}
              className={cn(
                "relative flex size-4 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-x-1 after:-inset-y-2",
                node.isParent && !disabled && "cursor-pointer hover:text-foreground",
              )}
            >
              {state.loading ? (
                <LoaderCircleIcon className="size-4 animate-spin" />
              ) : node.isParent ? (
                <ChevronRightIcon className={cn("size-4 transition-transform duration-150", open ? "rotate-90" : "rtl:rotate-180")} />
              ) : null}
            </span>
            {checkboxes ? (
              <span
                aria-hidden="true"
                data-slot="tree-view-checkbox"
                data-state={state.checked === "mixed" ? "indeterminate" : state.checked ? "checked" : "unchecked"}
                className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-input text-primary-foreground transition-colors dark:bg-input/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary dark:data-[state=checked]:bg-primary dark:data-[state=indeterminate]:bg-primary"
              >
                {state.checked === "mixed" ? (
                  <MinusIcon className="size-3" strokeWidth={3} />
                ) : state.checked ? (
                  <CheckIcon className="size-3" strokeWidth={3} />
                ) : null}
              </span>
            ) : null}
            {renderItem ? (
              renderItem(item, state)
            ) : (
              <>
                {item.icon ? <TreeViewItemIcon>{item.icon}</TreeViewItemIcon> : null}
                <TreeViewItemLabel>{item.label}</TreeViewItemLabel>
              </>
            )}
            {state.failed ? (
              <>
                <TriangleAlertIcon aria-hidden="true" className="ms-auto size-4 text-destructive" />
                <span className="sr-only">, {messages.failed(item.label)}</span>
              </>
            ) : null}
            {multiple && !checkboxes && state.selected ? <CheckIcon aria-hidden="true" className="ms-auto size-4 text-primary" /> : null}
          </Row>
          {open && node.children?.length ? (
            <ul
              role="group"
              data-slot="tree-view-group"
              style={{ "--tree-view-guide": `calc(${rowStart} + 0.5rem - 0.5px)` } as React.CSSProperties}
              className={cn(
                "relative",
                guides && "before:pointer-events-none before:absolute before:inset-y-0 before:start-(--tree-view-guide) before:w-px before:bg-border",
              )}
            >
              {renderNodes(node.children)}
            </ul>
          ) : null}
        </li>
      )
    })
  }

  return (
    <>
      <ul
        role="tree"
        aria-multiselectable={multiple || undefined}
        data-slot="tree-view"
        data-size={size}
        className={cn("group/tree-view flex w-full min-w-0 flex-col [--tree-view-indent:--spacing(5)] [--tree-view-pad:--spacing(1.5)]", className)}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        {...props}
      >
        {renderNodes(index.roots)}
      </ul>
      {lazy ? (
        <div role="status" aria-live="polite" data-slot="tree-view-status" className="sr-only">
          {status}
        </div>
      ) : null}
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// Row content, for renderItem

/** The icon before a label, muted and 16px. */
function TreeViewItemIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden="true"
      data-slot="tree-view-icon"
      className={cn("flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    />
  )
}

/** The label: takes the free width and truncates. */
function TreeViewItemLabel({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="tree-view-label" className={cn("min-w-0 flex-1 truncate", className)} {...props} />
}

/** Small muted text at the end of the row, such as a count, a size or a status letter. */
function TreeViewItemMeta({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="tree-view-meta" className={cn("ms-auto shrink-0 text-xs text-muted-foreground tabular-nums", className)} {...props} />
}

type TreeViewHighlightProps = Omit<React.ComponentProps<"span">, "children"> & {
  text: string
  /** Marked wherever it appears in text, ignoring case. */
  query: string
}

/** Text with every match of a search marked, for a filtered tree. */
function TreeViewHighlight({ text, query, className, ...props }: TreeViewHighlightProps) {
  const q = query.trim().toLowerCase()
  const parts: React.ReactNode[] = []
  if (q) {
    const lower = text.toLowerCase()
    let from = 0
    for (let at = lower.indexOf(q); at !== -1; at = lower.indexOf(q, from)) {
      if (at > from) parts.push(text.slice(from, at))
      parts.push(
        <mark key={at} className="rounded-[3px] bg-primary/15 text-foreground">
          {text.slice(at, at + q.length)}
        </mark>,
      )
      from = at + q.length
    }
    if (from < text.length) parts.push(text.slice(from))
  }
  return (
    <span data-slot="tree-view-highlight" className={cn("min-w-0 flex-1 truncate", className)} {...props}>
      {q ? parts : text}
    </span>
  )
}

// ---------------------------------------------------------------------------------------------
// Helpers for the data

/** The item with this id, anywhere in the tree. */
function findTreeItem<T extends TreeViewItem>(items: readonly T[], id: string): T | undefined {
  for (const item of items) {
    if (item.id === id) return item
    const found = item.children ? findTreeItem(item.children as readonly T[], id) : undefined
    if (found) return found
  }
  return undefined
}

/** The ids of an item's ancestors, outermost first: open them to show the item. */
function getTreeAncestorIds(items: readonly TreeViewItem[], id: string): string[] {
  for (const item of items) {
    if (item.id === id) return []
    if (item.children) {
      const path = getTreeAncestorIds(item.children, id)
      if (path.length || item.children.some((child) => child.id === id)) return [item.id, ...path]
    }
  }
  return []
}

/** Every item that has children, e.g. to open them all. */
function getTreeParentIds(items: readonly TreeViewItem[]): string[] {
  return items.flatMap((item) => (item.children?.length ? [item.id, ...getTreeParentIds(item.children)] : []))
}

/**
 * Keeps the items that match and their ancestors. A matching parent keeps all its children. Returns the
 * pruned items and `expanded`, the parents to open so every match is on screen.
 */
function filterTree<T extends TreeViewItem>(items: readonly T[], match: (item: T) => boolean): { items: T[]; expanded: string[] } {
  const expanded: string[] = []
  const walk = (list: readonly T[]): T[] =>
    list.flatMap((item) => {
      const kept = item.children ? walk(item.children as readonly T[]) : []
      if (kept.length) expanded.push(item.id)
      if (match(item)) return [item]
      return kept.length ? [{ ...item, children: kept }] : []
    })
  return { items: walk(items), expanded }
}

export {
  TreeView,
  TreeViewHighlight,
  TreeViewItemIcon,
  TreeViewItemLabel,
  TreeViewItemMeta,
  filterTree,
  findTreeItem,
  getTreeAncestorIds,
  getTreeParentIds,
  type TreeViewItem,
  type TreeViewItemState,
  type TreeViewMessages,
  type TreeViewProps,
  type TreeViewSelectionMode,
}
