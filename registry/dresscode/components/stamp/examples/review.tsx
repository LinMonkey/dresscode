"use client"

// A request waiting for a decision: approve it and it gets "Approved" in the theme's ink, reject it and it gets
// "Rejected" in the destructive color (the color prop). Each word is its own stamp, so switching lifts one and
// lands the other.
import { FileText } from "lucide-react"
import { useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Stamp } from "@/registry/dresscode/components/stamp/ui/stamp"

const display = { fontFamily: "var(--dc-font-heading, inherit)", fontWeight: "var(--dc-heading-weight, 700)", letterSpacing: "var(--dc-heading-tracking, -0.02em)" }

type Decision = "approved" | "rejected" | null

export default function StampReview() {
  const [decision, setDecision] = useState<Decision>(null)
  return (
    <Card className="relative mx-auto w-full max-w-xl gap-0 overflow-visible p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <Avatar>
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
        <div className="min-w-0 text-sm">
          <div className="font-medium">Maya Reyes asks for</div>
          <div className="text-muted-foreground">Sent today, needs one approver</div>
        </div>
      </div>
      <div className="mt-5 text-2xl leading-tight sm:text-[28px]" style={display}>
        Two extra seats for the design team
      </div>
      <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
        Two contractors join on Monday for the launch. Seats run to the end of the quarter and are billed with the next invoice.
      </p>
      <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <FileText className="size-4" /> contractor-agreement.pdf
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {decision ? (
          <>
            <span className="mr-2 text-sm">{decision === "approved" ? "You approved this request." : "You rejected this request."}</span>
            <Button variant="outline" onClick={() => setDecision(null)}>
              Change decision
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => setDecision("approved")}>Approve</Button>
            <Button variant="outline" onClick={() => setDecision("rejected")}>
              Reject
            </Button>
          </>
        )}
      </div>
      <Stamp stamped={decision === "approved"} ring={["Seat request", "Finance"]} size={200} tilt={-8} className="top-[66%] left-[80%] max-sm:left-[74%] max-sm:scale-[0.8]">
        Approved
      </Stamp>
      <Stamp
        stamped={decision === "rejected"}
        ring={["Seat request", "Finance"]}
        color="var(--destructive)"
        size={200}
        tilt={6}
        className="top-[66%] left-[80%] max-sm:left-[74%] max-sm:scale-[0.8]"
      >
        Rejected
      </Stamp>
    </Card>
  )
}
