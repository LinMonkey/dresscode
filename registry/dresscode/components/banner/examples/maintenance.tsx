"use client"

// A notice inside an admin, above the page it affects. A planned maintenance window is news, not an
// emergency: role="status" lets a screen reader mention it without cutting in, and it can't be closed
// until the window is over.
import { WrenchIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Banner, BannerContent, BannerDescription, BannerIcon, BannerTitle } from "@/registry/dresscode/components/banner/ui/banner"

const ORDERS = [
  { id: "#1047", customer: "Ines Okafor", total: "$216.00", status: "Paid" },
  { id: "#1046", customer: "Theo Brandt", total: "$95.00", status: "Shipped" },
  { id: "#1045", customer: "Mara Lindqvist", total: "$128.00", status: "Shipped" },
]

export default function MaintenanceBanner() {
  return (
    <div className="grid w-full max-w-2xl gap-4">
      <Banner layout="inline" variant="outline" role="status" className="items-start">
        <BannerIcon className="mt-0.5 text-muted-foreground">
          <WrenchIcon />
        </BannerIcon>
        <BannerContent className="flex-col items-start">
          <BannerTitle>Checkout pauses Sunday, December 14, 2:00 to 3:00 AM UTC</BannerTitle>
          <BannerDescription className="text-muted-foreground opacity-100">
            We are moving payments to a new server. Shoppers can still browse and fill their bags; orders already placed are not affected.
          </BannerDescription>
        </BannerContent>
      </Banner>
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="hidden pr-4 text-right sm:table-cell">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ORDERS.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="pl-4 font-medium">{order.id}</TableCell>
                <TableCell>{order.customer}</TableCell>
                <TableCell className="text-right tabular-nums">{order.total}</TableCell>
                <TableCell className="hidden pr-4 text-right sm:table-cell">
                  <Badge variant={order.status === "Paid" ? "default" : "secondary"}>{order.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
