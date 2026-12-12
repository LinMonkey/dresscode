"use client"

// Keywords in a form. With name="keywords" every tag goes into the form as its own hidden input, so the
// submit handler reads them with FormData.getAll("keywords"). The form's own check asks for at least three
// and sets invalid on the field until there are.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { TagInput } from "@/registry/dresscode/components/tag-input/ui/tag-input"

const MIN = 3

export default function TagInputFormExample() {
  const [keywords, setKeywords] = React.useState(["linen apron"])
  const [tried, setTried] = React.useState(false)
  const [sent, setSent] = React.useState<string | null>(null)
  const short = keywords.length < MIN

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTried(true)
    if (short) return
    const data = new FormData(event.currentTarget)
    setSent(JSON.stringify({ product: data.get("product"), keywords: data.getAll("keywords") }))
  }

  return (
    <form onSubmit={submit} noValidate className="w-full max-w-md">
      <FieldGroup className="gap-5">
        <Field>
          <FieldLabel htmlFor="form-product">Product</FieldLabel>
          <Input id="form-product" name="product" defaultValue="Linen Apron" />
        </Field>
        <Field data-invalid={(tried && short) || undefined}>
          <FieldLabel htmlFor="form-keywords">Search keywords</FieldLabel>
          <TagInput
            id="form-keywords"
            name="keywords"
            value={keywords}
            onValueChange={(next) => {
              setKeywords(next)
              setSent(null)
            }}
            invalid={tried && short}
            transform={(text) => text.trim().toLowerCase()}
            tagsLabel="Search keywords"
            placeholder="Add a keyword"
            aria-describedby="form-keywords-hint"
          />
          <FieldDescription id="form-keywords-hint">Words shoppers might search for. At least {MIN}.</FieldDescription>
          {tried && short && <FieldError>Add {MIN - keywords.length} more.</FieldError>}
        </Field>
        <Button type="submit" className="w-fit">
          Save listing
        </Button>
        {sent && (
          <pre role="status" className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap">
            {sent}
          </pre>
        )}
      </FieldGroup>
    </form>
  )
}
