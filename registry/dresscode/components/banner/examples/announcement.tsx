"use client"

// A store's top bar above its header: one line of news, a link and a close button. When it closes, the
// header slides up into its place, and focus moves on to the header's first link.
import { SearchIcon, ShoppingBagIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Banner, BannerClose, BannerContent } from "@/registry/dresscode/components/banner/ui/banner"

const NAV = ["Kitchen", "Bedding", "Bath", "Apparel", "Sale"]
const PHOTOS = [
  { file: "dept-kitchen", label: "Kitchen" },
  { file: "dept-bedding", label: "Bedding" },
  { file: "dept-bath", label: "Bath" },
]

export default function AnnouncementBanner() {
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-xl border bg-background">
      <Banner variant="inverse" role="region" aria-label="Announcement" className="pr-2 sm:pr-2">
        <BannerContent className="justify-center text-center sm:pl-8">
          <p>Free shipping on orders over $75 · Free 30-day returns</p>
          <a href="#shipping" className="font-medium underline underline-offset-4">
            Shipping details
          </a>
        </BannerContent>
        <BannerClose aria-label="Dismiss announcement" className="-my-1" />
      </Banner>
      <header className="flex items-center gap-4 border-b px-4 py-3 sm:px-6">
        <a href="#home" className="font-heading text-lg font-semibold tracking-tight">
          Hollis
        </a>
        <nav aria-label="Departments" className="hidden flex-1 gap-5 text-sm text-muted-foreground sm:flex">
          {NAV.map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-foreground">
              {item}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex gap-1 sm:ml-0">
          <Button variant="ghost" size="icon" aria-label="Search">
            <SearchIcon />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Bag, 2 items">
            <ShoppingBagIcon />
          </Button>
        </div>
      </header>
      <div className="grid grid-cols-3 gap-2 p-4 sm:gap-3 sm:p-6">
        {PHOTOS.map((photo) => (
          <a key={photo.file} href={`#${photo.label.toLowerCase()}`} className="group grid gap-2 text-sm font-medium">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://dresscodeui.com/ecommerce/${photo.file}.webp`} alt="" className="aspect-[4/3] w-full rounded-lg bg-muted object-cover" />
            {photo.label}
          </a>
        ))}
      </div>
    </div>
  )
}
