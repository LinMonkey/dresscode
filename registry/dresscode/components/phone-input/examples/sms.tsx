"use client"

// Phone first, then the code: the two halves of a text-message sign-in. "Send code" waits until the number has
// a complete length; the next step names the number in its international format, so a typo is easy to spot,
// and the six digits go into the shadcn InputOTP. This demo sends nothing and accepts any six digits.
import * as React from "react"
import { parsePhoneNumberFromString } from "libphonenumber-js/min"
import { CheckCircle2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@/components/ui/input-otp"
import { PhoneInput, type PhoneInputDetails } from "@/registry/dresscode/components/phone-input/ui/phone-input"

const RESEND_AFTER = 30

export default function PhoneInputSmsExample() {
  const [phone, setPhone] = React.useState("+447700900461")
  const [details, setDetails] = React.useState<PhoneInputDetails | null>(null)
  const [step, setStep] = React.useState<"phone" | "code" | "done">("phone")
  const [code, setCode] = React.useState("")
  const [wait, setWait] = React.useState(0)
  const otpRef = React.useRef<HTMLInputElement>(null)
  const complete = details ? details.status === "complete" : Boolean(phone)
  const shown = parsePhoneNumberFromString(phone)?.formatInternational() ?? phone

  React.useEffect(() => {
    if (wait <= 0) return
    const timer = setTimeout(() => setWait((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  React.useEffect(() => {
    if (step === "code") otpRef.current?.focus()
  }, [step])

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!complete) return
    setCode("")
    setWait(RESEND_AFTER)
    setStep("code")
  }

  return (
    <Card className="w-full max-w-sm">
      {step === "phone" && (
        <form onSubmit={send} className="contents">
          <CardHeader>
            <CardTitle>Sign in with your phone</CardTitle>
            <CardDescription>We&apos;ll text you a six-digit code.</CardDescription>
          </CardHeader>
          <CardContent>
            <Field>
              <FieldLabel htmlFor="sms-phone">Mobile number</FieldLabel>
              <PhoneInput
                id="sms-phone"
                value={phone}
                onValueChange={(value, next) => {
                  setPhone(value)
                  setDetails(next)
                }}
              />
            </Field>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={!complete}>
              Send code
            </Button>
          </CardFooter>
        </form>
      )}
      {step === "code" && (
        <>
          <CardHeader>
            <CardTitle>Enter the code</CardTitle>
            <CardDescription>
              Sent to <span className="font-medium whitespace-nowrap text-foreground tabular-nums">{shown}</span>.{" "}
              <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setStep("phone")}>
                Change number
              </Button>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <InputOTP
              ref={otpRef}
              maxLength={6}
              pattern="^\d+$"
              value={code}
              onChange={setCode}
              onComplete={() => setStep("done")}
              aria-label="Six-digit code"
              containerClassName="justify-center"
            >
              <InputOTPGroup>
                {[0, 1, 2].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                {[3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </CardContent>
          <CardFooter className="justify-center">
            <Button variant="ghost" size="sm" disabled={wait > 0} onClick={() => setWait(RESEND_AFTER)}>
              {wait > 0 ? `Resend in ${wait} s` : "Resend code"}
            </Button>
          </CardFooter>
        </>
      )}
      {step === "done" && (
        <CardContent className="flex flex-col items-center gap-3 py-6 text-center" role="status">
          <CheckCircle2Icon className="size-8 text-primary" aria-hidden />
          <p className="font-medium">You&apos;re signed in</p>
          <p className="text-sm text-muted-foreground">
            <span className="tabular-nums">{shown}</span> is confirmed for this account.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStep("phone")
              setCode("")
            }}
          >
            Start again
          </Button>
        </CardContent>
      )}
    </Card>
  )
}
