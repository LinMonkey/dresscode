"use client"

// File upload: a drop zone and a file list for forms, uploaders and composers. No upload library
// (no react-dropzone): the browser's own drag-and-drop events and a hidden <input type="file">, with
// Base UI for the progress bar. Files come in three ways: dropped on a FileUploadDropzone, picked with the system
// file dialog (the dropzone itself or a FileUploadTrigger opens it), or pasted into a dropzone that
// has `paste`. Each one is checked against `accept` (MIME types such as application/pdf, wildcards
// such as image/*, extensions such as .csv), `maxSize`, `maxFiles`, your own `validate` and the files
// already added; the ones that fail go to `onFileReject` with a reason: "type", "size", "too-many",
// "duplicate" or "invalid". A polite live region says what happened ("3 files added", "1 file
// rejected: too large"). Without `multiple`, a new file replaces the current one.
//
// The files are a plain File[]: controlled (`value` + `onValueChange`) or not (`defaultValue`). With
// `name`, they also go out with the form, in a hidden file input, so FormData and a normal submit see
// them. Uploading is yours: watch the value (or `onFilesAdded`) and send each file however your
// backend wants it. While a file is dragged over the page, dropping it outside a dropzone does
// nothing, instead of the browser opening the file and leaving the page.
//
// Keyboard: the dropzone is a button: Tab reaches it, Enter or Space opens the file dialog. Set
// `clickable={false}` to make it a drop target only (around a composer, say) and give it a
// FileUploadTrigger instead; don't put buttons inside a clickable dropzone. Each file's remove button
// is named "Remove <file name>"; after a removal, focus moves to the next file's remove button, or
// back to the dropzone or trigger. Built for shadcn/ui; reads only the theme's variables.
//
//   <FileUpload>            root: the files, the rules, the hidden inputs and the live region
//   FileUploadDropzone      the drop target (and, by default, a button that opens the dialog)
//   FileUploadTrigger       a button that opens the dialog; render={<Button variant="outline" />}
//   FileUploadList          the files; children can be a function (file, index) => <FileUploadItem>
//   FileUploadItem          one file, with FileUploadItemPreview, -Name, -Size, -Progress, -Remove
//   useFileUpload()         the files and addFiles, removeFile, clearFiles, openFilePicker
//   formatBytes(), isFileAccepted(), useObjectUrl()
import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { useRender } from "@base-ui/react/use-render"
import {
  FileArchiveIcon,
  FileAudioIcon,
  FileCodeIcon,
  FileIcon,
  FileImageIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FileVideoIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

// ---------------------------------------------------------------------------------------------
// Helpers

/** Why a file was turned away. "invalid" comes from your own `validate`. */
type FileRejectReason = "type" | "size" | "too-many" | "duplicate" | "invalid"

type FileRejection = { file: File; reason: FileRejectReason; message: string }

/** 1536 → "1.5 KB", 5242880 → "5 MB". Binary units (1 KB = 1024 bytes), like the OS file dialogs on Windows. */
function formatBytes(bytes: number, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB", "TB"]
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** exponent
  const rounded = exponent === 0 ? String(Math.round(value)) : String(Number(value.toFixed(decimals)))
  return `${rounded} ${units[exponent]}`
}

/**
 * Whether a file matches an accept string, the same one the native input takes:
 * "image/*", "application/pdf", ".csv" or several, comma separated. An empty accept takes anything.
 */
function isFileAccepted(file: File, accept?: string) {
  if (!accept?.trim()) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token)
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1))
      return type === token
    })
}

const sameFile = (a: File, b: File) => a === b || (a.name === b.name && a.size === b.size && a.lastModified === b.lastModified && a.type === b.type)

const hasFiles = (data: DataTransfer | null) => !!data && Array.from(data.types).includes("Files")

const REASON_SHORT: Record<FileRejectReason, string> = {
  type: "not an accepted type",
  size: "too large",
  "too-many": "too many files",
  duplicate: "already added",
  invalid: "not valid",
}

type FileUploadAnnouncement = { added: File[]; rejected: FileRejection[]; removed?: File }

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** The default live-region text: "2 files added. 1 file rejected: too large". */
function defaultAnnouncement({ added, rejected, removed }: FileUploadAnnouncement) {
  const parts: string[] = []
  if (added.length) parts.push(`${plural(added.length, "file")} added`)
  if (rejected.length) {
    const reasons = [...new Set(rejected.map((r) => (r.reason === "invalid" ? r.message : REASON_SHORT[r.reason])))]
    parts.push(`${plural(rejected.length, "file")} rejected: ${reasons.join(", ")}`)
  }
  if (removed) parts.push(`${removed.name} removed`)
  return parts.join(". ")
}

// Object URLs for previews, shared per file and revoked once nothing shows it. A short delay before
// revoking lets React's development double-mount (and a remount in another list) keep the same URL.
const objectUrls = new WeakMap<Blob, { url: string; users: number }>()

function peekObjectUrl(blob: Blob) {
  let entry = objectUrls.get(blob)
  if (!entry) {
    entry = { url: URL.createObjectURL(blob), users: 0 }
    objectUrls.set(blob, entry)
  }
  return entry.url
}

const subscribeToNothing = () => () => {}

/** A blob: URL for a File (for an <img> preview) that is revoked when no component uses it any more. */
function useObjectUrl(blob: Blob | null | undefined) {
  // Blob URLs belong to the browser: none during the server render and hydration, so the HTML matches.
  const inBrowser = React.useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const url = inBrowser && blob ? peekObjectUrl(blob) : undefined
  React.useEffect(() => {
    if (!blob || !inBrowser) return
    const entry = objectUrls.get(blob)
    if (!entry) return
    entry.users += 1
    return () => {
      entry.users -= 1
      window.setTimeout(() => {
        if (entry.users > 0 || objectUrls.get(blob) !== entry) return
        URL.revokeObjectURL(entry.url)
        objectUrls.delete(blob)
      }, 1000)
    }
  }, [blob, inBrowser])
  return url
}

// Stable React keys for File objects, which have no id of their own.
const fileKeys = new WeakMap<File, string>()
let nextFileKey = 0
function fileKey(file: File) {
  let key = fileKeys.get(file)
  if (!key) {
    nextFileKey += 1
    key = `file-${nextFileKey}`
    fileKeys.set(file, key)
  }
  return key
}

// ---------------------------------------------------------------------------------------------
// Root

type FileUploadContextValue = {
  files: File[]
  /** Checks files against the rules and adds the ones that pass, as a drop or a pick would. */
  addFiles: (files: File[] | FileList) => { accepted: File[]; rejected: FileRejection[] }
  removeFile: (file: File) => void
  clearFiles: () => void
  /** Opens the system file dialog. Call it from a click or key press: browsers block it otherwise. */
  openFilePicker: () => void
  accept?: string
  maxSize?: number
  maxFiles?: number
  multiple: boolean
  disabled: boolean
  invalid: boolean
}

const FileUploadContext = React.createContext<FileUploadContextValue | null>(null)

/** The files and the actions, for your own parts inside <FileUpload>. */
function useFileUpload() {
  const context = React.useContext(FileUploadContext)
  if (!context) throw new Error("FileUpload parts must be inside <FileUpload>.")
  return context
}

type FileUploadProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  /** The files, when controlled. Pair with onValueChange. */
  value?: File[]
  defaultValue?: File[]
  onValueChange?: (files: File[]) => void
  /** What the file dialog offers and drops accept: "image/*", "application/pdf,.docx", ".csv". */
  accept?: string
  /** Largest file in bytes, e.g. 5 * 1024 * 1024 for 5 MB. */
  maxSize?: number
  /** Most files in the list (with multiple). Files past it are rejected as "too-many". */
  maxFiles?: number
  /** Allow several files. Without it there is one file, and a new one replaces it. */
  multiple?: boolean
  disabled?: boolean
  /** Shows the dropzone in its error style; link your error message with aria-describedby. */
  invalid?: boolean
  /** Your own check, run after type and size: return a message to reject the file, nothing to accept it. */
  validate?: (file: File) => string | null | undefined | void
  /** Called for each file turned away, with the reason and a short English message. */
  onFileReject?: (file: File, reason: FileRejectReason, message: string) => void
  /** Called once per drop, pick or paste with the files that got in and the ones turned away (even if none got in). */
  onFilesAdded?: (accepted: File[], rejected: FileRejection[]) => void
  /** Sends the files with the form under this name, through a hidden file input. */
  name?: string
  /** The live-region text after an add or a removal; return your own words, or pass false to stay quiet. */
  announce?: false | ((summary: FileUploadAnnouncement) => string)
}

function FileUpload({
  value: valueProp,
  defaultValue,
  onValueChange,
  accept,
  maxSize,
  maxFiles,
  multiple = false,
  disabled = false,
  invalid = false,
  validate,
  onFileReject,
  onFilesAdded,
  name,
  announce,
  className,
  children,
  ...props
}: FileUploadProps) {
  const [valueState, setValueState] = React.useState<File[]>(defaultValue ?? [])
  const files = valueProp ?? valueState
  const [message, setMessage] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const formInputRef = React.useRef<HTMLInputElement>(null)
  // A change made earlier in the same event (two removals in a row) that hasn't rendered yet.
  const pending = React.useRef<File[] | null>(null)

  const setFiles = (next: File[]) => {
    pending.current = next
    queueMicrotask(() => {
      pending.current = null
    })
    if (valueProp === undefined) setValueState(next)
    onValueChange?.(next)
  }

  const say = (summary: FileUploadAnnouncement) => {
    if (announce === false) return
    const text = (announce ?? defaultAnnouncement)(summary)
    // The same words twice in a row would not be read again, so the second time differs by a space.
    if (text) setMessage((previous) => (previous === text ? `${text}\u00a0` : text))
  }

  const addFiles = (incoming: File[] | FileList) => {
    const list = Array.from(incoming)
    const accepted: File[] = []
    const rejected: FileRejection[] = []
    if (disabled || !list.length) return { accepted, rejected }
    const current = pending.current ?? files
    const kept = multiple ? current : []
    const limit = multiple ? (maxFiles ?? Infinity) : 1
    // In order: type, size, your validate, already in the list, room left.
    const check = (file: File): Omit<FileRejection, "file"> | null => {
      if (!isFileAccepted(file, accept)) return { reason: "type", message: "Not an accepted file type" }
      if (maxSize !== undefined && file.size > maxSize) return { reason: "size", message: `Larger than ${formatBytes(maxSize)}` }
      const custom = validate?.(file)
      if (custom) return { reason: "invalid", message: custom }
      if ([...kept, ...accepted].some((f) => sameFile(f, file))) return { reason: "duplicate", message: "Already added" }
      if (kept.length + accepted.length >= limit) return { reason: "too-many", message: limit === 1 ? "Only one file allowed" : `No more than ${limit} files` }
      return null
    }
    for (const file of list) {
      const rejection = check(file)
      if (rejection) rejected.push({ file, ...rejection })
      else accepted.push(file)
    }
    for (const r of rejected) onFileReject?.(r.file, r.reason, r.message)
    if (accepted.length) setFiles(multiple ? [...current, ...accepted] : accepted)
    onFilesAdded?.(accepted, rejected)
    say({ added: accepted, rejected })
    return { accepted, rejected }
  }

  const removeFile = (file: File) => {
    const current = pending.current ?? files
    if (!current.includes(file)) return
    setFiles(current.filter((f) => f !== file))
    say({ added: [], rejected: [], removed: file })
  }

  const clearFiles = () => {
    if ((pending.current ?? files).length) setFiles([])
  }

  const openFilePicker = () => {
    if (!disabled) inputRef.current?.click()
  }

  // Keep the form's hidden input holding the same files as the list.
  React.useEffect(() => {
    const input = formInputRef.current
    if (!input) return
    try {
      const transfer = new DataTransfer()
      for (const file of files) transfer.items.add(file)
      input.files = transfer.files
    } catch {
      // Very old browsers can't set an input's files; the value is still yours to send.
    }
  }, [files, name])

  // A file dropped beside the dropzone would make the browser open it and leave the page.
  React.useEffect(() => {
    const stop = (event: DragEvent) => {
      if (event.defaultPrevented || !hasFiles(event.dataTransfer)) return
      event.preventDefault()
      if (event.type === "dragover" && event.dataTransfer) event.dataTransfer.dropEffect = "none"
    }
    document.addEventListener("dragover", stop)
    document.addEventListener("drop", stop)
    return () => {
      document.removeEventListener("dragover", stop)
      document.removeEventListener("drop", stop)
    }
  }, [])

  const context: FileUploadContextValue = {
    files,
    addFiles,
    removeFile,
    clearFiles,
    openFilePicker,
    accept,
    maxSize,
    maxFiles,
    multiple,
    disabled,
    invalid,
  }

  return (
    <FileUploadContext.Provider value={context}>
      <div
        data-slot="file-upload"
        data-disabled={disabled || undefined}
        data-invalid={invalid || undefined}
        className={cn("flex w-full min-w-0 flex-col gap-3", className)}
        {...props}
      >
        <input
          ref={inputRef}
          type="file"
          hidden
          tabIndex={-1}
          aria-hidden="true"
          data-slot="file-upload-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files)
            // Cleared, so picking the same file again (after removing it) still fires a change.
            event.target.value = ""
          }}
        />
        {name ? <input ref={formInputRef} type="file" name={name} hidden tabIndex={-1} aria-hidden="true" multiple={multiple} disabled={disabled} /> : null}
        {children}
        <div role="status" aria-live="polite" aria-atomic="true" data-slot="file-upload-status" className="sr-only">
          {message}
        </div>
      </div>
    </FileUploadContext.Provider>
  )
}

// ---------------------------------------------------------------------------------------------
// Dropzone and trigger

type FileUploadDropzoneProps = React.ComponentProps<"div"> & {
  /** A button that opens the file dialog on click, Enter or Space (default). false: a drop target only. */
  clickable?: boolean
  /** Also take files pasted into it or anything inside it, such as a screenshot (Ctrl/⌘+V). */
  paste?: boolean
}

/** The drop target. Has data-dragging while files are dragged over it, data-disabled and data-invalid. */
function FileUploadDropzone({
  clickable = true,
  paste = false,
  className,
  onClick,
  onKeyDown,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onPaste,
  ...props
}: FileUploadDropzoneProps) {
  const { addFiles, openFilePicker, disabled, invalid } = useFileUpload()
  const [dragging, setDragging] = React.useState(false)
  // dragenter/dragleave fire for every child the pointer crosses; count them to know when it really left.
  const depth = React.useRef(0)

  return (
    <div
      data-slot="file-upload-dropzone"
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? (disabled ? -1 : 0) : undefined}
      aria-disabled={clickable && disabled ? true : undefined}
      data-clickable={clickable || undefined}
      data-dragging={dragging || undefined}
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
      className={cn(
        "group/file-upload-dropzone relative flex w-full min-w-0 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-input p-6 text-center text-sm transition-[color,background-color,border-color,box-shadow] outline-none",
        "data-clickable:cursor-pointer data-clickable:hover:bg-muted/50 dark:data-clickable:hover:bg-input/20",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        "data-dragging:border-primary data-dragging:bg-primary/5 dark:data-dragging:bg-primary/10",
        "data-invalid:border-destructive data-invalid:ring-3 data-invalid:ring-destructive/20 dark:data-invalid:border-destructive/50 dark:data-invalid:ring-destructive/40",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !clickable || disabled) return
        // A link or field inside it keeps its own click.
        const inner = (event.target as HTMLElement).closest("a, button, input, select, textarea, label, [role='button']")
        if (inner && inner !== event.currentTarget) return
        openFilePicker()
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !clickable || disabled || event.target !== event.currentTarget) return
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault()
          openFilePicker()
        }
      }}
      onDragEnter={(event) => {
        onDragEnter?.(event)
        if (!hasFiles(event.dataTransfer)) return
        event.preventDefault()
        depth.current += 1
        if (!disabled) setDragging(true)
      }}
      onDragOver={(event) => {
        onDragOver?.(event)
        if (!hasFiles(event.dataTransfer)) return
        event.preventDefault()
        event.dataTransfer.dropEffect = disabled ? "none" : "copy"
      }}
      onDragLeave={(event) => {
        onDragLeave?.(event)
        if (!hasFiles(event.dataTransfer)) return
        depth.current = Math.max(0, depth.current - 1)
        if (depth.current === 0) setDragging(false)
      }}
      onDrop={(event) => {
        onDrop?.(event)
        depth.current = 0
        setDragging(false)
        // An inner dropzone, or your own onDrop, already took it.
        if (event.defaultPrevented || !hasFiles(event.dataTransfer)) return
        event.preventDefault()
        if (!disabled) addFiles(event.dataTransfer.files)
      }}
      onPaste={(event) => {
        onPaste?.(event)
        if (!paste || disabled || event.defaultPrevented) return
        const pasted = Array.from(event.clipboardData.files)
        if (!pasted.length) return
        // Only files are taken; pasted text still lands in the text field.
        event.preventDefault()
        addFiles(pasted)
      }}
      {...props}
    />
  )
}

type FileUploadTriggerProps = useRender.ComponentProps<"button">

/** Opens the file dialog. A plain <button>, or yours: render={<Button variant="outline" />}. */
function FileUploadTrigger({ render, disabled: disabledProp, ...props }: FileUploadTriggerProps) {
  const { openFilePicker, disabled } = useFileUpload()
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: "button",
        disabled: disabled || disabledProp,
        onClick: (event) => {
          if (!event.defaultPrevented) openFilePicker()
        },
      },
      props,
      { "data-slot": "file-upload-trigger" } as React.ComponentProps<"button">,
    ),
  })
}

// ---------------------------------------------------------------------------------------------
// The list

type FileUploadListProps = Omit<React.ComponentProps<"ul">, "children"> & {
  /** Items, or a function that draws one per file (keys are handled for you). */
  children?: React.ReactNode | ((file: File, index: number) => React.ReactNode)
  /** Render the empty <ul> too, while there are no files. */
  forceMount?: boolean
}

function FileUploadList({ className, children, forceMount = false, ...props }: FileUploadListProps) {
  const { files } = useFileUpload()
  if (!files.length && !forceMount) return null
  return (
    <ul role="list" data-slot="file-upload-list" className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...props}>
      {typeof children === "function" ? files.map((file, index) => <React.Fragment key={fileKey(file)}>{children(file, index)}</React.Fragment>) : children}
    </ul>
  )
}

const FileUploadItemContext = React.createContext<{ file: File } | null>(null)

/** The file of the FileUploadItem around you. */
function useFileUploadItem() {
  const context = React.useContext(FileUploadItemContext)
  if (!context) throw new Error("FileUploadItem parts must be inside <FileUploadItem>.")
  return context
}

type FileUploadItemProps = React.ComponentProps<"li"> & { file: File }

function FileUploadItem({ file, className, ...props }: FileUploadItemProps) {
  const item = React.useMemo(() => ({ file }), [file])
  return (
    <FileUploadItemContext.Provider value={item}>
      <li
        data-slot="file-upload-item"
        className={cn("relative flex w-full min-w-0 items-center gap-3 rounded-lg border border-border bg-card p-2 text-sm text-card-foreground", className)}
        {...props}
      />
    </FileUploadItemContext.Provider>
  )
}

/** A lucide icon for a file's kind, by type and extension. */
function fileIcon(file: File) {
  const type = file.type.toLowerCase()
  const ext = file.name.split(".").pop()?.toLowerCase() ?? ""
  if (type.startsWith("image/")) return <FileImageIcon />
  if (type.startsWith("video/")) return <FileVideoIcon />
  if (type.startsWith("audio/")) return <FileAudioIcon />
  if (type === "text/csv" || type.includes("spreadsheet") || type.includes("excel") || ["csv", "tsv", "xls", "xlsx", "ods", "numbers"].includes(ext)) return <FileSpreadsheetIcon />
  if (type.includes("zip") || type.includes("compressed") || ["zip", "rar", "7z", "tar", "gz"].includes(ext)) return <FileArchiveIcon />
  if (["js", "jsx", "ts", "tsx", "json", "html", "css", "py", "rb", "go", "rs", "sql", "xml", "yml", "yaml"].includes(ext)) return <FileCodeIcon />
  if (type === "application/pdf" || type.startsWith("text/") || type.includes("word") || ["pdf", "doc", "docx", "txt", "md", "rtf", "odt", "pages"].includes(ext)) return <FileTextIcon />
  return <FileIcon />
}

type FileUploadItemPreviewProps = React.ComponentProps<"span"> & {
  /** Shown instead of the default: a thumbnail for images, an icon for the rest. */
  children?: React.ReactNode
}

/** A thumbnail for images (its object URL is revoked when it unmounts) and an icon for other files. */
function FileUploadItemPreview({ className, children, ...props }: FileUploadItemPreviewProps) {
  const { file } = useFileUploadItem()
  const image = file.type.startsWith("image/")
  const url = useObjectUrl(image ? file : null)
  // Formats the browser can't draw (HEIC on most) fall back to the icon.
  const [brokenUrl, setBrokenUrl] = React.useState<string>()
  return (
    <span
      data-slot="file-upload-item-preview"
      aria-hidden="true"
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground [&_svg]:size-5 [&>img]:size-full [&>img]:object-cover",
        className,
      )}
      {...props}
    >
      {children ??
        (url && url !== brokenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- a blob: URL, which next/image can't optimize
          <img src={url} alt="" decoding="async" onError={() => setBrokenUrl(url)} />
        ) : (
          fileIcon(file)
        ))}
    </span>
  )
}

/** The file's name, cut with an ellipsis when it doesn't fit (the full name is its tooltip). */
function FileUploadItemName({ className, children, ...props }: React.ComponentProps<"span">) {
  const { file } = useFileUploadItem()
  return (
    <span data-slot="file-upload-item-name" title={file.name} className={cn("min-w-0 truncate font-medium", className)} {...props}>
      {children ?? file.name}
    </span>
  )
}

/** The file's size, "2.4 MB". */
function FileUploadItemSize({ className, children, ...props }: React.ComponentProps<"span">) {
  const { file } = useFileUploadItem()
  return (
    <span data-slot="file-upload-item-size" className={cn("text-xs text-muted-foreground tabular-nums", className)} {...props}>
      {children ?? formatBytes(file.size)}
    </span>
  )
}

type FileUploadItemProgressProps = Omit<ProgressPrimitive.Root.Props, "className" | "value"> & {
  /** 0–100, or null while the size of the work isn't known yet. */
  value: number | null
  className?: string
}

/** A thin progress bar named "Uploading <file name>" for screen readers. */
function FileUploadItemProgress({ value, className, ...props }: FileUploadItemProgressProps) {
  const { file } = useFileUploadItem()
  return (
    <ProgressPrimitive.Root
      value={value}
      aria-label={`Uploading ${file.name}`}
      data-slot="file-upload-item-progress"
      className={cn("w-full", className)}
      {...props}
    >
      <ProgressPrimitive.Track className="relative h-1 w-full overflow-hidden rounded-full bg-muted">
        <ProgressPrimitive.Indicator className="h-full rounded-full bg-primary transition-[width] duration-200" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

type FileUploadItemRemoveProps = useRender.ComponentProps<"button">

/**
 * Removes the file from the list, then moves focus to the next file's remove button (or the dropzone).
 * Your onClick runs first; call event.preventDefault() there to keep the file.
 */
function FileUploadItemRemove({ render, className, children, disabled: disabledProp, ...props }: FileUploadItemRemoveProps) {
  const { removeFile, disabled } = useFileUpload()
  const { file } = useFileUploadItem()
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: "button",
        "aria-label": `Remove ${file.name}`,
        disabled: disabled || disabledProp,
        className: cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:hover:bg-muted/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
        children: children ?? <XIcon aria-hidden="true" />,
        onClick: (event) => {
          if (event.defaultPrevented) return
          const button = event.currentTarget
          const root = button.closest<HTMLElement>('[data-slot="file-upload"]')
          const buttons = root ? Array.from(root.querySelectorAll<HTMLElement>('[data-slot="file-upload-item-remove"]:not(:disabled)')) : []
          const index = buttons.indexOf(button)
          const next =
            buttons[index + 1] ??
            buttons[index - 1] ??
            root?.querySelector<HTMLElement>('[data-slot="file-upload-dropzone"][tabindex="0"], [data-slot="file-upload-trigger"]:not(:disabled)')
          const hadFocus = button === document.activeElement
          removeFile(file)
          if (hadFocus && next) requestAnimationFrame(() => next.focus())
        },
      },
      props,
      { "data-slot": "file-upload-item-remove" } as React.ComponentProps<"button">,
    ),
  })
}

export {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadList,
  FileUploadTrigger,
  formatBytes,
  isFileAccepted,
  useFileUpload,
  useFileUploadItem,
  useObjectUrl,
  type FileRejectReason,
  type FileRejection,
  type FileUploadAnnouncement,
  type FileUploadProps,
}
