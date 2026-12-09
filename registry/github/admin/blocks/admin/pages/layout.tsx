// The Hollis admin in your DressCode theme (lib/dresscode-theme.ts, written by the theme install).
// The shell sits here, over the screens, so the sidebar keeps its state from one screen to the next.
// Light or dark is <html class="dark">, as in shadcn/ui. The user menu's switch flips it, writes ?mode= into the
// address and remembers it under localStorage "theme", the key next-themes uses. The script below applies the
// pick before the first paint, so a reload keeps it, with or without a ThemeProvider in your root layout.
import type { Metadata } from "next"
import type { ReactNode } from "react"

import { AdminShell } from "@/components/admin/shell"
import { dresscode } from "@/lib/dresscode-theme"

export const metadata: Metadata = { title: { default: "Hollis admin", template: "%s · Hollis admin" } }

const MODE = `try{var m=new URLSearchParams(location.search).get("mode"),k=m==="light"||m==="dark";if(k)localStorage.setItem("theme",m);else m=localStorage.getItem("theme");if(m==="light"||m==="dark")document.documentElement.classList.toggle("dark",m==="dark")}catch(e){}`

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { glow, brutal } = dresscode.layout
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: MODE }} />
      <div className={brutal ? "dc-theme dc-brutal min-h-svh" : "dc-theme min-h-svh"}>
        <AdminShell base="/admin" defaultMode={dresscode.mode} glow={glow} brutal={brutal}>
          {children}
        </AdminShell>
      </div>
    </>
  )
}
