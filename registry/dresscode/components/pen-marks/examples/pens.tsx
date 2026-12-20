"use client"

// The theme picks the pen, and `pen` changes it: the same sentence in a felt tip, a fountain pen, a chisel marker
// and a ballpoint.
import { Mark, PenMarks, type PenOptions } from "@/registry/dresscode/components/pen-marks/ui/pen-marks"

const PENS: { name: string; code: string; pen: PenOptions }[] = [
  { name: "Felt tip", code: `{ nib: "round", width: 3 }`, pen: { nib: "round", width: 3 } },
  { name: "Fountain pen", code: `{ nib: "fountain", width: 1.8 }`, pen: { nib: "fountain", width: 1.8 } },
  { name: "Chisel marker", code: `{ nib: "chisel", width: 4 }`, pen: { nib: "chisel", width: 4 } },
  { name: "Ballpoint", code: `{ nib: "round", width: 1.2, color: "var(--foreground)" }`, pen: { nib: "round", width: 1.2, color: "var(--foreground)" } },
]

export default function PenMarksPens() {
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-4 sm:grid-cols-2">
      {PENS.map((p) => (
        <div key={p.name} className="rounded-xl border bg-card p-5 text-card-foreground">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium">{p.name}</span>
            <code className="truncate font-mono text-xs text-muted-foreground">{p.code}</code>
          </div>
          <PenMarks pen={p.pen} className="mt-6 pb-2 pl-7 text-lg leading-relaxed">
            <Mark kind="check">Ship it</Mark> on{" "}
            <Mark kind="circle" className="mx-2">
              <span className="font-medium">Friday</span>
            </Mark>
            , once <Mark kind="highlight">the copy is final</Mark> and <Mark kind="underline">everyone has signed off</Mark>.
          </PenMarks>
        </div>
      ))}
    </div>
  )
}
