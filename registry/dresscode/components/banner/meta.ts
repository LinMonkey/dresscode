import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "banner",
  title: "Banner",
  description:
    "A banner for shadcn/ui: a top bar, a strip inside the page or a floating card, in five theme colors, that slides closed, remembers it was dismissed and can count down to a date. 7 real examples: a store's announcement bar, a dismissal kept for 30 days, a sale countdown, cookie consent, a maintenance notice, a plan limit and the five colors.",
  keywords: ["shadcn banner", "shadcn announcement bar", "react banner component", "dismissible banner", "cookie consent banner", "countdown banner"],
  seo: { heading: "Shadcn Banner", title: "Shadcn Banner & Announcement Bar" },
  variants: [
    {
      id: "announcement",
      title: "Announcement bar",
      description: "A store's top bar above its header, with a link and a close button; the header slides up when it closes.",
      height: 440,
      narrowHeight: 360,
    },
    {
      id: "remembered",
      title: "Dismissed for 30 days",
      description: "A news strip that stays closed after a reload and in other tabs, kept in localStorage by useBannerDismiss.",
      height: 300,
      narrowHeight: 380,
    },
    {
      id: "countdown",
      title: "Sale with a countdown",
      description: "A sale bar counting down to the end of Sunday in the visitor's own time zone, read out in words to screen readers.",
      height: 280,
      narrowHeight: 380,
    },
    {
      id: "cookies",
      title: "Cookie consent",
      description: "A floating card in the corner that asks without blocking the page, with Essential only as easy to press as Accept all.",
      height: 380,
      narrowHeight: 460,
      layout: "top",
    },
    {
      id: "maintenance",
      title: "Maintenance notice",
      description: "A planned checkout pause shown above the orders it affects, as a status a screen reader mentions without cutting in.",
      height: 360,
      narrowHeight: 420,
    },
    {
      id: "upgrade",
      title: "Plan limit",
      description: "4 of 5 free products used, with a progress bar and an upgrade button above the product list.",
      height: 360,
      narrowHeight: 420,
    },
    {
      id: "variants",
      title: "Five colors",
      description: "Default, secondary, outline, inverse and destructive, all taken from the theme.",
      height: 360,
      narrowHeight: 460,
    },
  ],
  usage: {
    code: `import { Banner, BannerClose, BannerContent, BannerTitle, BannerDescription, useBannerDismiss } from "@/components/ui/banner"

export function SpringMenu() {
  const dismiss = useBannerDismiss("spring-menu", { days: 30 })
  return (
    <Banner role="region" aria-label="Announcement" open={dismiss.open} onOpenChange={dismiss.onOpenChange}>
      <BannerContent>
        <BannerTitle>The spring menu is here.</BannerTitle>
        <BannerDescription>Book a table for Friday.</BannerDescription>
      </BannerContent>
      <BannerClose aria-label="Dismiss announcement" />
    </Banner>
  )
}`,
    notes: [
      "Install it with the shadcn CLI and it lands in components/ui/banner.tsx, next to your other shadcn/ui components. It needs nothing beyond lucide-react and class-variance-authority, which shadcn/ui already uses.",
      'layout is "bar" (full width, the default), "inline" (a rounded strip inside your page) or "floating" (a card with a shadow); variant is default, secondary, outline, inverse or destructive.',
      "It works uncontrolled (defaultOpen) or controlled (open and onOpenChange). useBannerDismiss returns both, plus reset, kept in localStorage for the number of days you give, or for good without days.",
      "To pin a bar to the top or a card to a corner, put it in a wrapper with sticky or fixed positioning; the banner fills the wrapper and the wrapper stays empty once it closes.",
      "BannerCountdown counts down to a Date, a timestamp or an ISO string, and shows `ended` once the time is up.",
    ],
  },
  a11y: [
    'Give a banner a name: role="region" with aria-label makes it a landmark people can jump to; use role="status" for news that appears while the page is open, and role="alert" only for something urgent.',
    "The close button is a real button named Dismiss; pass a more specific aria-label such as Dismiss announcement when a page has more than one banner.",
    "When a banner closes with focus inside it, focus moves to the next control on the page instead of falling back to the top.",
    "While it opens or closes it is inert, so nothing in it can be focused half-hidden.",
    "The countdown is read as words (2 days, 4 hours, 12 minutes left) when a screen reader reaches it, and never announces itself every second.",
    "With reduced motion turned on, banners open and close at once instead of sliding.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a banner component?",
      a: "No. shadcn/ui has Alert, which is a box of text inside your content, with no closing, no remembering and no bar layout. This Banner is built on shadcn/ui's Button and theme colors, and installs with the same CLI into components/ui/banner.tsx.",
    },
    {
      q: "What's the difference between a banner, an alert and a toast?",
      a: "An alert sits inside the content it is about. A toast appears for a few seconds after something the person did. A banner is about the whole site or app and stays until it is dismissed or no longer true, like a sale, a maintenance window or a plan limit.",
    },
    {
      q: "How do I keep a banner closed after it is dismissed?",
      a: 'Pass open and onOpenChange from useBannerDismiss("some-key", { days: 30 }) to the Banner. It writes the time it was closed to localStorage, keeps every tab in step, and renders closed on the server so returning visitors never see it flash. Change the key when the news changes and everyone sees the new one.',
    },
    {
      q: "How do I make a sticky announcement bar?",
      a: 'Put the Banner in a wrapper with className="sticky top-0 z-50" above your header. The banner animates its own height when it closes, so the header slides up instead of jumping.',
    },
    {
      q: "Can I use it for cookie consent?",
      a: "Yes, the cookie example is a floating card with Essential only and Accept all side by side, and it keeps the choice. The banner only asks: loading analytics after Accept all, and nothing before it, is up to your code.",
    },
    {
      q: "How does the countdown work?",
      a: "BannerCountdown ticks once a second in the browser and shows a dash on the server, since the server doesn't know the visitor's time. It reads Date.now() only in the browser, so it is safe with Next.js prerendering.",
    },
  ],
}

export default meta
