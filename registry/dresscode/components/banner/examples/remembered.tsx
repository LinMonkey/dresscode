"use client"

// Dismissed once, gone for 30 days. useBannerDismiss keeps the date in localStorage, so the banner stays
// closed after a reload and in other tabs; on the server it renders closed, so a returning visitor never
// sees it flash before it hides.
import { GiftIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Banner, BannerActions, BannerClose, BannerContent, BannerDescription, BannerIcon, BannerTitle, useBannerDismiss } from "@/registry/dresscode/components/banner/ui/banner"

export default function RememberedBanner() {
  const giftCards = useBannerDismiss("hollis-gift-cards", { days: 30 })

  return (
    <div className="grid w-full max-w-xl gap-4">
      <Banner
        layout="inline"
        variant="secondary"
        role="region"
        aria-label="Gift cards"
        className="flex-wrap pr-10 sm:pr-3"
        open={giftCards.open}
        onOpenChange={giftCards.onOpenChange}
      >
        <BannerIcon>
          <GiftIcon />
        </BannerIcon>
        <BannerContent className="min-w-48">
          <BannerTitle>Hollis gift cards are here.</BannerTitle>
          <BannerDescription>Pick an amount and we email it in a minute.</BannerDescription>
        </BannerContent>
        <BannerActions>
          <Button size="sm">Send a gift card</Button>
        </BannerActions>
        <BannerClose aria-label="Dismiss gift cards news" className="absolute top-1.5 right-1.5 sm:static" />
      </Banner>
      <Card>
        <CardHeader>
          <CardTitle>Your orders</CardTitle>
          <CardDescription>Order #1047 arrives Thursday.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          {giftCards.open ? "Close the banner, then reload: it stays closed for 30 days." : "Closed for 30 days in this browser."}
          {!giftCards.open && (
            <Button variant="outline" size="sm" onClick={giftCards.reset}>
              Show it again
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
