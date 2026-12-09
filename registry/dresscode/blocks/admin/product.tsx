"use client"

// The product editor (?id=washed-linen-duvet-cover; without an id, a new product). At the top the product
// itself: its cut-out on a disc of the theme's band color, beside what it sold in the last 30 days. Then the
// form: name and description, photos you drag into order (the first is the cover), price, variants with
// their own price and stock, status, category and tags. The page's head stays in view while you scroll,
// and its Save button wakes up when something has changed.
import { ChevronLeft, ChevronRight, CircleDollarSign, FolderTree, ImagePlus, Images, Layers, MoreHorizontal, Plus, Star, Trash2, Type, X } from "lucide-react"
import Link from "next/link"
import { Suspense, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type DragEvent, type KeyboardEvent } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

import { cutOf, photo } from "./assets"
import { useAdmin, useParam } from "./context"
import {
  CATEGORIES,
  LOW_STOCK,
  PRODUCTS,
  RANGE_LABEL,
  categoryName,
  money,
  priceOf,
  statOf,
  stockOf,
  unitsPerDay,
  variantsOf,
  type CategoryId,
  type Product,
  type ProductStatus,
} from "./data"
import { FormRow, Pick, type Choice } from "./parts"
import { ShelfBadge } from "./products"
import { setProductStatus, useProducts } from "./state"
import { Card, DetailSkeleton, EmptyScene, Page, flat } from "./ui"

const vars = (v: Record<string, string | number>) => v as CSSProperties

type Pic = { id: string; src: string; key?: string }
type Variant = { id: string; name: string; price: string; stock: string }
type Form = {
  name: string
  summary: string
  status: ProductStatus
  category: CategoryId
  price: string
  compare: string
  tax: boolean
  tags: string[]
  pics: Pic[]
  variants: Variant[]
}

const STATUS_CHOICES: Choice<ProductStatus>[] = [
  { value: "Active", label: "On sale" },
  { value: "Draft", label: "Draft" },
  { value: "Archived", label: "Archived" },
]
const STATUS_HINT: Record<ProductStatus, string> = {
  Active: "In the store, and people can buy it.",
  Draft: "Only you see it. Put it on sale when it is ready.",
  Archived: "Out of the store. Its orders stay.",
}
const CATEGORY_CHOICES: Choice<CategoryId>[] = CATEGORIES.map((c) => ({ value: c.id, label: c.name }))
const SUMMARY_MAX = 240

function formOf(p?: Product): Form {
  if (!p) {
    return {
      name: "",
      summary: "",
      status: "Draft",
      category: CATEGORIES[0].id,
      price: "",
      compare: "",
      tax: true,
      tags: [],
      pics: [],
      variants: [{ id: "v0", name: "One size", price: "", stock: "0" }],
    }
  }
  const scene = p.scene?.photo
  return {
    name: p.name,
    summary: p.summary,
    status: p.status,
    category: p.category,
    price: String(p.price),
    compare: "",
    tax: true,
    tags: p.tags,
    pics: [p.photo, ...(scene ? [scene] : [])].map((key) => ({ id: key, key, src: photo(key) })),
    variants: variantsOf(p).map((v, i) => ({ id: `v${i}`, name: v || "One size", price: String(priceOf(p, v)), stock: String(stockOf(p, v)) })),
  }
}

const isMoney = (s: string) => /^\d+(\.\d{1,2})?$/.test(s.trim()) && Number(s) > 0
const isCount = (s: string) => /^\d+$/.test(s.trim())

export function ProductScreen() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ProductFromUrl />
    </Suspense>
  )
}

function ProductFromUrl() {
  const { href } = useAdmin()
  const id = useParam("id")
  const product = useProducts().find((p) => p.id === id)
  if (id && !product) {
    return (
      <Page title="Product">
        <div className="ad-card">
          <EmptyScene
            cut="bowls-oat"
            title="That one is not on the shelves"
            body="There is no product at this address. It may have been removed, or the link is old."
            actions={
              <Button nativeButton={false} render={<Link href={href("products")} />}>
                Back to products
              </Button>
            }
          />
        </div>
      </Page>
    )
  }
  return <Editor key={id ?? "new"} product={product} />
}

function Editor({ product }: { product?: Product }) {
  const { href } = useAdmin()
  const uid = useId()
  const [saved, setSaved] = useState(() => formOf(product))
  const [form, setForm] = useState(saved)
  const [tried, setTried] = useState(false)
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }))
  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved])

  const errors = {
    name: form.name.trim() ? null : "Give the product a name.",
    price: isMoney(form.price) ? null : "Enter a price above zero, like 48 or 48.50.",
    compare: !form.compare.trim() || (isMoney(form.compare) && Number(form.compare) > Number(form.price)) ? null : "Leave it empty, or enter a price above the one you charge.",
    variants: form.variants.every((v) => v.name.trim() && isMoney(v.price) && isCount(v.stock))
      ? null
      : "Every variant needs a name, a price above zero and a whole number in stock.",
  }
  const firstError = (Object.keys(errors) as (keyof typeof errors)[]).find((k) => errors[k])

  const save = () => {
    setTried(true)
    if (firstError) {
      toast.error("Not saved yet", { description: errors[firstError] })
      document.getElementById(`${uid}-${firstError}`)?.focus()
      return
    }
    if (product && form.status !== saved.status) setProductStatus([product.id], form.status)
    setSaved(form)
    setTried(false)
    toast.success(`${form.name.trim()} saved`, {
      description: product ? undefined : "The sample keeps a new product until you leave this page. In your app, send it to your API here.",
    })
  }
  const discard = () => {
    setForm(saved)
    setTried(false)
  }
  // A new product takes its first variant's price from the price field, until that variant is given its own.
  const setPrice = (value: string) =>
    setForm((f) => ({
      ...f,
      price: value,
      variants: f.variants.length === 1 && (f.variants[0].price === f.price || !f.variants[0].price) ? [{ ...f.variants[0], price: value }] : f.variants,
    }))

  const inStock = form.variants.reduce((n, v) => n + (isCount(v.stock) ? Number(v.stock) : 0), 0)

  return (
    <Page
      className="ad-pe"
      title={form.name.trim() || "New product"}
      sub={product ? `${categoryName(form.category)} · In the store since ${product.added}` : "It stays a draft until you put it on sale"}
      actions={
        <>
          {dirty ? (
            <span className="ad-pe-dirty" role="status">
              Unsaved changes
            </span>
          ) : null}
          <Button variant="outline" disabled={!dirty} onClick={discard}>
            Discard
          </Button>
          <Button disabled={!dirty} onClick={save}>
            Save
          </Button>
        </>
      }
    >
      <style href="dc-admin-product" precedence="default">
        {CSS}
      </style>
      <Band product={product} form={form} inStock={inStock} />

      <div className="ad-cols">
        <div className="ad-stack">
          <Card icon={Type} title="Details">
            <div className="ad-body grid gap-3.5">
              <FormRow label="Name" htmlFor={`${uid}-name`} error={tried ? errors.name : null}>
                <Input
                  id={`${uid}-name`}
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={tried && errors.name ? true : undefined}
                  placeholder="Washed Linen Duvet Cover"
                  className="h-9 bg-card"
                />
              </FormRow>
              <FormRow
                label="Description"
                htmlFor={`${uid}-summary`}
                hint={
                  <span className="flex justify-between gap-3">
                    <span>One or two lines. It shows under the name in the store.</span>
                    <span className="dc-num shrink-0">
                      {form.summary.length} / {SUMMARY_MAX}
                    </span>
                  </span>
                }
              >
                <Textarea id={`${uid}-summary`} value={form.summary} maxLength={SUMMARY_MAX} onChange={(e) => set("summary", e.target.value)} className="min-h-[76px] bg-card" />
              </FormRow>
            </div>
          </Card>

          <Photos pics={form.pics} onChange={(pics) => set("pics", pics)} name={form.name.trim() || "the product"} />

          <Card icon={CircleDollarSign} title="Price">
            <div className="ad-body grid gap-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <FormRow label="Price" htmlFor={`${uid}-price`} error={tried ? errors.price : null}>
                  <Dollars id={`${uid}-price`} value={form.price} onChange={setPrice} invalid={tried && !!errors.price} />
                </FormRow>
                <FormRow label="Compare-at price" htmlFor={`${uid}-compare`} error={tried ? errors.compare : null} hint="Optional. Shown crossed out beside the price.">
                  <Dollars id={`${uid}-compare`} value={form.compare} onChange={(v) => set("compare", v)} invalid={tried && !!errors.compare} />
                </FormRow>
              </div>
              <Label className="flex items-center justify-between gap-3 text-[14px] font-normal">
                <span>
                  Charge tax on this product
                  <span className="block text-[12.5px] text-muted-foreground">Added at checkout, by where the order ships.</span>
                </span>
                <Switch checked={form.tax} onCheckedChange={(v) => set("tax", v)} />
              </Label>
            </div>
          </Card>

          <Variants
            uid={uid}
            variants={form.variants}
            onChange={(variants) => set("variants", variants)}
            error={tried ? errors.variants : null}
            inStock={inStock}
            fallbackPrice={form.price}
          />
        </div>

        <div className="ad-stack">
          <Card icon={Layers} title="Status" side={<ShelfBadge status={form.status} />}>
            <div className="ad-body grid gap-2">
              <Label htmlFor={`${uid}-status`} className="sr-only">
                Status
              </Label>
              <Pick id={`${uid}-status`} value={form.status} onChange={(v) => set("status", v)} options={STATUS_CHOICES} className="h-9 w-full" />
              <p className="text-[13px] text-muted-foreground">{STATUS_HINT[form.status]}</p>
            </div>
          </Card>
          <Card icon={FolderTree} title="Organization">
            <div className="ad-body grid gap-3.5">
              <FormRow label="Category" htmlFor={`${uid}-category`}>
                <Pick id={`${uid}-category`} value={form.category} onChange={(v) => set("category", v)} options={CATEGORY_CHOICES} className="h-9 w-full" />
              </FormRow>
              <Tags id={`${uid}-tags`} tags={form.tags} onChange={(tags) => set("tags", tags)} />
            </div>
          </Card>
          {product ? (
            <p className="px-1 text-[13px] text-muted-foreground">
              Want it gone from the store but keep its orders? Set the status to Archived. See{" "}
              <Link href={href("orders")} className="ad-link">
                its orders
              </Link>{" "}
              first.
            </p>
          ) : null}
        </div>
      </div>
    </Page>
  )
}

/* The product itself ---------------------------------------------------------------------------- */

function Band({ product, form, inStock }: { product?: Product; form: Form; inStock: number }) {
  const { href } = useAdmin()
  const stat = product ? statOf(product.id) : undefined
  const days = useMemo(() => (product ? unitsPerDay(product.id) : []), [product])
  const most = Math.max(...days, 1)
  const cover = form.pics[0]
  const cut = cover?.key ? cutOf(cover.key) : undefined
  return (
    <section className="ad-card ad-pe-band" aria-label={product ? `${product.name} in the last 30 days` : "The new product"}>
      <div className="ad-pe-facts">
        {stat ? (
          <>
            <p className="text-[13.5px] font-medium text-muted-foreground">
              {stat.sold ? `No. ${stat.rank} of ${PRODUCTS.length} in the last 30 days` : "No sales in the last 30 days"}{" "}
              <ShelfBadge status={form.status} className="ml-1.5 align-middle" />
            </p>
            <dl className="ad-pe-nums">
              <div>
                <dt>Sold</dt>
                <dd className="dc-h">{stat.sold}</dd>
              </div>
              <div>
                <dt>Revenue</dt>
                <dd className="dc-h">{money(stat.revenue)}</dd>
              </div>
              <div>
                <dt>In stock</dt>
                <dd className="dc-h" data-low={inStock <= LOW_STOCK ? "" : undefined}>
                  {inStock}
                </dd>
              </div>
            </dl>
            <div className="grid gap-1.5">
              <span className="ad-ticks ad-pe-ticks" role="img" aria-label={`Sold per day, ${RANGE_LABEL}: ${stat.sold} in all`}>
                {days.map((u, i) => (
                  <i key={i} data-top={u === most && stat.sold ? "" : undefined} style={vars({ "--v": (u / most).toFixed(3), "--i": i })} />
                ))}
              </span>
              <p className="flex flex-wrap justify-between gap-x-4 text-[12.5px] text-muted-foreground">
                <span>Sold per day, {RANGE_LABEL}</span>
                <Link href={href("overview", { product: product!.id })} className="ad-link">
                  See it on the overview
                </Link>
              </p>
            </div>
          </>
        ) : (
          <>
            <p className="text-[13.5px] font-medium text-muted-foreground">
              A new product <ShelfBadge status={form.status} className="ml-1.5 align-middle" />
            </p>
            <h2 className="dc-h text-[clamp(22px,2.4vw,30px)] leading-tight text-balance">{form.name.trim() || "Something good, still without a name"}</h2>
            <p className="max-w-[440px] text-[14px] leading-relaxed text-pretty text-muted-foreground">
              Give it a name, a photo and a price. The first photo becomes its cover and stands on the disc; what it sells shows up here from its first order.
            </p>
          </>
        )}
      </div>
      <div className="ad-pe-stage" aria-hidden="true">
        <span className="ad-pe-disc" data-empty={cover ? undefined : ""} />
        {cut ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={cover!.id} className="ad-pe-cut" src={cut.src} alt="" width={cut.w} height={cut.h} decoding="async" />
        ) : cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={cover.id} className="ad-pe-round" src={cover.src} alt="" decoding="async" />
        ) : (
          <ImagePlus className="ad-pe-none" />
        )}
      </div>
    </section>
  )
}

function Dollars({ id, value, onChange, invalid, className }: { id?: string; value: string; onChange: (value: string) => void; invalid?: boolean; className?: string }) {
  return (
    <InputGroup className={cn("h-9 bg-card", className)}>
      <InputGroupAddon>
        <InputGroupText>$</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        placeholder="0.00"
        className="tabular-nums"
      />
    </InputGroup>
  )
}

/* Photos: drag one onto another to reorder; the first is the cover ------------------------------ */

function Photos({ pics, onChange, name }: { pics: Pic[]; onChange: (pics: Pic[]) => void; name: string }) {
  const file = useRef<HTMLInputElement>(null)
  const made = useRef<string[]>([])
  const [dragging, setDragging] = useState<string | null>(null)

  // Photos you add are shown straight from your disk; their addresses are let go when you leave.
  useEffect(() => {
    const urls = made.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const move = (from: number, to: number) => {
    if (to < 0 || to >= pics.length || from === to) return
    const next = [...pics]
    next.splice(to, 0, next.splice(from, 1)[0])
    onChange(next)
  }
  const add = (files: FileList | null) => {
    const fresh = [...(files ?? [])]
      .filter((f) => f.type.startsWith("image/"))
      .map((f) => {
        const src = URL.createObjectURL(f)
        made.current.push(src)
        return { id: src, src }
      })
    if (fresh.length) onChange([...pics, ...fresh])
  }
  const over = (id: string) => (e: DragEvent) => {
    if (!dragging) return
    e.preventDefault()
    if (dragging !== id)
      move(
        pics.findIndex((p) => p.id === dragging),
        pics.findIndex((p) => p.id === id),
      )
  }

  return (
    <Card icon={Images} title="Photos" side={pics.length > 1 ? "Drag to reorder. The first is the cover." : undefined}>
      <ul className="ad-pe-pics">
        {pics.map((p, i) => (
          <li
            key={p.id}
            className="ad-pe-pic"
            data-drag={dragging === p.id ? "" : undefined}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move"
              e.dataTransfer.setData("text/plain", p.id)
              setDragging(p.id)
            }}
            onDragOver={over(p.id)}
            onDragEnd={() => setDragging(null)}
            onDrop={(e) => e.preventDefault()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={`Photo ${i + 1} of ${name}`} draggable={false} data-shot={p.key && cutOf(p.key) ? "" : undefined} />
            {i === 0 ? (
              <Badge className="ad-pe-cover">
                <Star aria-hidden="true" /> Cover
              </Badge>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" size="icon-xs" className={cn(flat, "ad-pe-pic-menu")} aria-label={`Photo ${i + 1}: move or remove`} />}>
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  <DropdownMenuItem disabled={i === 0} onClick={() => move(i, 0)}>
                    <Star /> Make it the cover
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ChevronLeft /> Move earlier
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={i === pics.length - 1} onClick={() => move(i, i + 1)}>
                    <ChevronRight /> Move later
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => onChange(pics.filter((x) => x.id !== p.id))}>
                  <Trash2 /> Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
        <li>
          <Button
            variant="outline"
            className={cn(flat, "ad-pe-add")}
            onClick={() => file.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              add(e.dataTransfer.files)
            }}
          >
            <ImagePlus />
            <span>Add photos</span>
          </Button>
          <Input
            ref={file}
            type="file"
            accept="image/*"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            className="sr-only"
            onChange={(e) => {
              add(e.target.files)
              e.target.value = ""
            }}
          />
        </li>
      </ul>
    </Card>
  )
}

/* Variants: each with its own price and stock ---------------------------------------------------- */

function Variants({
  uid,
  variants,
  onChange,
  error,
  inStock,
  fallbackPrice,
}: {
  uid: string
  variants: Variant[]
  onChange: (variants: Variant[]) => void
  error: string | null
  inStock: number
  fallbackPrice: string
}) {
  const next = useRef(variants.length)
  const [added, setAdded] = useState<string | null>(null)
  const edit = (id: string, patch: Partial<Variant>) => onChange(variants.map((v) => (v.id === id ? { ...v, ...patch } : v)))
  const add = () => {
    const id = `v${next.current++}`
    onChange([...variants, { id, name: "", price: fallbackPrice, stock: "0" }])
    setAdded(id)
  }
  return (
    <Card icon={Layers} title="Variants and stock" side={`${inStock.toLocaleString("en-US")} in stock across ${variants.length} ${variants.length === 1 ? "variant" : "variants"}`}>
      <div className="ad-pe-vars" role="group" aria-label="Variants">
        <div className="ad-pe-var ad-pe-var-head" aria-hidden="true">
          <span>Variant</span>
          <span>Price</span>
          <span>In stock</span>
          <span />
        </div>
        {variants.map((v, i) => {
          const low = isCount(v.stock) && Number(v.stock) <= 5
          return (
            <div key={v.id} className={cn("ad-pe-var", v.id === added && "ad-in-row")}>
              <Input
                id={i === 0 ? `${uid}-variants` : undefined}
                value={v.name}
                onChange={(e) => edit(v.id, { name: e.target.value })}
                aria-label={`Variant ${i + 1}: name`}
                aria-invalid={error && !v.name.trim() ? true : undefined}
                placeholder="Color, size"
                autoFocus={v.id === added}
                className="h-9 bg-card"
              />
              <InputGroup className="h-9 bg-card">
                <InputGroupAddon>
                  <InputGroupText>$</InputGroupText>
                </InputGroupAddon>
                <InputGroupInput
                  inputMode="decimal"
                  value={v.price}
                  onChange={(e) => edit(v.id, { price: e.target.value })}
                  aria-label={`${v.name || `Variant ${i + 1}`}: price`}
                  aria-invalid={error && !isMoney(v.price) ? true : undefined}
                  className="tabular-nums"
                />
              </InputGroup>
              <div className="relative">
                <Input
                  inputMode="numeric"
                  value={v.stock}
                  onChange={(e) => edit(v.id, { stock: e.target.value })}
                  aria-label={`${v.name || `Variant ${i + 1}`}: in stock`}
                  aria-invalid={error && !isCount(v.stock) ? true : undefined}
                  className="h-9 bg-card tabular-nums"
                />
                {low ? <span className="ad-pe-low">{Number(v.stock) === 0 ? "None left" : "Low"}</span> : null}
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className={flat}
                disabled={variants.length === 1}
                aria-label={`Remove ${v.name || `variant ${i + 1}`}`}
                onClick={() => onChange(variants.filter((x) => x.id !== v.id))}
              >
                <X />
              </Button>
            </div>
          )
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 pt-1 pb-3.5">
        <Button variant="outline" size="sm" onClick={add}>
          <Plus /> Add a variant
        </Button>
        {error ? (
          <p className="text-[12.5px] font-medium text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </Card>
  )
}

/* Tags ------------------------------------------------------------------------------------------- */

function Tags({ id, tags, onChange }: { id: string; tags: string[]; onChange: (tags: string[]) => void }) {
  const [draft, setDraft] = useState("")
  const add = () => {
    const tag = draft.trim().replace(/,$/, "")
    if (tag && !tags.some((t) => t.toLowerCase() === tag.toLowerCase())) onChange([...tags, tag])
    setDraft("")
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      add()
    } else if (e.key === "Backspace" && !draft && tags.length) onChange(tags.slice(0, -1))
  }
  return (
    <FormRow label="Tags" htmlFor={id} hint="Press Enter to add one. People find the product by them.">
      <div className="flex flex-wrap gap-1.5">
        {tags.map((t) => (
          <Badge key={t} variant="secondary" className="ad-pe-tag">
            {t}
            <Button variant="ghost" size="icon-xs" className={flat} aria-label={`Remove the tag ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))}>
              <X />
            </Button>
          </Badge>
        ))}
      </div>
      <Input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} onBlur={add} placeholder="Linen, Gift, New" className="h-9 bg-card" />
    </FormRow>
  )
}

const CSS = `
/* The head of the page stays in view: its title, and Discard and Save. */
.ad-pe > .ad-head {
  position: sticky;
  top: 56px;
  z-index: 8;
  align-items: center;
  margin: -16px -24px -4px;
  padding: 12px 24px;
  border-bottom: 1px solid var(--border);
  border-radius: calc(var(--dc-radius-card) + 3px) calc(var(--dc-radius-card) + 3px) 0 0;
  background: var(--card);
}
.ad-pe > .ad-head .ad-title {
  overflow: hidden;
  font-size: clamp(22px, 2vw, 28px);
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ad-pe-dirty {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-right: 4px;
  color: var(--muted-foreground);
  font-size: 13.5px;
  font-weight: 500;
}
.ad-pe-dirty::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dc-accent);
}

/* The product on its disc, beside what it sold. */
.ad-pe-band {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(200px, 34%);
  overflow: hidden;
}
.ad-pe-facts {
  display: grid;
  align-content: center;
  gap: 12px;
  min-width: 0;
  padding: 20px 22px;
}
.ad-pe-nums {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 34px;
}
.ad-pe-nums dt {
  color: var(--muted-foreground);
  font-size: 13px;
}
.ad-pe-nums dd {
  font-size: clamp(26px, 2.6vw, 36px);
  font-variant-numeric: lining-nums tabular-nums;
  line-height: 1.08;
}
.ad-pe-nums dd[data-low] {
  color: color-mix(in oklab, var(--dc-danger) 78%, var(--foreground));
}
.ad-pe-ticks.ad-pe-ticks {
  gap: clamp(2px, 0.4vw, 5px);
  height: 34px;
  margin-top: 0;
}
.ad-pe-ticks i {
  max-width: none;
}
.ad-pe-stage {
  position: relative;
  min-height: 228px;
}
.ad-pe-disc {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 192px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: var(--dc-band);
  box-shadow: 0 0 0 1px color-mix(in oklab, var(--foreground) 10%, transparent);
  translate: -50% -50%;
}
.ad-pe-disc[data-empty] {
  border: 1.5px dashed color-mix(in oklab, var(--foreground) 24%, transparent);
  background: transparent;
  box-shadow: none;
}
.dc-brutal .ad-pe-disc:not([data-empty]) {
  border: 1.5px solid var(--dc-ink);
  box-shadow: 4px 4px 0 var(--dc-ink);
}
.ad-pe-cut {
  position: absolute;
  top: 50%;
  left: 50%;
  width: auto;
  max-width: min(88%, 250px);
  height: auto;
  max-height: 72%;
  object-fit: contain;
  filter: drop-shadow(0 16px 14px rgb(0 0 0 / 0.28));
  translate: -50% -50%;
}
.ad-pe-round {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 176px;
  aspect-ratio: 1;
  border-radius: 50%;
  object-fit: cover;
  translate: -50% -50%;
}
.ad-pe-none {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  color: var(--muted-foreground);
  translate: -50% -50%;
}

/* Photos. */
.ad-pe-pics {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 10px;
  padding: 14px;
}
.ad-pe-pics > li {
  position: relative;
  aspect-ratio: 1;
}
.ad-pe-pic {
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--ad-paper);
  cursor: grab;
}
.ad-pe-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.ad-pe-pic img[data-shot] {
  object-fit: contain;
  mix-blend-mode: multiply;
}
.ad-pe-pic[data-drag] {
  border-style: dashed;
  border-color: var(--ad-solid);
  opacity: 0.45;
}
.ad-pe-cover.ad-pe-cover {
  position: absolute;
  bottom: 7px;
  left: 7px;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  font-size: 12px;
}
.dc-brutal .ad-pe-cover {
  border: 1.5px solid var(--dc-ink);
}
.ad-pe-pic-menu.ad-pe-pic-menu {
  position: absolute;
  top: 6px;
  right: 6px;
  background: var(--card);
  box-shadow: 0 0 0 1px var(--border);
}
.ad-pe-add.ad-pe-add {
  flex-direction: column;
  gap: 6px;
  width: 100%;
  height: 100%;
  border-style: dashed;
  border-radius: var(--radius);
  color: var(--muted-foreground);
  font-size: 13px;
  font-weight: 500;
}
.ad-pe-add svg {
  width: 20px;
  height: 20px;
}

/* Variants. */
.ad-pe-vars {
  display: grid;
  gap: 8px;
  padding: 12px 14px 10px;
}
.ad-pe-var {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr) 32px;
  align-items: center;
  gap: 8px;
}
.ad-pe-var-head {
  color: var(--muted-foreground);
  font-size: 12.5px;
  font-weight: 500;
}
.ad-pe-low {
  position: absolute;
  top: 50%;
  right: 8px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--dc-highlight);
  color: var(--dc-highlight-fg);
  font-size: 11.5px;
  font-weight: 600;
  pointer-events: none;
  translate: 0 -50%;
}
.ad-pe-tag.ad-pe-tag {
  gap: 2px;
  height: 24px;
  padding: 0 2px 0 9px;
  font-size: 12.5px;
}
.ad-pe-tag [data-slot="button"] {
  width: 18px;
  height: 18px;
  border-radius: 999px;
}

@media (prefers-reduced-motion: no-preference) {
  .ad-pe-dirty {
    animation: ad-rise 0.26s var(--ad-ease) backwards;
  }
  .ad-pe-disc {
    animation: ad-disc 0.5s var(--ad-ease) 0.12s backwards;
    transition: scale 0.5s var(--ad-ease);
  }
  .ad-pe-cut,
  .ad-pe-round {
    animation: ad-pe-land 0.6s var(--ad-ease) 0.24s backwards;
    transition: rotate 0.5s var(--ad-ease);
  }
  .ad-pe-band:hover .ad-pe-cut {
    rotate: -4deg;
  }
  .ad-pe-band:hover .ad-pe-disc {
    scale: 1.04;
  }
  .ad-pe-pic {
    transition:
      translate 0.2s var(--ad-ease),
      box-shadow 0.2s var(--ad-ease),
      opacity 0.2s;
  }
  .ad-pe-pic:hover {
    box-shadow: 0 8px 18px -12px rgb(0 0 0 / 0.35);
    translate: 0 -2px;
  }
  .ad-pe-pic:active {
    cursor: grabbing;
  }
}
@keyframes ad-pe-land {
  from {
    opacity: 0;
    transform: translateY(-16px) rotate(-6deg);
  }
  70% {
    transform: translateY(2px) rotate(1deg);
  }
}

@container ad (width < 760px) {
  .ad-pe > .ad-head {
    margin-inline: -16px;
    padding-inline: 16px;
    border-radius: 0;
  }
  .ad-pe > .ad-head .ad-sub,
  .ad-pe-dirty {
    display: none;
  }
  .ad-pe-band {
    grid-template-columns: minmax(0, 1fr);
  }
  .ad-pe-stage {
    order: -1;
    min-height: 216px;
  }
  .ad-pe-facts {
    padding: 4px 16px 16px;
  }
  .ad-pe-var {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 32px;
  }
  .ad-pe-var > :first-child {
    grid-column: 1 / -1;
  }
  .ad-pe-var-head {
    display: none;
  }
  .ad-pe-var + .ad-pe-var {
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }
}
`
