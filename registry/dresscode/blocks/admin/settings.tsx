"use client"

// Settings, in five tabs; the open one lives in the URL (?tab=team), so a link can land on it.
// Store: the profile a customer sees, saved only when something changed and only when it is valid.
// Account: your details, a new password (the same rules as sign up) and light or dark.
// Team: who can sign in, what they may do, and invites that are still waiting.
// Plan and billing: the plan, how much of it is used, the other plans, the card and the invoices.
// Notifications: what the store tells you about, by email and as a push.
// Everything is kept on this screen while you click around; point the handlers at your API.
import { Bell, Check, CircleAlert, Clock, CreditCard, Download, Mail, MoreHorizontal, Send, Store, Trash2, UserPlus, UserRound, Users, type LucideIcon } from "lucide-react"
import { useCallback, useId, useState, type CSSProperties, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { PasswordField, PasswordRules, emailError, passwordOk } from "./auth"
import {
  ALERTS,
  BILLING,
  CURRENCIES,
  INVOICES,
  ME,
  ORDERS_THIS_MONTH,
  PLANS,
  ROLES,
  STORE_PROFILE,
  TEAM,
  TIMEZONES,
  money,
  type Alert,
  type Member,
  type Plan,
  type Role,
} from "./data"
import { setMode, useMode, type Mode } from "./mode"
import { FormRow, Param, Pick, Segmented, choices, writeParam } from "./parts"
import { Page, PersonMark, flat, overlay } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties
const focus = (id: string) => document.getElementById(id)?.focus()

type Tab = "store" | "account" | "team" | "billing" | "notifications"
const TABS: { value: Tab; label: string; icon: LucideIcon }[] = [
  { value: "store", label: "Store", icon: Store },
  { value: "account", label: "Account", icon: UserRound },
  { value: "team", label: "Team", icon: Users },
  { value: "billing", label: "Plan and billing", icon: CreditCard },
  { value: "notifications", label: "Notifications", icon: Bell },
]
const isTab = (v: string | null): v is Tab => TABS.some((t) => t.value === v)

export function SettingsScreen() {
  const [tab, setTab] = useState<Tab>("store")
  // The team and the plan are shared by two tabs: an invite uses a seat, and a plan sets how many there are.
  const [team, setTeam] = useState<Member[]>(TEAM)
  const [planId, setPlanId] = useState(BILLING.plan)
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[0]

  const fromUrl = useCallback((v: string | null) => setTab(isTab(v) ? v : "store"), [])
  const open = (t: Tab) => {
    setTab(t)
    writeParam("tab", t === "store" ? null : t)
  }

  return (
    <Page title="Settings" sub="The store, the people who run it, the plan, and what you hear about">
      <style href="dc-admin-settings" precedence="default">
        {CSS}
      </style>
      <Param name="tab" onValue={fromUrl} />
      <Tabs value={tab} onValueChange={(v) => open(v as Tab)} className="gap-5">
        <TabsList variant="line" className="ad-st-tabs" aria-label="Settings">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value} className="ad-st-tab">
              <t.icon aria-hidden="true" /> {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {/* The tabs stay mounted, so what you typed on one is still there when you come back to it. */}
        <TabsContent value="store" keepMounted className="ad-st-panel">
          <StoreTab />
        </TabsContent>
        <TabsContent value="account" keepMounted className="ad-st-panel">
          <AccountTab />
        </TabsContent>
        <TabsContent value="team" keepMounted className="ad-st-panel">
          <TeamTab team={team} setTeam={setTeam} plan={plan} onPlans={() => open("billing")} />
        </TabsContent>
        <TabsContent value="billing" keepMounted className="ad-st-panel">
          <BillingTab plan={plan} setPlan={setPlanId} seats={team.length} />
        </TabsContent>
        <TabsContent value="notifications" keepMounted className="ad-st-panel">
          <AlertsTab />
        </TabsContent>
      </Tabs>
    </Page>
  )
}

/** One part of a tab: what it is and a line about it on the left, the work on the right (stacked on a narrow panel). */
function Part({ title, about, children }: { title: string; about: ReactNode; children: ReactNode }) {
  const id = useId()
  return (
    <section className="ad-st-part" aria-labelledby={id}>
      <div className="ad-st-about">
        <h2 id={id}>{title}</h2>
        <p>{about}</p>
      </div>
      <div className="ad-st-work">{children}</div>
    </section>
  )
}

/** The foot of a form: whether there is anything to save, and the buttons that do it or drop it. */
function SaveBar({ dirty, onDiscard, label = "Save changes" }: { dirty: boolean; onDiscard: () => void; label?: string }) {
  return (
    <div className="ad-st-save">
      <p data-dirty={dirty ? "" : undefined} role="status">
        {dirty ? <span className="ad-st-dot" aria-hidden="true" /> : <Check aria-hidden="true" />}
        {dirty ? "You have changes that are not saved" : "Everything is saved"}
      </p>
      <div className="flex gap-2">
        <Button type="button" variant="ghost" className={flat} disabled={!dirty} onClick={onDiscard}>
          Discard
        </Button>
        <Button type="submit" disabled={!dirty}>
          {label}
        </Button>
      </div>
    </div>
  )
}

/* Store -------------------------------------------------------------------------------------- */

type Profile = typeof STORE_PROFILE
const DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i
const ABOUT_MOST = 160

function StoreTab() {
  const id = useId()
  const [saved, setSaved] = useState<Profile>(STORE_PROFILE)
  const [form, setForm] = useState<Profile>(STORE_PROFILE)
  const [tried, setTried] = useState(false)
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = (Object.keys(form) as (keyof Profile)[]).some((k) => form[k] !== saved[k])

  const errors = {
    name: form.name.trim() ? null : "The store needs a name.",
    domain: !form.domain.trim() ? "Enter the address of the shop." : DOMAIN.test(form.domain.trim()) ? null : "Use an address like hollis.shop, without spaces.",
    email: emailError(form.email)?.replace("your email", "a support email") ?? null,
    about: form.about.length > ABOUT_MOST ? `Keep it to ${ABOUT_MOST} characters.` : null,
  }
  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const first = (["name", "domain", "email", "about"] as const).find((k) => errors[k])
    if (first) return focus(`${id}-${first}`)
    const next = { ...form, name: form.name.trim(), domain: form.domain.trim().toLowerCase(), email: form.email.trim() }
    setForm(next)
    setSaved(next)
    setTried(false)
    toast.success("Store profile saved", { description: "Receipts and emails use it from now on." })
  }
  const bad = (k: keyof typeof errors) => (tried && errors[k] ? true : undefined)

  return (
    <form onSubmit={save} noValidate className="ad-st-parts">
      <Part title="Store profile" about="What customers see on receipts, in emails and at the top of the shop.">
        <div className="ad-card ad-st-fields">
          <FormRow label="Store name" htmlFor={`${id}-name`} error={tried ? errors.name : null}>
            <Input id={`${id}-name`} value={form.name} onChange={(e) => set("name", e.target.value)} aria-invalid={bad("name")} className="ad-st-input" />
          </FormRow>
          <FormRow label="Shop address" htmlFor={`${id}-domain`} error={tried ? errors.domain : null}>
            <InputGroup className="ad-st-input">
              <InputGroupAddon>
                <InputGroupText>https://</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id={`${id}-domain`}
                value={form.domain}
                onChange={(e) => set("domain", e.target.value)}
                aria-invalid={bad("domain")}
                autoCapitalize="none"
                spellCheck={false}
              />
            </InputGroup>
          </FormRow>
          <FormRow label="Support email" htmlFor={`${id}-email`} error={tried ? errors.email : null} hint="Customers reply to this address.">
            <Input id={`${id}-email`} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={bad("email")} className="ad-st-input" />
          </FormRow>
          <FormRow label="Currency" htmlFor={`${id}-currency`} hint="Prices and reports use it.">
            <Pick id={`${id}-currency`} value={form.currency} onChange={(v) => set("currency", v)} options={choices(...CURRENCIES)} className="ad-st-input w-full" />
          </FormRow>
          <FormRow
            label="In a sentence"
            htmlFor={`${id}-about`}
            error={tried ? errors.about : null}
            hint={
              <span className="tabular-nums">
                {form.about.length} of {ABOUT_MOST} characters. Search engines and link previews show it.
              </span>
            }
            className="ad-st-wide"
          >
            <Textarea id={`${id}-about`} value={form.about} onChange={(e) => set("about", e.target.value)} aria-invalid={bad("about")} className="min-h-[72px] bg-card" />
          </FormRow>
        </div>
      </Part>
      <Part title="Where you ship from" about="Printed on labels and invoices. The time zone decides when a day of sales starts and ends.">
        <div className="ad-card ad-st-fields">
          <FormRow label="Street" htmlFor={`${id}-street`}>
            <Input id={`${id}-street`} value={form.street} onChange={(e) => set("street", e.target.value)} autoComplete="street-address" className="ad-st-input" />
          </FormRow>
          <FormRow label="City, state and ZIP" htmlFor={`${id}-city`}>
            <Input id={`${id}-city`} value={form.city} onChange={(e) => set("city", e.target.value)} className="ad-st-input" />
          </FormRow>
          <FormRow label="Time zone" htmlFor={`${id}-zone`}>
            <Pick id={`${id}-zone`} value={form.timezone} onChange={(v) => set("timezone", v)} options={choices(...TIMEZONES)} className="ad-st-input w-full" />
          </FormRow>
        </div>
      </Part>
      <SaveBar
        dirty={dirty}
        onDiscard={() => {
          setForm(saved)
          setTried(false)
        }}
      />
    </form>
  )
}

/* Account ------------------------------------------------------------------------------------ */

const MODES: { value: Mode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
]

function AccountTab() {
  const id = useId()
  const mode = useMode()
  const [saved, setSaved] = useState({ name: ME.name, email: ME.email })
  const [form, setForm] = useState(saved)
  const [tried, setTried] = useState(false)
  const dirty = form.name !== saved.name || form.email !== saved.email
  const errors = { name: form.name.trim() ? null : "Enter your name.", email: emailError(form.email) }

  const save = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.name) return focus(`${id}-name`)
    if (errors.email) return focus(`${id}-email`)
    const next = { name: form.name.trim(), email: form.email.trim() }
    setForm(next)
    setSaved(next)
    setTried(false)
    toast.success("Your details are saved", { description: next.email !== saved.email ? `We sent a link to ${next.email} to confirm the new address.` : undefined })
  }

  return (
    <div className="ad-st-parts">
      <Part title="Your details" about={`You sign in with this email. Your name shows on notes, replies and in the team list. You are the ${ME.role.toLowerCase()} of this store.`}>
        <form onSubmit={save} noValidate className="ad-card">
          <div className="flex items-center gap-3 border-b border-border px-3.5 py-3">
            <PersonMark name={form.name || ME.name} className="size-11" />
            <div className="grid min-w-0 leading-snug">
              <span className="truncate text-[15px] font-semibold">{form.name || ME.name}</span>
              <span className="truncate text-[13px] text-muted-foreground">
                {ME.role} · {form.email}
              </span>
            </div>
          </div>
          <div className="ad-st-fields">
            <FormRow label="Name" htmlFor={`${id}-name`} error={tried ? errors.name : null}>
              <Input
                id={`${id}-name`}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                autoComplete="name"
                aria-invalid={tried && errors.name ? true : undefined}
                className="ad-st-input"
              />
            </FormRow>
            <FormRow label="Email" htmlFor={`${id}-email`} error={tried ? errors.email : null}>
              <Input
                id={`${id}-email`}
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                autoComplete="email"
                aria-invalid={tried && errors.email ? true : undefined}
                className="ad-st-input"
              />
            </FormRow>
          </div>
          <SaveBar
            dirty={dirty}
            onDiscard={() => {
              setForm(saved)
              setTried(false)
            }}
            label="Save"
          />
        </form>
      </Part>
      <PasswordPart />
      <Part title="Appearance" about="Light or dark, for this browser. Every theme of the template has both.">
        <div className="ad-card ad-body flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px]">The admin is in {mode} mode.</p>
          <Segmented label="Appearance" value={mode} onValueChange={setMode} options={MODES} />
        </div>
      </Part>
    </div>
  )
}

function PasswordPart() {
  const id = useId()
  const [now, setNow] = useState("")
  const [next, setNext] = useState("")
  const [again, setAgain] = useState("")
  const [tried, setTried] = useState(false)
  const errors = {
    now: now ? null : "Enter the password you use today.",
    next: !next
      ? "Choose a new password."
      : !passwordOk(next)
        ? "The new password does not meet every rule yet."
        : next === now
          ? "The new password must differ from the old one."
          : null,
    again: !again ? "Type the new password once more." : again !== next ? "The two do not match." : null,
  }
  const change = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    const first = (["now", "next", "again"] as const).find((k) => errors[k])
    if (first) return focus(`${id}-${first}`)
    setNow("")
    setNext("")
    setAgain("")
    setTried(false)
    toast.success("Password changed", { description: "Other browsers you were signed in on have been signed out." })
  }
  return (
    <Part title="Password" about="Use one you do not use anywhere else. Changing it signs you out everywhere but here.">
      <form onSubmit={change} noValidate className="ad-card">
        <div className="ad-st-fields">
          <FormRow label="Current password" htmlFor={`${id}-now`} error={tried ? errors.now : null} className="ad-st-wide ad-st-half">
            <PasswordField id={`${id}-now`} value={now} onChange={setNow} invalid={tried && !!errors.now} autoComplete="current-password" className="ad-st-input" />
          </FormRow>
          <FormRow label="New password" htmlFor={`${id}-next`} error={tried ? errors.next : null}>
            <PasswordField
              id={`${id}-next`}
              value={next}
              onChange={setNext}
              invalid={tried && !!errors.next}
              autoComplete="new-password"
              describedBy={`${id}-rules`}
              className="ad-st-input"
            />
            <PasswordRules value={next} id={`${id}-rules`} />
          </FormRow>
          <FormRow label="New password, once more" htmlFor={`${id}-again`} error={tried ? errors.again : null}>
            <PasswordField id={`${id}-again`} value={again} onChange={setAgain} invalid={tried && !!errors.again} autoComplete="new-password" className="ad-st-input" />
          </FormRow>
        </div>
        <div className="ad-st-save">
          <p>
            <Check aria-hidden="true" />
            Last changed on Sep 14, 2026
          </p>
          <Button type="submit" variant="outline" disabled={!now && !next && !again}>
            Change password
          </Button>
        </div>
      </form>
    </Part>
  )
}

/* Team --------------------------------------------------------------------------------------- */

const ROLE_CHOICES = choices<Exclude<Role, "Owner">>("Admin", "Staff")

function TeamTab({ team, setTeam, plan, onPlans }: { team: Member[]; setTeam: (next: Member[]) => void; plan: Plan; onPlans: () => void }) {
  const [inviting, setInviting] = useState(false)
  // The dialog keeps the person it asked about while it closes.
  const [removing, setRemoving] = useState<Member | null>(null)
  const [asked, setAsked] = useState<Member | null>(null)
  if (removing && removing !== asked) setAsked(removing)
  const full = team.length >= plan.seats
  const waiting = team.filter((m) => m.invited).length

  const setRole = (m: Member, role: Role) => {
    if (role === m.role) return
    setTeam(team.map((x) => (x.id === m.id ? { ...x, role } : x)))
    toast.success(`${m.name} is ${role === "Admin" ? "an admin" : "staff"} now`, { description: ROLES.find((r) => r.role === role)?.can })
  }
  const resend = (m: Member) => toast.success(`Invite sent again to ${m.email}`, { description: "The link in it works for 7 days." })
  const revoke = (m: Member) => {
    const before = team
    setTeam(team.filter((x) => x.id !== m.id))
    toast(`The invite for ${m.email} is revoked`, { description: "The link they got no longer works.", action: { label: "Undo", onClick: () => setTeam(before) } })
  }
  const remove = (m: Member) => {
    setTeam(team.filter((x) => x.id !== m.id))
    setRemoving(null)
    toast.success(`${m.name} is off the team`, { description: "They are signed out and can no longer sign in." })
  }

  return (
    <div className="ad-st-parts">
      <section className="ad-card" aria-label="Team">
        <header className="ad-card-head">
          <Users aria-hidden="true" />
          <h2>Team</h2>
          <div className="ad-card-side">
            <span>
              {team.length} of {plan.seats} seats{waiting ? `, ${waiting} invited` : ""}
            </span>
            <Button size="sm" onClick={() => setInviting(true)}>
              <UserPlus /> Invite
            </Button>
          </div>
        </header>
        <Table className="ad-table">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[52px]">
                <span className="sr-only">Picture</span>
              </TableHead>
              <TableHead>Member</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Last seen</TableHead>
              <TableHead className="w-10 text-right">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {team.map((m, i) => {
              const owner = m.role === "Owner"
              return (
                <TableRow key={m.id} style={vars({ "--i": i })}>
                  <TableCell data-at="lead">
                    <PersonMark name={m.name} className="size-9" />
                  </TableCell>
                  <TableCell data-at="title">
                    <span className="font-[550]">{m.name}</span>
                    {m.id === TEAM[0].id ? <span className="ml-1.5 text-[13px] font-normal text-muted-foreground">You</span> : null}
                    <span className="ad-wide block text-[13px] font-normal text-muted-foreground">{m.email}</span>
                  </TableCell>
                  <TableCell data-at="sub" className="ad-narrow">
                    {m.role} · {m.email}
                  </TableCell>
                  <TableCell>
                    {owner ? (
                      <span className="text-muted-foreground">Owner</span>
                    ) : (
                      <Pick label={`Role of ${m.name}`} value={m.role as Exclude<Role, "Owner">} onChange={(r) => setRole(m, r)} options={ROLE_CHOICES} className="h-8 w-[104px]" />
                    )}
                  </TableCell>
                  <TableCell data-at="aside">
                    {m.invited ? (
                      <span className="inline-flex items-center gap-2">
                        <Badge variant="secondary" data-tone="wait" className="ad-status">
                          <Clock aria-hidden="true" />
                          Invited
                        </Badge>
                        <span className="ad-wide text-[13px] text-muted-foreground">{m.seen.replace(/^Invited /, "")}</span>
                      </span>
                    ) : (
                      <span className="text-[13.5px] text-muted-foreground">{m.seen}</span>
                    )}
                  </TableCell>
                  <TableCell data-at="end" className="text-right">
                    {owner ? null : (
                      <span className="inline-flex items-center justify-end gap-1">
                        {m.invited ? (
                          <span className="ad-wide inline-flex gap-1">
                            <Button variant="ghost" size="sm" className={flat} onClick={() => resend(m)}>
                              <Send /> Resend
                            </Button>
                            <Button variant="ghost" size="sm" className={flat} onClick={() => revoke(m)}>
                              Revoke
                            </Button>
                          </span>
                        ) : null}
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={<Button variant="ghost" size="icon-sm" className={cn(flat, m.invited && "ad-narrow")} aria-label={`Actions for ${m.name}`} />}
                          >
                            <MoreHorizontal />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-52">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Role</DropdownMenuLabel>
                              <DropdownMenuRadioGroup value={m.role} onValueChange={(v) => setRole(m, v as Role)}>
                                {ROLE_CHOICES.map((r) => (
                                  <DropdownMenuRadioItem key={r.value} value={r.value}>
                                    {r.label}
                                  </DropdownMenuRadioItem>
                                ))}
                              </DropdownMenuRadioGroup>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            {m.invited ? (
                              <DropdownMenuGroup>
                                <DropdownMenuItem onClick={() => resend(m)}>
                                  <Send /> Resend the invite
                                </DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onClick={() => revoke(m)}>
                                  <Trash2 /> Revoke the invite
                                </DropdownMenuItem>
                              </DropdownMenuGroup>
                            ) : (
                              <DropdownMenuItem variant="destructive" onClick={() => setRemoving(m)}>
                                <Trash2 /> Remove from the team
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </section>

      <Part title="What each role may do" about="The owner can do everything, and is the only one who can change the plan or close the store.">
        <dl className="ad-card ad-kv">
          <dt>Owner</dt>
          <dd>Everything, the plan and billing included</dd>
          {ROLES.map((r) => (
            <RoleLine key={r.role} role={r.role} can={r.can} />
          ))}
        </dl>
      </Part>

      <InviteDialog
        open={inviting}
        onOpenChange={setInviting}
        team={team}
        full={full}
        plan={plan}
        onPlans={() => {
          setInviting(false)
          onPlans()
        }}
        onInvite={(email, role) => {
          setTeam([...team, { id: email, name: email, email, role, invited: true, seen: "Invited just now" }])
          toast.success(`Invite sent to ${email}`, { description: `They join as ${role === "Admin" ? "an admin" : "staff"}. The link works for 7 days.` })
        }}
      />

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className={overlay}>
          <AlertDialogHeader>
            <AlertDialogTitle className="dc-h text-[20px]">Remove {asked?.name} from the team?</AlertDialogTitle>
            <AlertDialogDescription>They are signed out at once and can no longer open the admin. The notes and replies they wrote stay where they are.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep them</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => asked && remove(asked)}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function RoleLine({ role, can }: { role: Role; can: string }) {
  return (
    <>
      <dt>{role}</dt>
      <dd>{can}</dd>
    </>
  )
}

function InviteDialog({
  open,
  onOpenChange,
  team,
  full,
  plan,
  onPlans,
  onInvite,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: Member[]
  full: boolean
  plan: Plan
  onPlans: () => void
  onInvite: (email: string, role: Role) => void
}) {
  const id = useId()
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<Role>("Staff")
  const [tried, setTried] = useState(false)

  const typed = email.trim().toLowerCase()
  const there = team.find((m) => m.email.toLowerCase() === typed)
  const error =
    emailError(email)?.replace("your email", "their email") ??
    (there ? (there.invited ? `${there.email} already has an invite waiting.` : `${there.email} is already on the team.`) : null)
  const close = (o: boolean) => {
    onOpenChange(o)
    if (!o) {
      setEmail("")
      setRole("Staff")
      setTried(false)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (full) return
    if (error) return focus(`${id}-email`)
    onInvite(typed, role)
    close(false)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className={cn(overlay, "sm:max-w-[460px]")}>
        <form onSubmit={submit} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle className="dc-h text-[20px]">Invite someone to the team</DialogTitle>
            <DialogDescription>They get an email with a link to set a password. You can change what they may do later.</DialogDescription>
          </DialogHeader>
          {full ? (
            <div className="ad-st-full" role="alert">
              <CircleAlert aria-hidden="true" />
              <p>
                All {plan.seats} seats of the {plan.name} plan are taken. Remove someone, or pick a plan with more seats.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={onPlans}>
                See the plans
              </Button>
            </div>
          ) : null}
          <FormRow label="Email" htmlFor={`${id}-email`} error={tried && !full ? error : null}>
            <InputGroup className="ad-st-input">
              <InputGroupAddon>
                <Mail aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                id={`${id}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hollis.shop"
                autoComplete="off"
                aria-invalid={tried && !full && error ? true : undefined}
                disabled={full}
              />
            </InputGroup>
          </FormRow>
          <div className="grid gap-1.5">
            <span id={`${id}-role`} className="text-[13px] font-medium">
              Role
            </span>
            <RadioGroup value={role} onValueChange={(v) => setRole(v as Role)} aria-labelledby={`${id}-role`} disabled={full} className="gap-2">
              {ROLES.map((r) => (
                <Label key={r.role} className="ad-st-choice" data-on={role === r.role ? "" : undefined}>
                  <RadioGroupItem value={r.role} className="mt-0.5" />
                  <span className="grid gap-0.5">
                    <span className="font-semibold">{r.role}</span>
                    <span className="text-[13px] font-normal text-muted-foreground">{r.can}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={full}>
              <Send /> Send the invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* Plan and billing --------------------------------------------------------------------------- */

/** Saves a few lines of text as a file the browser downloads. */
function downloadText(name: string, lines: string[]) {
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function Meter({ label, used, of, unit }: { label: string; used: number; of: number; unit: string }) {
  const left = Math.max(0, of - used)
  return (
    <Progress value={Math.min(100, (used / of) * 100)} getAriaValueText={() => `${used} of ${of} ${unit}`} className="ad-st-meter gap-x-3 gap-y-2">
      <ProgressLabel className="text-[13.5px]">{label}</ProgressLabel>
      <span className="ml-auto text-[13.5px] text-muted-foreground tabular-nums">
        <span className="font-semibold text-foreground">{used.toLocaleString("en-US")}</span> of {of.toLocaleString("en-US")}
        <span className="ad-wide">{left ? `, ${left.toLocaleString("en-US")} left` : ", none left"}</span>
      </span>
    </Progress>
  )
}

function BillingTab({ plan, setPlan, seats }: { plan: Plan; setPlan: (id: string) => void; seats: number }) {
  const switchTo = (next: Plan) => {
    if (next.seats < seats) {
      toast.error(`${next.name} has ${next.seats} seats and your team has ${seats}`, {
        description: `Remove ${seats - next.seats} ${seats - next.seats === 1 ? "person" : "people"} on the Team tab first.`,
      })
      return
    }
    if (next.orders < ORDERS_THIS_MONTH) {
      toast.error(`${next.name} covers ${next.orders} orders a month`, { description: `The store has taken ${ORDERS_THIS_MONTH} this month already.` })
      return
    }
    const before = plan.id
    setPlan(next.id)
    toast.success(`You are on ${next.name} now`, {
      description: `${money(next.price)} a month from ${BILLING.renews}. The difference for this month is on your next invoice.`,
      action: { label: "Undo", onClick: () => setPlan(before) },
    })
  }
  const receipt = (inv: (typeof INVOICES)[number]) => {
    downloadText(`${inv.id}.txt`, [
      `${STORE_PROFILE.name} admin: receipt ${inv.id}`,
      "",
      `Date: ${inv.date}`,
      `Plan: ${PLANS.find((p) => p.price === inv.amount)?.name ?? plan.name}, one month`,
      `Amount: ${money(inv.amount, true)}`,
      `Paid with: ${BILLING.card}`,
      "",
      `Billed to: ${STORE_PROFILE.name}, ${STORE_PROFILE.street}, ${STORE_PROFILE.city}`,
    ])
    toast.success(`Saved ${inv.id}.txt`)
  }

  return (
    <div className="ad-st-parts">
      <Part title="Your plan" about={`Renews on ${BILLING.renews}. Orders are counted from the 1st of each month.`}>
        <div className="ad-card ad-st-plan">
          <div className="ad-st-plan-name">
            <p className="text-[13px] text-muted-foreground">Current plan</p>
            <p key={plan.id} className="dc-h ad-st-plan-title">
              {plan.name}
            </p>
            <p className="text-[14.5px] tabular-nums">
              <span className="font-semibold">{money(plan.price)}</span> a month
            </p>
          </div>
          <div className="ad-st-plan-use">
            <Meter label="Orders this month" used={ORDERS_THIS_MONTH} of={plan.orders} unit="orders" />
            <Meter label="Team seats" used={seats} of={plan.seats} unit="seats" />
          </div>
        </div>
      </Part>
      <Part title="Change the plan" about="Switch at any time. A bigger plan starts today; a smaller one starts when this month ends.">
        <ul className="ad-st-tiers">
          {PLANS.map((p, i) => {
            const on = p.id === plan.id
            return (
              <li key={p.id} className="ad-st-tier" data-on={on ? "" : undefined} style={vars({ "--i": i })}>
                <p className="text-[15px] font-semibold">{p.name}</p>
                <p className="text-[13.5px] text-muted-foreground tabular-nums">
                  <span className="dc-h ad-st-tier-price">{money(p.price)}</span> a month
                </p>
                <ul className="ad-st-tier-has">
                  <li>
                    <Check aria-hidden="true" /> Up to {p.orders.toLocaleString("en-US")} orders a month
                  </li>
                  <li>
                    <Check aria-hidden="true" /> {p.seats} team seats
                  </li>
                </ul>
                {on ? (
                  <Badge variant="secondary" className="ad-status ad-st-tier-now">
                    <Check aria-hidden="true" />
                    Your plan
                  </Badge>
                ) : (
                  <Button variant="outline" className="w-full" onClick={() => switchTo(p)}>
                    Switch to {p.name}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </Part>
      <Part title="Payment method" about="Charged on the 1st of each month.">
        <div className="ad-card ad-body flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="dc-icon size-10 shrink-0" aria-hidden="true">
            <CreditCard className="size-[18px]" />
          </span>
          <div className="grid min-w-0 flex-1 leading-snug">
            <span className="font-semibold tabular-nums">{BILLING.card}</span>
            <span className="text-[13px] text-muted-foreground tabular-nums">Expires {BILLING.expires}</span>
          </div>
          <Button variant="outline" onClick={() => toast("Card details are entered with your payment provider.", { description: "Point this button at its hosted page." })}>
            Update the card
          </Button>
        </div>
      </Part>
      <Part title="Invoices" about="One for every month, sent to the owner's email as well.">
        <div className="ad-card">
          <Table className="ad-table ad-st-bills">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead data-num="">Amount</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Download</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INVOICES.map((inv, i) => (
                <TableRow key={inv.id} style={vars({ "--i": i })}>
                  <TableCell data-at="title" className="dc-num font-[550]">
                    {inv.id}
                  </TableCell>
                  <TableCell data-at="sub" className="tabular-nums">
                    {inv.date}
                    <span className="ad-narrow"> · Paid</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="ad-status">
                      <Check aria-hidden="true" />
                      Paid
                    </Badge>
                  </TableCell>
                  <TableCell data-at="end" data-num="" className="font-semibold">
                    {money(inv.amount, true)}
                  </TableCell>
                  <TableCell data-at="aside">
                    <Button variant="ghost" size="icon-sm" className={flat} aria-label={`Download the receipt for ${inv.id}`} onClick={() => receipt(inv)}>
                      <Download />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Part>
    </div>
  )
}

/* Notifications ------------------------------------------------------------------------------ */

function AlertsTab() {
  const [alerts, setAlerts] = useState<Alert[]>(ALERTS)
  const [paused, setPaused] = useState(false)
  const flip = (a: Alert, by: "email" | "push", on: boolean) => {
    setAlerts((all) => all.map((x) => (x.id === a.id ? { ...x, [by]: on } : x)))
    // One quiet toast that is rewritten, not a pile of them.
    toast(`${a.label}: ${by === "email" ? "email" : "push"} is ${on ? "on" : "off"}`, { id: "ad-alerts", description: "Saved." })
  }
  return (
    <div className="ad-st-parts">
      <Part title="What you hear about" about={`Emails go to ${ME.email}. A push shows up on the phone and the browser you are signed in on.`}>
        <div className="ad-card">
          <div className="ad-st-alert ad-st-alert-head" aria-hidden="true">
            <span />
            <span>Email</span>
            <span>Push</span>
          </div>
          <ul>
            {alerts.map((a) => (
              <li key={a.id} className="ad-st-alert" data-off={paused ? "" : undefined}>
                <div className="grid min-w-0 gap-0.5 leading-snug">
                  <span className="font-[550]">{a.label}</span>
                  <span className="text-[13px] text-muted-foreground">{a.detail}</span>
                </div>
                <span>
                  <Switch checked={a.email} onCheckedChange={(on) => flip(a, "email", on)} disabled={paused} aria-label={`${a.label}, by email`} />
                </span>
                <span>
                  <Switch checked={a.push} onCheckedChange={(on) => flip(a, "push", on)} disabled={paused} aria-label={`${a.label}, as a push`} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Part>
      <Part title="A quiet day" about="Nothing is lost while it is on: the bell in the top bar still collects everything.">
        <Label className="ad-card ad-body flex items-center justify-between gap-4 text-[14px] font-normal">
          <span className="grid gap-0.5 leading-snug">
            <span className="font-[550]">Pause every email and push</span>
            <span className="text-[13px] text-muted-foreground">{paused ? "Paused. Turn it off to hear from the store again." : "For a holiday, or a day of deep work."}</span>
          </span>
          <Switch
            checked={paused}
            onCheckedChange={(on) => {
              setPaused(on)
              toast(on ? "Emails and pushes are paused" : "Emails and pushes are back on", { id: "ad-alerts", description: "Saved." })
            }}
          />
        </Label>
      </Part>
    </div>
  )
}

/* Styles for the settings. They measure the page (the "ad" container), like the lists do. */
const CSS = `
/* The tabs: a row on a hairline, the open one underlined. On a narrow panel the row scrolls. */
.ad-st-tabs.ad-st-tabs {
  justify-content: flex-start;
  gap: 4px;
  width: 100%;
  height: 42px;
  padding: 0;
  overflow-x: auto;
  border-bottom: 1px solid var(--border);
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}
.ad-st-tab.ad-st-tab {
  flex: 0 0 auto;
  gap: 7px;
  height: 41px;
  padding: 0 12px;
  border-radius: calc(var(--radius) - 2px) calc(var(--radius) - 2px) 0 0;
  color: var(--muted-foreground);
  font-size: 14px;
}
.ad-st-tab.ad-st-tab:hover,
.ad-st-tab.ad-st-tab[data-active] {
  color: var(--foreground);
}
.ad-st-tab.ad-st-tab[data-active] {
  font-weight: 600;
}
.ad-st-tab.ad-st-tab::after {
  right: 8px;
  bottom: 0;
  left: 8px;
  height: 2px;
  border-radius: 2px 2px 0 0;
  background: var(--ad-solid);
}
.ad-st-tab[data-active] > svg {
  color: var(--dc-accent);
}
.dc-brutal .ad-st-tab.ad-st-tab::after {
  height: 3px;
  background: var(--dc-ink);
}
.dc-brutal .ad-st-tab.ad-st-tab[data-active] {
  background: var(--dc-primary);
  color: var(--dc-primary-fg);
}
.dc-brutal .ad-st-tab[data-active] > svg {
  color: inherit;
}
.ad-st-panel[hidden] {
  display: none;
}

/* A part of a tab: its name and a line about it, then the work. */
.ad-st-parts {
  display: grid;
  gap: 24px;
}
.ad-st-part {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px 32px;
}
.ad-st-about h2 {
  font-size: 15px;
  font-weight: 600;
}
.ad-st-about p {
  max-width: 460px;
  margin-top: 3px;
  color: var(--muted-foreground);
  font-size: 13.5px;
  line-height: 1.5;
  text-wrap: pretty;
}
.ad-st-work {
  display: grid;
  gap: 12px;
  min-width: 0;
}
.ad-st-fields {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px 16px;
  padding: 14px;
}
.ad-st-input.ad-st-input {
  height: 36px;
  background: var(--card);
}
.ad-st-save {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 16px;
}
.ad-card > .ad-st-save {
  padding: 10px 14px;
  border-top: 1px solid var(--border);
}
.ad-st-save p {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--muted-foreground);
  font-size: 13.5px;
}
.ad-st-save p[data-dirty] {
  color: var(--foreground);
  font-weight: 550;
}
.ad-st-save p svg {
  width: 15px;
  height: 15px;
}
.ad-st-dot {
  position: relative;
  width: 8px;
  height: 8px;
  margin-inline: 3px;
  border-radius: 50%;
  background: var(--dc-accent);
}

/* The team. */
.ad-st-choice.ad-st-choice {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--input);
  border-radius: var(--radius);
  font-size: 14px;
  line-height: 1.35;
  cursor: pointer;
}
.ad-st-choice[data-on] {
  border-color: var(--ad-solid);
  background: color-mix(in oklab, var(--primary) 7%, transparent);
  box-shadow: 0 0 0 1px var(--ad-solid);
}
.dc-brutal .ad-st-choice.ad-st-choice {
  border: 1.5px solid var(--dc-ink);
}
.dc-brutal .ad-st-choice[data-on] {
  box-shadow: 3px 3px 0 var(--dc-ink);
}
.ad-st-full {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: 8px 10px;
  padding: 11px 12px;
  border-radius: var(--radius);
  background: var(--dc-highlight);
  color: var(--dc-highlight-fg);
  font-size: 13.5px;
  line-height: 1.45;
}
.ad-st-full > svg {
  width: 16px;
  height: 16px;
  margin-top: 2px;
}
.ad-st-full > [data-slot="button"] {
  grid-column: 2;
  justify-self: start;
}
.dc-brutal .ad-st-full {
  border: 1.5px solid var(--dc-ink);
}

/* The plan. */
.ad-st-plan {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
.ad-st-plan-name {
  display: grid;
  align-content: center;
  gap: 2px;
  padding: 16px;
  border-bottom: 1px solid var(--border);
}
.ad-st-plan-title {
  font-size: clamp(28px, 2.6vw, 36px);
  line-height: 1.08;
}
.ad-st-plan-use {
  display: grid;
  align-content: center;
  gap: 16px;
  padding: 16px;
}
.ad-st-meter [data-slot="progress-track"] {
  height: 8px;
  border-radius: 999px;
  background: color-mix(in oklab, var(--foreground) 9%, transparent);
}
.ad-st-meter [data-slot="progress-indicator"] {
  border-radius: 999px;
  background: var(--ad-solid);
}
.dc-brutal .ad-st-meter [data-slot="progress-track"] {
  height: 11px;
  border: 1.5px solid var(--dc-ink);
  background: var(--card);
}
.ad-st-tiers {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.ad-st-tier {
  display: grid;
  align-content: start;
  gap: 4px;
  padding: 14px;
  border: var(--dc-bw) solid var(--dc-card-border);
  border-radius: var(--dc-radius-card);
  background: var(--card);
}
.dc-brutal .ad-st-tier {
  box-shadow: 3px 3px 0 var(--dc-ink);
}
.ad-st-tier[data-on] {
  border-color: var(--ad-solid);
  background: color-mix(in oklab, var(--primary) 6%, var(--card));
  box-shadow: 0 0 0 1px var(--ad-solid);
}
.dc-brutal .ad-st-tier[data-on] {
  border-color: var(--dc-ink);
  background: var(--dc-highlight);
  color: var(--dc-highlight-fg);
  box-shadow: 5px 5px 0 var(--dc-ink);
  --muted-foreground: var(--dc-highlight-fg);
}
.ad-st-tier-price {
  margin-right: 2px;
  color: var(--foreground);
  font-size: 28px;
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1.15;
}
.dc-brutal .ad-st-tier[data-on] .ad-st-tier-price {
  color: inherit;
}
.ad-st-tier-has {
  display: grid;
  gap: 5px;
  margin: 8px 0 12px;
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
}
.ad-st-tier-has li {
  display: flex;
  align-items: center;
  gap: 7px;
}
.ad-st-tier-has svg {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  color: var(--dc-accent);
  stroke-width: 2.6;
}
.dc-brutal .ad-st-tier[data-on] .ad-st-tier-has svg {
  color: inherit;
}
.ad-st-tier-now.ad-st-tier-now {
  justify-self: start;
  height: 32px;
  padding: 0 12px;
  background: var(--primary);
  color: var(--primary-foreground);
  font-size: 13px;
}

/* Notifications: a line for each thing, a switch for each way. */
.ad-st-alert {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 52px 52px;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
}
li.ad-st-alert:last-child {
  border-bottom: 0;
}
.ad-st-alert > span {
  display: grid;
  justify-items: center;
}
.ad-st-alert-head {
  padding-block: 9px;
  color: var(--muted-foreground);
  font-size: 12.5px;
  font-weight: 500;
}
.ad-st-alert[data-off] > div {
  opacity: 0.55;
}

/* The invoices have no picture in front, so on a narrow panel a row is two columns, not three. */
@container ad (width < 760px) {
  .ad-st-bills.ad-st-bills tbody tr {
    grid-template-areas:
      "title end"
      "sub aside";
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .ad-st-bills.ad-st-bills td[data-at] {
    padding: 0;
  }
}
@container ad (width >= 620px) {
  .ad-st-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .ad-st-wide {
    grid-column: 1 / -1;
  }
  .ad-st-half {
    max-width: calc(50% - 8px);
  }
  .ad-st-tiers {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .ad-st-plan {
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  }
  .ad-st-plan-name {
    border-right: 1px solid var(--border);
    border-bottom: 0;
  }
  .ad-st-alert {
    grid-template-columns: minmax(0, 1fr) 72px 72px;
  }
}
@container ad (width >= 940px) {
  .ad-st-part {
    grid-template-columns: 250px minmax(0, 1fr);
  }
  .ad-st-about {
    padding-top: 4px;
  }
  .ad-st-parts > .ad-st-save {
    padding-left: 282px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-st-tab.ad-st-tab::after {
    transform: scaleX(0.3);
    transition:
      transform 0.28s var(--ad-ease),
      opacity 0.2s;
  }
  .ad-st-tab.ad-st-tab[data-active]::after {
    transform: scaleX(1);
  }
  .ad-st-tab > svg {
    transition:
      scale 0.2s var(--ad-ease),
      color 0.2s;
  }
  .ad-st-tab:hover > svg {
    scale: 1.12;
  }
  .ad-st-tab[data-active] > svg {
    animation: ad-pop 0.44s var(--ad-ease);
  }
  /* A tab's parts come in one after another each time it opens. */
  .ad-st-panel:not([hidden]) .ad-st-parts > * {
    animation: ad-rise 0.36s var(--ad-ease) backwards;
  }
  .ad-st-panel:not([hidden]) .ad-st-parts > :nth-child(2) {
    animation-delay: 50ms;
  }
  .ad-st-panel:not([hidden]) .ad-st-parts > :nth-child(3) {
    animation-delay: 100ms;
  }
  .ad-st-panel:not([hidden]) .ad-st-parts > :nth-child(n + 4) {
    animation-delay: 150ms;
  }
  .ad-st-dot::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: inherit;
    animation: ad-ping 1.6s ease-out infinite;
  }
  .ad-st-meter [data-slot="progress-indicator"] {
    transform-origin: 0 50%;
    animation: ad-st-fill 0.7s var(--ad-ease) 0.2s backwards;
  }
  .ad-st-plan-title {
    animation: ad-rise 0.36s var(--ad-ease) backwards;
  }
  .ad-st-tier {
    transition:
      translate 0.22s var(--ad-ease),
      box-shadow 0.22s var(--ad-ease),
      border-color 0.22s,
      background-color 0.22s;
  }
  .ad-st-tier:not([data-on]):hover {
    translate: 0 -2px;
  }
  .ad-st-choice {
    transition:
      border-color 0.18s,
      background-color 0.18s,
      box-shadow 0.18s;
  }
}
@keyframes ad-st-fill {
  from {
    transform: scaleX(0);
  }
}
`
