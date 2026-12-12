"use client"

// The five colors, all from the theme: default (primary) for news, secondary for quiet notes, outline
// on busy pages, inverse for a store's top bar, destructive when something is wrong.
import { CircleAlertIcon, InfoIcon, MegaphoneIcon, SparklesIcon, TruckIcon } from "lucide-react"

import { Banner, BannerClose, BannerContent, BannerDescription, BannerIcon, BannerTitle } from "@/registry/dresscode/components/banner/ui/banner"

const ROWS = [
  { variant: "default", icon: SparklesIcon, title: "New:", text: "Gift cards are here." },
  { variant: "secondary", icon: InfoIcon, title: "Heads up:", text: "Orders placed after 2 PM ship the next day." },
  { variant: "outline", icon: MegaphoneIcon, title: "Bedding:", text: "Try washed linen for 100 nights." },
  { variant: "inverse", icon: TruckIcon, title: "Free shipping", text: "on orders over $75." },
  { variant: "destructive", icon: CircleAlertIcon, title: "Payment failed.", text: "Update your card to keep your plan." },
] as const

export default function BannerVariants() {
  return (
    <div className="grid w-full max-w-xl gap-3">
      {ROWS.map((row) => (
        <Banner key={row.variant} layout="inline" variant={row.variant} role={row.variant === "destructive" ? "alert" : undefined}>
          <BannerIcon>
            <row.icon />
          </BannerIcon>
          <BannerContent className="gap-x-1">
            <BannerTitle>{row.title}</BannerTitle>
            <BannerDescription>{row.text}</BannerDescription>
          </BannerContent>
          <BannerClose aria-label={`Dismiss ${row.variant} banner`} className="-my-1" />
        </Banner>
      ))}
    </div>
  )
}
