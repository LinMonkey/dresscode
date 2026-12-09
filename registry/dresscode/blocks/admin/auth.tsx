"use client"

// Sign in, create an account and reset a password. The three stand outside the admin's frame and share one
// layout: the form on one side, a photograph from the shop on the other (it steps aside on a narrow
// screen). Each form checks what was typed before it goes anywhere and says what is wrong under the field.
// Nothing is sent: point the three submit handlers at your own auth.
import { Check, Circle, Eye, EyeOff, MailCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { photo } from "./assets"
import { useAdmin } from "./context"
import { ME, STORE, STORE_PROFILE } from "./data"
import { FormRow } from "./parts"
import { flat } from "./ui"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const emailError = (value: string) => (!value.trim() ? "Enter your email." : !EMAIL.test(value.trim()) ? "That does not look like an email address." : null)

/** What a password must have. Sign up and the account settings check the same list. */
export const PASSWORD_RULES: { id: string; label: string; test: (value: string) => boolean }[] = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "number", label: "A number", test: (v) => /\d/.test(v) },
  { id: "upper", label: "An upper case letter", test: (v) => /[A-Z]/.test(v) },
  { id: "lower", label: "A lower case letter", test: (v) => /[a-z]/.test(v) },
]
export const passwordOk = (value: string) => PASSWORD_RULES.every((r) => r.test(value))

/** The rules under a new password. A rule that is met gets a check and firmer words, so color is never the only sign. */
export function PasswordRules({ value, id }: { value: string; id?: string }) {
  return (
    <>
      {/* The list brings its own styles, so the account settings can show it too. */}
      <style href="dc-admin-rules" precedence="default">
        {RULES_CSS}
      </style>
      <ul id={id} className="ad-au-rules" aria-label="The password needs">
        {PASSWORD_RULES.map((r) => {
          const met = r.test(value)
          return (
            <li key={r.id} data-met={met ? "" : undefined}>
              {met ? <Check aria-hidden="true" /> : <Circle aria-hidden="true" />}
              {r.label}
              <span className="sr-only">{met ? " (done)" : " (still missing)"}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

/** A password box with a button that shows or hides what was typed. */
export function PasswordField({
  id,
  value,
  onChange,
  invalid,
  autoComplete,
  describedBy,
  className,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  autoComplete: "current-password" | "new-password"
  describedBy?: string
  className?: string
}) {
  const [shown, setShown] = useState(false)
  return (
    <InputGroup className={cn("bg-card", className)}>
      <InputGroupInput
        id={id}
        type={shown ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" className={flat} aria-label={shown ? "Hide the password" : "Show the password"} aria-pressed={shown} onClick={() => setShown((s) => !s)}>
          {shown ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

/* The layout the three screens share --------------------------------------------------------- */

function AuthFrame({ title, sub, children, foot }: { title: string; sub: ReactNode; children: ReactNode; foot?: ReactNode }) {
  const { href } = useAdmin()
  // The store's own sentence, large on the photograph: up to its first comma in white, the rest a shade quieter.
  const cut = STORE_PROFILE.about.indexOf(", ")
  const said = cut > 0 ? STORE_PROFILE.about.slice(0, cut + 1) : STORE_PROFILE.about
  const more = cut > 0 ? STORE_PROFILE.about.slice(cut + 1) : ""
  return (
    <div className="ad-au">
      <style href="dc-admin-auth" precedence="default">
        {CSS}
      </style>
      <main className="ad-au-side">
        <Link href={href("overview")} className="ad-au-brand" aria-label={`${STORE.name} admin`}>
          <span className="ad-logo" aria-hidden="true">
            {STORE.initial}
          </span>
          {STORE.name}
        </Link>
        <div className="ad-au-form">
          <header>
            <h1 className="dc-h ad-au-title">{title}</h1>
            <p className="ad-au-sub">{sub}</p>
          </header>
          {children}
          {foot ? <p className="ad-au-foot">{foot}</p> : null}
        </div>
      </main>
      <aside className="ad-au-photo" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo("room-bedroom")} alt="" width={1536} height={1024} decoding="async" />
        <p className="dc-h ad-au-caption">
          {said}
          {more ? <span>{more}</span> : null}
        </p>
      </aside>
    </div>
  )
}

/** Shows a spinner for a moment, then opens the admin: what a real sign-in does while it waits for the server. */
function useEnter() {
  const { href } = useAdmin()
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  const enter = (then?: () => void) => {
    setBusy(true)
    timer.current = setTimeout(() => {
      then?.()
      router.push(href("overview"))
    }, 700)
  }
  return { busy, enter }
}

const focus = (id: string) => document.getElementById(id)?.focus()

/* Sign in ------------------------------------------------------------------------------------ */

export function SignInScreen() {
  const { href } = useAdmin()
  const id = useId()
  const { busy, enter } = useEnter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [tried, setTried] = useState(false)

  const errors = { email: emailError(email), password: password ? null : "Enter your password." }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.email) return focus(`${id}-email`)
    if (errors.password) return focus(`${id}-password`)
    enter()
  }

  return (
    <AuthFrame
      title="Welcome back"
      sub={`Sign in to the ${STORE.name} admin.`}
      foot={
        <>
          New to {STORE.name}?{" "}
          <Link href={href("sign-up")} className="ad-link">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormRow label="Email" htmlFor={`${id}-email`} error={tried ? errors.email : null}>
          <Input
            id={`${id}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder={ME.email}
            aria-invalid={tried && errors.email ? true : undefined}
            className="ad-au-input"
          />
        </FormRow>
        <FormRow label="Password" htmlFor={`${id}-password`} error={tried ? errors.password : null}>
          <PasswordField
            id={`${id}-password`}
            value={password}
            onChange={setPassword}
            invalid={tried && !!errors.password}
            autoComplete="current-password"
            className="ad-au-input"
          />
        </FormRow>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <Label className="flex items-center gap-2.5 text-[14px] font-normal">
            <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v)} />
            Remember me
          </Label>
          <Link href={href("forgot-password")} className="ad-link text-[14px]">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="ad-au-go" disabled={busy}>
          {busy ? (
            <>
              <Spinner aria-label="Signing in" /> Signing in
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>
      <div className="ad-au-or">
        <Separator className="flex-1" />
        <span>or</span>
        <Separator className="flex-1" />
      </div>
      <Button type="button" variant="outline" size="lg" className="ad-au-go" disabled={busy} onClick={() => enter()}>
        Continue with Google
      </Button>
      <p className="ad-au-note">This is a demo: any email and password work, and nothing leaves your browser.</p>
    </AuthFrame>
  )
}

/* Create an account -------------------------------------------------------------------------- */

export function SignUpScreen() {
  const { href } = useAdmin()
  const id = useId()
  const { busy, enter } = useEnter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [agreed, setAgreed] = useState(false)
  const [tried, setTried] = useState(false)

  const errors = {
    name: name.trim() ? null : "Enter your name.",
    email: emailError(email),
    password: !password ? "Choose a password." : passwordOk(password) ? null : "The password does not meet every rule yet.",
    agreed: agreed ? null : "Tick the box to agree before you go on.",
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.name) return focus(`${id}-name`)
    if (errors.email) return focus(`${id}-email`)
    if (errors.password) return focus(`${id}-password`)
    if (errors.agreed) return focus(`${id}-agree`)
    enter(() => toast.success(`Welcome to ${STORE.name}, ${name.trim().split(/\s+/)[0]}`, { description: "Your account is ready. This is the store's overview." }))
  }

  return (
    <AuthFrame
      title="Create your account"
      sub={`Join the team that runs ${STORE.name}.`}
      foot={
        <>
          Already have an account?{" "}
          <Link href={href("sign-in")} className="ad-link">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormRow label="Your name" htmlFor={`${id}-name`} error={tried ? errors.name : null}>
          <Input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            aria-invalid={tried && errors.name ? true : undefined}
            className="ad-au-input"
          />
        </FormRow>
        <FormRow label="Work email" htmlFor={`${id}-email`} error={tried ? errors.email : null}>
          <Input
            id={`${id}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            aria-invalid={tried && errors.email ? true : undefined}
            className="ad-au-input"
          />
        </FormRow>
        <FormRow label="Password" htmlFor={`${id}-password`} error={tried ? errors.password : null}>
          <PasswordField
            id={`${id}-password`}
            value={password}
            onChange={setPassword}
            invalid={tried && !!errors.password}
            autoComplete="new-password"
            describedBy={`${id}-rules`}
            className="ad-au-input"
          />
          <PasswordRules value={password} id={`${id}-rules`} />
        </FormRow>
        <div className="grid gap-1.5">
          <Label className="flex items-start gap-2.5 text-[14px] leading-snug font-normal">
            <Checkbox id={`${id}-agree`} checked={agreed} onCheckedChange={(v) => setAgreed(v)} aria-invalid={tried && errors.agreed ? true : undefined} className="mt-0.5" />
            <span>I agree to the terms of service and the privacy policy.</span>
          </Label>
          {tried && errors.agreed ? (
            <p role="alert" className="text-[12.5px] text-destructive">
              {errors.agreed}
            </p>
          ) : null}
        </div>
        <Button type="submit" size="lg" className="ad-au-go" disabled={busy}>
          {busy ? (
            <>
              <Spinner aria-label="Creating your account" /> Creating your account
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>
      <p className="ad-au-note">This is a demo: no account is created, and nothing leaves your browser.</p>
    </AuthFrame>
  )
}

/* Reset a password --------------------------------------------------------------------------- */

const WAIT = 30

export function ForgotPasswordScreen() {
  const { href } = useAdmin()
  const id = useId()
  const [email, setEmail] = useState("")
  const [tried, setTried] = useState(false)
  // The address the link went to; null while the form is showing.
  const [sent, setSent] = useState<string | null>(null)
  const [times, setTimes] = useState(0)
  const [left, setLeft] = useState(0)

  // One tick a second until the link can be sent again.
  const counting = left > 0
  useEffect(() => {
    if (!counting) return
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    return () => clearInterval(t)
  }, [counting])

  const error = emailError(email)
  const send = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (error) return focus(`${id}-email`)
    setSent(email.trim())
    setTimes(1)
    setLeft(WAIT)
  }
  const again = () => {
    setTimes((n) => n + 1)
    setLeft(WAIT)
    toast.success("Link sent again", { description: `Look for it at ${sent}.` })
  }

  const back = (
    <Link href={href("sign-in")} className="ad-link">
      Back to sign in
    </Link>
  )

  if (sent) {
    return (
      <AuthFrame
        title="Check your inbox"
        sub={
          <>
            We sent a link to <strong className="font-semibold text-foreground">{sent}</strong>. It works for 30 minutes and sets a new password.
          </>
        }
        foot={back}
      >
        <div className="ad-au-sent">
          <span className="dc-icon size-11" aria-hidden="true">
            <MailCheck className="size-5" />
          </span>
          <p>
            Nothing there? Look in the spam folder first.
            {times > 1 ? ` Sent ${times} times so far.` : ""}
          </p>
        </div>
        <div className="grid gap-2.5">
          <Button type="button" size="lg" className="ad-au-go tabular-nums" disabled={counting} onClick={again}>
            {counting ? `Send it again in ${left}s` : "Send the link again"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="ad-au-go"
            onClick={() => {
              setSent(null)
              setTried(false)
              setLeft(0)
            }}
          >
            Use another email
          </Button>
        </div>
        {/* Said once when the wait starts and once when it ends, not every second. */}
        <p className="sr-only" role="status">
          {counting ? `The link is on its way. You can send it again in ${WAIT} seconds.` : "You can send the link again now."}
        </p>
        <p className="ad-au-note">This is a demo: no email is sent.</p>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame title="Reset your password" sub="Enter the email you sign in with. We send a link that sets a new password." foot={back}>
      <form onSubmit={send} className="grid gap-4" noValidate>
        <FormRow label="Email" htmlFor={`${id}-email`} error={tried ? error : null}>
          <Input
            id={`${id}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder={ME.email}
            aria-invalid={tried && error ? true : undefined}
            className="ad-au-input"
          />
        </FormRow>
        <Button type="submit" size="lg" className="ad-au-go">
          Send the link
        </Button>
      </form>
    </AuthFrame>
  )
}

/* Styles for the three screens. They stand outside the frame, so they follow the window, not the panel. */
const CSS = `
.ad-au {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 100svh;
  background: var(--background);
  color: var(--foreground);
}
.ad-au-side {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px 24px 88px;
}
.ad-au-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  width: fit-content;
  border-radius: calc(var(--radius) - 2px);
  font-size: 16px;
  font-weight: 600;
}
.ad-au-form {
  display: grid;
  gap: 18px;
  width: 100%;
  max-width: 384px;
  margin: auto;
  padding-block: 40px 24px;
}
.ad-au-title {
  font-size: clamp(30px, 3.2vw, 40px);
  line-height: 1.06;
  text-wrap: balance;
}
.ad-au-sub {
  margin-top: 8px;
  color: var(--muted-foreground);
  font-size: 15px;
  line-height: 1.5;
  text-wrap: pretty;
}
.ad-au-input.ad-au-input {
  height: 40px;
  background: var(--card);
}
.ad-au-go.ad-au-go {
  width: 100%;
  height: 40px;
  font-size: 14.5px;
  font-weight: 600;
}
.ad-au-or {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--muted-foreground);
  font-size: 13px;
}
.ad-au-sent {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: var(--dc-bw) solid var(--dc-card-border);
  border-radius: var(--dc-radius-card);
  background: var(--card);
  color: var(--muted-foreground);
  font-size: 14px;
  line-height: 1.5;
}
.dc-brutal .ad-au-sent {
  box-shadow: 3px 3px 0 var(--dc-ink);
}
.ad-au-sent .dc-icon {
  flex-shrink: 0;
}
.ad-au-foot {
  color: var(--muted-foreground);
  font-size: 14px;
}
.ad-au-note {
  color: var(--muted-foreground);
  font-size: 12.5px;
  line-height: 1.5;
}
/* The photograph: one room of the shop, with the store's own sentence on its darker foot. */
.ad-au-photo {
  position: relative;
  display: none;
  min-width: 0;
  margin: 12px 12px 12px 0;
  overflow: hidden;
  border: var(--dc-bw) solid var(--dc-card-border);
  border-radius: calc(var(--dc-radius-card) + 4px);
  background: var(--dc-band);
}
.dc-brutal .ad-au-photo {
  margin: 12px 18px 18px 0;
  box-shadow: 5px 5px 0 var(--dc-ink);
}
.ad-au-photo img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 62% 60%;
}
.ad-au-photo::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(0deg, color-mix(in oklab, #1b1611 88%, transparent), color-mix(in oklab, #1b1611 62%, transparent) 30%, transparent 62%);
}
.ad-au-caption.ad-au-caption {
  position: absolute;
  right: 36px;
  bottom: 76px;
  left: 36px;
  z-index: 1;
  max-width: 15em;
  color: #fff;
  font-size: clamp(28px, 2.7vw, 40px);
  line-height: 1.06;
}
.ad-au-caption span {
  color: color-mix(in oklab, #fff 66%, transparent);
}
@media (min-width: 900px) {
  .ad-au {
    grid-template-columns: minmax(440px, 0.9fr) minmax(0, 1.1fr);
  }
  .ad-au-side {
    padding: 24px 40px 88px;
  }
  .ad-au-photo {
    display: block;
  }
}
@media (max-width: 420px) {
  .ad-au-side {
    padding-inline: 18px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-au-brand,
  .ad-au-form > * {
    animation: ad-rise 0.5s var(--ad-ease) backwards;
  }
  .ad-au-form > :nth-child(2) {
    animation-delay: 60ms;
  }
  .ad-au-form > :nth-child(3) {
    animation-delay: 120ms;
  }
  .ad-au-form > :nth-child(n + 4) {
    animation-delay: 180ms;
  }
  .ad-au-photo img {
    animation: ad-settle 1.6s var(--ad-ease) backwards;
  }
  .ad-au-caption {
    animation: ad-rise 0.6s var(--ad-ease) 0.25s backwards;
  }
}
`

/* The password rules: two columns of small lines, one on a narrow screen. */
const RULES_CSS = `
.ad-au-rules {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px 12px;
  margin-top: 2px;
  color: var(--muted-foreground);
  font-size: 13px;
}
.ad-au-rules li {
  display: flex;
  align-items: center;
  gap: 7px;
}
.ad-au-rules svg {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  padding: 2px;
  border-radius: 50%;
  stroke-width: 3;
}
.ad-au-rules li[data-met] {
  color: var(--foreground);
  font-weight: 550;
}
.ad-au-rules li[data-met] svg {
  background: var(--primary);
  color: var(--primary-foreground);
}
.dc-brutal .ad-au-rules li[data-met] svg {
  outline: 1.5px solid var(--dc-ink);
}
@media (max-width: 420px) {
  .ad-au-rules {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .ad-au-rules li,
  .ad-au-rules svg {
    transition:
      color 0.2s,
      background-color 0.2s;
  }
  .ad-au-rules li[data-met] svg {
    animation: ad-pop 0.36s var(--ad-ease);
  }
}
`
