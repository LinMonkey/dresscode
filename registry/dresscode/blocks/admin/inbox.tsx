"use client"

// The inbox: what customers write to the store. The conversations are on the left (search, and All or
// Unread), the open one on the right with its order beside the subject, so an answer starts from the facts.
// Reading a conversation marks it read and the sidebar's count drops; an answer is added to the thread.
// The open conversation lives in the URL (?id=). On a narrow panel the list stands alone and a pick opens
// the thread in its place, with a way back.
import { ChevronLeft, Copy, Link2, MailWarning, MoreHorizontal, Send, UserRound } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type Ref } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

import { useAdmin } from "./context"
import { CONVERSATIONS, STORES, customerById, money, placedOn, type Conversation, type Order } from "./data"
import { Param, SearchBox, Segmented, writeParam } from "./parts"
import { linkOrder, markRead, markUnread, sendReply, useConversations, useOrders } from "./state"
import { setStore } from "./store"
import { EmptyScene, Page, PersonMark, StatusBadge, bare, flat, overlay } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Tab = "all" | "unread"

/** "2:06 PM" for a message of today, "Dec 5" for an older one. */
const shortTime = (at: string) => (at.startsWith("Today, ") ? at.slice(7) : at.split(",")[0])
const firstName = (name: string) => name.split(" ")[0]

/** Answers you write often. A press puts one in the box, ready to edit. */
const CANNED: { label: string; text: (name: string) => string }[] = [
  { label: "On it", text: (n) => `Hi ${n}, thanks for writing. I am looking into this now and will get back to you today.` },
  {
    label: "Offer an exchange",
    text: (n) => `Hi ${n}, we can swap it at no cost. I have emailed you a prepaid return label, and the new one ships as soon as the first is on its way back.`,
  },
  { label: "Ask for the order number", text: (n) => `Hi ${n}, happy to help. Could you send me your order number so I can look it up?` },
]

export function InboxScreen() {
  const { store } = useAdmin()
  const conversations = useConversations()
  if (store !== STORES[0].id || !conversations.length) {
    return (
      <Page title="Inbox">
        <div className="ad-card">
          <EmptyScene
            cut="towel-sand"
            title="All folded and put away"
            body="No messages yet. When a customer writes to the store, the conversation opens here with their order beside it."
            actions={
              store !== STORES[0].id ? (
                <Button variant="outline" onClick={() => setStore(STORES[0].id)}>
                  Back to {STORES[0].name}
                </Button>
              ) : null
            }
          />
        </div>
      </Page>
    )
  }
  return <Inbox conversations={conversations} />
}

function Inbox({ conversations }: { conversations: Conversation[] }) {
  // The conversation that was opened, by a press or by ?id= in the URL. None until then.
  const [open, setOpen] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>("all")
  const [query, setQuery] = useState("")
  const thread = useRef<HTMLElement>(null)
  const orders = useOrders()

  const all = conversations
  const unread = all.filter((c) => c.unread).length
  const q = query.trim().toLowerCase()
  const rows = all.filter(
    (c) => (tab === "all" || c.unread) && (!q || `${customerById(c.customer)?.name ?? ""} ${c.subject} ${c.messages.map((m) => m.text).join(" ")}`.toLowerCase().includes(q)),
  )
  // On a wide panel the first conversation is on screen before anything is picked.
  const shown = all.find((c) => c.id === open) ?? all[0]
  const shownId = shown.id

  const fromUrl = useCallback((v: string | null) => setOpen(v && CONVERSATIONS.some((c) => c.id === v) ? v : null), [])
  const pick = (id: string) => {
    setOpen(id)
    markRead(id)
    writeParam("id", id)
  }
  const back = () => {
    setOpen(null)
    writeParam("id", null)
  }
  // A conversation is read once its thread is on screen: at once on a wide panel, after a pick on a narrow one.
  useEffect(() => {
    if (thread.current && thread.current.offsetParent !== null) markRead(shownId)
  }, [shownId, open])

  return (
    <Page title="Inbox" sub={unread ? `${unread} unread of ${all.length} conversations` : `${all.length} conversations, all read`}>
      <style href="dc-admin-inbox" precedence="default">
        {CSS}
      </style>
      <Param name="id" onValue={fromUrl} />
      <div className="ad-card ad-ib" data-open={open ? "true" : "false"}>
        <div className="ad-ib-list">
          <div className="ad-ib-tools">
            <Segmented
              label="Which conversations"
              value={tab}
              onValueChange={setTab}
              options={[
                { value: "all", label: "All", count: all.length },
                { value: "unread", label: "Unread", count: unread },
              ]}
            />
            <SearchBox value={query} onChange={setQuery} placeholder="Search names and messages" label="Search the inbox" className="max-w-none!" />
          </div>
          {rows.length ? (
            <ul key={`${tab} ${q}`} className="ad-ib-rows" aria-label="Conversations">
              {rows.map((c, i) => {
                const name = customerById(c.customer)?.name ?? "Customer"
                const last = c.messages[c.messages.length - 1]
                return (
                  <li key={c.id} style={vars({ "--i": i })}>
                    <Button
                      type="button"
                      variant="link"
                      aria-current={shownId === c.id ? "true" : undefined}
                      data-unread={c.unread ? "" : undefined}
                      onClick={() => pick(c.id)}
                      className={cn(bare, "ad-ib-row")}
                    >
                      <PersonMark name={name} className="size-9" />
                      <span className="ad-ib-row-text">
                        <span className="ad-ib-row-top">
                          <span className="ad-ib-row-name">{name}</span>
                          <span className="ad-ib-row-time">{shortTime(last.at)}</span>
                        </span>
                        <span className="ad-ib-row-subject">{c.subject}</span>
                        <span className="ad-ib-row-snip">
                          {last.from === "store" ? "You: " : ""}
                          {last.text}
                        </span>
                      </span>
                      {c.unread ? (
                        <span className="ad-ib-dot">
                          <span className="sr-only">Unread</span>
                        </span>
                      ) : null}
                    </Button>
                  </li>
                )
              })}
            </ul>
          ) : q ? (
            <EmptyScene
              cut="soap"
              heading="h3"
              title="Clean out of matches"
              body={`No conversation matches “${query.trim()}”. Try a name, a subject or a word from the message.`}
              actions={
                <Button variant="outline" onClick={() => setQuery("")}>
                  Clear the search
                </Button>
              }
            />
          ) : (
            <div className="ad-ib-clear">
              <p className="font-semibold">Nothing unread</p>
              <p className="text-muted-foreground">You have read every message. The kettle can go on.</p>
              <Button variant="outline" size="sm" onClick={() => setTab("all")}>
                Show all conversations
              </Button>
            </div>
          )}
        </div>

        <Thread
          key={shownId}
          ref={thread}
          conversation={shown}
          order={shown.order ? orders.find((o) => o.id === shown.order) : undefined}
          orders={orders}
          onBack={back}
          onUnread={() => {
            markUnread(shownId)
            toast("Marked as unread", { description: "It stays at the top of Unread until you open it again." })
          }}
        />
      </div>
    </Page>
  )
}

/* The open conversation ----------------------------------------------------------------------- */

function Thread({
  ref,
  conversation: c,
  order,
  orders,
  onBack,
  onUnread,
}: {
  ref: Ref<HTMLElement>
  conversation: Conversation
  order?: Order
  orders: Order[]
  onBack: () => void
  onUnread: () => void
}) {
  const { href } = useAdmin()
  const [draft, setDraft] = useState("")
  const scroller = useRef<HTMLOListElement>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const person = customerById(c.customer)
  const name = person?.name ?? "Customer"
  const first = firstName(name)
  const count = c.messages.length

  // The newest message is at the foot of the thread: start there, and follow each answer down.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) el.scrollTop = el.scrollHeight
  }, [count])

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    const text = draft.trim()
    if (!text) {
      box.current?.focus()
      return
    }
    sendReply(c.id, text)
    setDraft("")
  }

  return (
    <section ref={ref} className="ad-ib-thread" aria-label={`${c.subject}: conversation with ${name}`}>
      <header className="ad-ib-head">
        <Button variant="ghost" size="sm" className={cn(flat, "ad-narrow ad-ib-back")} onClick={onBack} aria-label="Back to the inbox">
          <ChevronLeft /> Inbox
        </Button>
        <div className="ad-ib-who">
          <PersonMark name={name} className="size-10" />
          <div className="grid min-w-0 leading-snug">
            <h2 className="truncate text-[16px] font-semibold">{c.subject}</h2>
            <p className="truncate text-[13px] text-muted-foreground">
              {person ? (
                <Link href={href("customer", { id: person.id })} className="ad-link">
                  {name}
                </Link>
              ) : (
                name
              )}
              {person ? ` · ${person.email}` : ""}
            </p>
          </div>
        </div>
        <div className="ad-ib-head-end">
          {order ? (
            <Link href={href("order", { id: String(order.id) })} className="ad-ib-order" aria-label={`Order #${order.id}, ${money(order.total, true)}, ${order.status}`}>
              <span className="font-semibold">#{order.id}</span>
              <span className="text-muted-foreground">{money(order.total, true)}</span>
              <StatusBadge status={order.status} />
            </Link>
          ) : (
            <LinkOrder conversation={c} orders={orders} first={first} />
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className={flat} aria-label="More for this conversation" />}>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={onUnread}>
                  <MailWarning /> Mark as unread
                </DropdownMenuItem>
              </DropdownMenuGroup>
              {person ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link href={href("customer", { id: person.id })} />}>
                      <UserRound /> Open the customer
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        void navigator.clipboard?.writeText(person.email)
                        toast(`Copied ${person.email}`)
                      }}
                    >
                      <Copy /> Copy the email
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <ol ref={scroller} className="ad-ib-msgs">
        {c.messages.map((m, i) => (
          <li key={i} className="ad-ib-msg" data-from={m.from} style={vars({ "--i": m.at === "Just now" ? 0 : Math.min(i, 5) })}>
            <p className="ad-ib-bubble">
              <span className="sr-only">{m.from === "store" ? "You: " : `${first}: `}</span>
              {m.text}
            </p>
            <span className="ad-ib-at">{m.at}</span>
          </li>
        ))}
      </ol>

      <form className="ad-ib-reply" onSubmit={send}>
        <div className="ad-ib-canned">
          {CANNED.map((r) => (
            <Button
              key={r.label}
              type="button"
              variant="outline"
              size="xs"
              className="h-7 rounded-full px-2.5 text-[12.5px]"
              onClick={() => {
                setDraft(r.text(first))
                box.current?.focus()
              }}
            >
              {r.label}
            </Button>
          ))}
          <span className="ad-ib-hint ad-wide">Ctrl Enter sends</span>
        </div>
        <InputGroup className="bg-card">
          <InputGroupTextarea
            ref={box}
            aria-label={`Write to ${first}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send()
            }}
            placeholder={`Write to ${first}`}
            className="max-h-[168px] min-h-[64px] text-[14.5px]"
          />
          <InputGroupAddon align="inline-end">
            {/* Not disabled when the box is empty: a disabled control dims the whole group. Sending nothing does nothing. */}
            <InputGroupButton type="submit" variant="default" size="sm" className="h-8 px-3 aria-disabled:opacity-50" aria-disabled={!draft.trim()}>
              <Send /> Send
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </section>
  )
}

/** A conversation without an order gets one here: the customer's own orders first, or any order by its number. */
function LinkOrder({ conversation: c, orders, first }: { conversation: Conversation; orders: Order[]; first: string }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const q = query.trim().replace("#", "").toLowerCase()
  const found = useMemo(() => {
    if (!q)
      return orders
        .filter((o) => o.customer === c.customer)
        .slice(-6)
        .reverse()
    return orders
      .filter((o) => `${o.id} ${customerById(o.customer)?.name ?? ""}`.toLowerCase().includes(q))
      .slice(-6)
      .reverse()
  }, [orders, c.customer, q])
  return (
    // Modal: while it is open the page behind does not scroll.
    <Popover
      modal
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setQuery("")
      }}
    >
      <PopoverTrigger render={<Button variant="outline" size="sm" className="h-8" />}>
        <Link2 /> Link an order
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className={cn(overlay, "w-[min(340px,calc(100vw-1.5rem))] gap-0 p-0")}>
        <Command shouldFilter={false} className="rounded-none! bg-transparent p-1">
          <CommandInput value={query} onValueChange={setQuery} placeholder="Order number or customer" />
          <CommandList className="mt-1 max-h-[264px] overscroll-contain">
            <CommandEmpty className="px-4 py-5 text-center text-[13.5px] text-muted-foreground">
              {q ? `No order matches “${query.trim()}”.` : `${first} has no orders in the last 30 days. Type a number to find another.`}
            </CommandEmpty>
            {found.length ? (
              <CommandGroup heading={q ? "Orders" : `${first}'s orders`}>
                {found.map((o) => (
                  <CommandItem
                    key={o.id}
                    value={`order ${o.id}`}
                    onSelect={() => {
                      linkOrder(c.id, o.id)
                      setOpen(false)
                      toast.success(`Order #${o.id} linked`, { description: "It now shows beside the subject, with its status." })
                    }}
                  >
                    <span className="dc-num w-[52px] font-semibold">#{o.id}</span>
                    <span className="grid min-w-0 leading-snug">
                      <span className="truncate">{customerById(o.customer)?.name}</span>
                      <span className="truncate text-[12.5px] text-muted-foreground">{placedOn(o)}</span>
                    </span>
                    <span className="ml-auto shrink-0 tabular-nums">{money(o.total, true)}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ) : null}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

/* Styles for this screen only. The shared ones (cards, badges, what moves) are in styles.ts. */
const CSS = `
/* Two panes in one card: the list, and the open conversation. Each scrolls on its own. */
/* The panes fill the window, so the page keeps its plain foot and the panes stop short of anything that
   floats there (--ad-foot: the demo's theme bar; nothing in your app). */
.ad-page:has(> .ad-ib) {
  padding-bottom: 28px;
}
.ad-ib {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow: hidden;
}
.ad-ib-list,
.ad-ib-thread {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.ad-ib-tools {
  display: grid;
  gap: 8px;
  padding: 12px;
  border-bottom: 1px solid var(--border);
}
.ad-ib-rows {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

/* ---- a conversation in the list ---- */

.ad-ib-row.ad-ib-row {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  color: var(--foreground);
  font-weight: 400;
  text-align: left;
}
.ad-ib-row.ad-ib-row:hover {
  background: color-mix(in oklab, var(--foreground) 3.5%, transparent);
}
.ad-ib-row.ad-ib-row:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}
.ad-ib-row-text {
  display: grid;
  flex: 1;
  gap: 1px;
  min-width: 0;
  line-height: 1.38;
}
.ad-ib-row-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}
.ad-ib-row-name,
.ad-ib-row-subject,
.ad-ib-row-snip {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-ib-row-name {
  font-size: 14px;
  font-weight: 500;
}
.ad-ib-row-time {
  flex-shrink: 0;
  color: var(--muted-foreground);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}
.ad-ib-row-subject {
  font-size: 13.5px;
}
.ad-ib-row-snip {
  color: var(--muted-foreground);
  font-size: 13px;
}
/* Unread: the name and the subject go bold, and a dot stands at the end of the row. */
.ad-ib-row[data-unread] .ad-ib-row-name,
.ad-ib-row[data-unread] .ad-ib-row-subject {
  font-weight: 700;
}
.ad-ib-row[data-unread] .ad-ib-row-time {
  color: var(--foreground);
  font-weight: 600;
}
.ad-ib-dot {
  flex-shrink: 0;
  align-self: center;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--dc-accent);
}
.dc-brutal .ad-ib-dot {
  border: 1.5px solid var(--dc-ink);
  width: 11px;
  height: 11px;
}
.ad-ib-clear {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 40px 20px;
  font-size: 14px;
  text-align: center;
}
.ad-ib-clear [data-slot="button"] {
  margin-top: 10px;
}

/* ---- the open conversation: who and which order, the messages, the answer ---- */

.ad-ib-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}
.ad-ib-who {
  display: flex;
  flex: 1 1 220px;
  align-items: center;
  gap: 11px;
  min-width: 0;
}
.ad-ib-head-end {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}
.ad-ib-order {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 5px 0 11px;
  border: 1px solid var(--input);
  border-radius: 999px;
  background: var(--card);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.ad-ib-order:hover {
  border-color: var(--foreground);
}
.ad-ib-order:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
.dc-brutal .ad-ib-order {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 2px 2px 0 var(--dc-ink);
}
.ad-ib-msgs {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  padding: 18px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
/* The first message sits at the top; a short thread leaves the room under it. */
.ad-ib-msg {
  display: grid;
  justify-items: start;
  gap: 3px;
  max-width: min(80%, 580px);
}
.ad-ib-msg[data-from="store"] {
  align-self: flex-end;
  justify-items: end;
}
.ad-ib-bubble {
  padding: 9px 13px;
  border-radius: calc(var(--radius) + 6px);
  border-bottom-left-radius: 4px;
  border: 1px solid var(--border);
  background: var(--muted);
  font-size: 14.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.ad-ib-msg[data-from="store"] .ad-ib-bubble {
  border-bottom-right-radius: 4px;
  border-bottom-left-radius: calc(var(--radius) + 6px);
  border-color: transparent;
  background: var(--primary);
  color: var(--primary-foreground);
}
.dc-brutal .ad-ib-bubble {
  border: 1.5px solid var(--dc-ink);
  background: var(--card);
}
.dc-brutal .ad-ib-msg[data-from="store"] .ad-ib-bubble {
  border-color: var(--dc-ink);
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
  box-shadow: 2px 2px 0 var(--dc-ink);
}
.ad-ib-at {
  padding-inline: 4px;
  color: var(--muted-foreground);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}
.ad-ib-reply {
  display: grid;
  gap: 8px;
  padding: 10px 14px 12px;
  border-top: 1px solid var(--border);
}
.ad-ib-canned {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.ad-ib-hint {
  margin-left: auto;
  color: var(--muted-foreground);
  font-size: 12.5px;
}

/* A wide panel: both panes, as tall as the window leaves room for. The open conversation is marked in the list. */
@container ad (width >= 760px) {
  .ad-ib {
    grid-template-columns: clamp(280px, 36%, 380px) minmax(0, 1fr);
    height: max(440px, calc(100svh - 150px - var(--ad-foot, 0px)));
  }
  .ad-ib-list {
    border-right: 1px solid var(--border);
  }
  .ad-ib-row.ad-ib-row[aria-current="true"] {
    background: color-mix(in oklab, var(--dc-accent) 11%, transparent);
    box-shadow: inset 3px 0 0 var(--ad-solid);
  }
  .dc-brutal .ad-ib-row.ad-ib-row[aria-current="true"] {
    background: var(--dc-highlight);
    color: var(--dc-highlight-fg);
    box-shadow: inset 4px 0 0 var(--dc-ink);
  }
  .dc-brutal .ad-ib-row[aria-current="true"] .ad-ib-row-snip,
  .dc-brutal .ad-ib-row[aria-current="true"] .ad-ib-row-time {
    color: inherit;
  }
}
/* A narrow panel: the list alone and as long as it is, or the open conversation alone, as tall as the screen. */
@container ad (width < 760px) {
  .ad-ib[data-open="true"] .ad-ib-list,
  .ad-ib[data-open="false"] .ad-ib-thread {
    display: none;
  }
  .ad-ib[data-open="true"] {
    height: max(420px, calc(100svh - 142px - var(--ad-foot, 0px)));
  }
  .ad-ib-rows {
    overflow: visible;
  }
  .ad-ib-head-end {
    order: 2;
  }
  .ad-ib-who {
    flex-basis: 100%;
    order: 3;
  }
  .ad-ib-msg {
    max-width: 88%;
  }
}

@keyframes ad-ib-in {
  from {
    opacity: 0;
    transform: translateY(9px) scale(0.96);
  }
}
@keyframes ad-ib-dot {
  from {
    scale: 0;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-ib-row.ad-ib-row {
    transition: background-color 0.15s;
  }
  .ad-ib-rows > li {
    animation: ad-rise 0.3s var(--ad-ease) backwards;
    animation-delay: calc(min(var(--i, 0), 10) * 22ms);
  }
  .ad-ib-dot {
    animation: ad-ib-dot 0.3s var(--ad-ease) backwards;
  }
  /* A message comes in from its own corner: the customer's from the left, yours from the right. */
  .ad-ib-msg {
    transform-origin: 0 100%;
    animation: ad-ib-in 0.34s var(--ad-ease) backwards;
    animation-delay: calc(var(--i, 0) * 45ms);
  }
  .ad-ib-msg[data-from="store"] {
    transform-origin: 100% 100%;
  }
  .ad-ib-order {
    transition: border-color 0.15s;
  }
}
`
