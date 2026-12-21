"use client"

// A search field that a beam runs round while it has focus, and stops when you leave it. Press / anywhere in the
// frame to jump into it.
import { Search } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { Halo } from "@/registry/dresscode/components/halo/ui/halo"

const RECENT = ["Install a theme", "Dark mode", "Pricing table", "Command menu"]

export default function HaloSearch() {
  const input = useRef<HTMLInputElement>(null)
  const [focus, setFocus] = useState(false)
  const [query, setQuery] = useState("")

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      e.preventDefault()
      input.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const hits = RECENT.filter((r) => r.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="mx-auto w-full max-w-md">
      <InputGroup className="h-11 bg-card">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          placeholder="Search the docs"
          aria-label="Search the docs"
        />
        <InputGroupAddon align="inline-end">
          <Kbd>/</Kbd>
        </InputGroupAddon>
        <Halo variant="beam" active={focus} />
      </InputGroup>
      <ul className="mt-3 grid gap-0.5 text-sm">
        {hits.map((h) => (
          <li key={h} className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground">
            {h}
          </li>
        ))}
        {hits.length === 0 ? <li className="px-3 py-2 text-muted-foreground">Nothing for “{query}”</li> : null}
      </ul>
    </div>
  )
}
