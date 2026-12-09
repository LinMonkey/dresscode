// Every screen of the admin: /admin/overview, /admin/orders, /admin/settings and so on.
// A new screen is three steps: a line in SCREENS (components/admin/screens.ts), its component, and a line in
// VIEWS below. components/admin/AGENTS.md says which screen to copy for which kind of page.
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import type { ReactNode } from "react"

import { AnalyticsScreen } from "@/components/admin/analytics"
import { ForgotPasswordScreen, SignInScreen, SignUpScreen } from "@/components/admin/auth"
import { CustomerScreen } from "@/components/admin/customer"
import { CustomersScreen } from "@/components/admin/customers"
import { InboxScreen } from "@/components/admin/inbox"
import { OrderScreen } from "@/components/admin/order"
import { OrdersScreen } from "@/components/admin/orders"
import { OverviewScreen } from "@/components/admin/overview"
import { ProductScreen } from "@/components/admin/product"
import { ProductsScreen } from "@/components/admin/products"
import { SCREENS, SCREEN_IDS, isScreen, type Screen } from "@/components/admin/screens"
import { SettingsScreen } from "@/components/admin/settings"
import { NotFoundScreen } from "@/components/admin/states"

// No `dynamicParams = false` here: a new Next.js project has Cache Components on, which refuses that option.
// A screen that does not exist still ends in notFound() below, and app/admin/not-found.tsx shows the 404.
export function generateStaticParams() {
  return SCREEN_IDS.map((screen) => ({ screen }))
}

type Params = { params: Promise<{ screen: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { screen } = await params
  return { title: isScreen(screen) ? SCREENS[screen].label : "Page not found" }
}

const VIEWS: Record<Screen, () => ReactNode> = {
  overview: () => <OverviewScreen />,
  orders: () => <OrdersScreen />,
  order: () => <OrderScreen />,
  products: () => <ProductsScreen />,
  product: () => <ProductScreen />,
  customers: () => <CustomersScreen />,
  customer: () => <CustomerScreen />,
  inbox: () => <InboxScreen />,
  analytics: () => <AnalyticsScreen />,
  settings: () => <SettingsScreen />,
  "sign-in": () => <SignInScreen />,
  "sign-up": () => <SignUpScreen />,
  "forgot-password": () => <ForgotPasswordScreen />,
  "not-found": () => <NotFoundScreen />,
}

export default async function AdminScreen({ params }: Params) {
  const { screen } = await params
  if (!isScreen(screen)) notFound()
  return VIEWS[screen]()
}
