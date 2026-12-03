import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "file-upload",
  title: "File upload",
  description:
    "A file upload and dropzone for shadcn/ui with no extra dependencies, in 7 real examples: uploads with progress and retry, a profile photo, a CSV import read in the browser, message attachments with paste, product photos with a cover, rejected files explained and a form field sent as FormData.",
  keywords: [
    "shadcn file upload",
    "shadcn dropzone",
    "react dropzone",
    "shadcn image upload",
    "react file upload component",
    "drag and drop file upload react",
  ],
  seo: { heading: "Shadcn File Upload", title: "Shadcn File Upload & React Dropzone" },
  variants: [
    {
      id: "upload-queue",
      title: "Uploads with progress and retry",
      description:
        "Files upload three at a time with a progress bar each, cancel while sending, a failed one keeps its place with Retry, and a real XMLHttpRequest helper is ready for your endpoint.",
      height: 660,
      layout: "top",
    },
    {
      id: "avatar",
      title: "Profile photo",
      description: "The round photo is the dropzone: one image up to 2 MB replaces the last, with Remove, Cancel and Save.",
      height: 360,
    },
    {
      id: "csv-import",
      title: "CSV import",
      description: "One .csv read in the browser: rows and columns found, a preview table, and a clear message for empty, header-only or wrong files.",
      height: 530,
      layout: "top",
    },
    {
      id: "attachments",
      title: "Message attachments",
      description: "A reply box that takes files dropped anywhere on it, picked with the paperclip or pasted as screenshots, shown as removable chips.",
      height: 440,
    },
    {
      id: "product-photos",
      title: "Product photos",
      description: "Up to six photos in a grid, the four already uploaded and the new ones together; the star makes any of them the cover.",
      height: 630,
    },
    {
      id: "restrictions",
      title: "Rejected files explained",
      description: "PDF or JPG, 5 MB, three files: every file a drop turns away is listed with the rule it broke, in plain words.",
      height: 690,
      layout: "top",
    },
    {
      id: "form-field",
      title: "In a form",
      description: "A required résumé and optional work samples in a job application, validated on submit and sent as FormData.",
      height: 720,
      layout: "top",
    },
  ],
  usage: {
    notes: [
      "FileUpload holds the files as a plain File[] (value and onValueChange, or defaultValue) and the rules: accept takes the same string as the native input (image/*, application/pdf, .csv), maxSize is in bytes, maxFiles caps the list, and without multiple a new file replaces the old one. Files that break a rule go to onFileReject with a reason (type, size, too-many, duplicate or invalid from your validate), and a polite live region tells screen readers what was added and what wasn't.",
      "FileUploadDropzone takes drops and, by default, is a button that opens the file dialog; clickable={false} makes it a drop target only, and paste lets it take pasted screenshots. FileUploadTrigger opens the dialog from any button. FileUploadList and FileUploadItem draw the files with a preview, name, size, progress bar and remove button. Uploading is yours: watch the value and send each file, as the first example does with XMLHttpRequest for real progress.",
    ],
    code: `import * as React from "react"

import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemPreview,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadList,
} from "@/components/ui/file-upload"

export function Attachments() {
  const [files, setFiles] = React.useState<File[]>([])
  return (
    <FileUpload value={files} onValueChange={setFiles} multiple maxFiles={5} maxSize={10 * 1024 * 1024} accept="image/*,.pdf">
      <FileUploadDropzone>Drop files here or click to browse</FileUploadDropzone>
      <FileUploadList>
        {(file) => (
          <FileUploadItem file={file}>
            <FileUploadItemPreview />
            <FileUploadItemName className="flex-1" />
            <FileUploadItemSize />
            <FileUploadItemRemove />
          </FileUploadItem>
        )}
      </FileUploadList>
    </FileUpload>
  )
}`,
  },
  a11y: [
    "The dropzone is a button: Tab reaches it and Enter or Space opens the file dialog, so dragging is never the only way in; with clickable={false} it's a drop target only and a FileUploadTrigger button takes its place.",
    "A polite live region announces each drop, pick or paste (\"3 files added\", \"1 file rejected: too large\") and each removal; pass announce to change the words.",
    "Every remove button is named \"Remove <file name>\", and after a removal focus moves to the next file's remove button, or back to the dropzone or trigger.",
    "Upload progress bars are role=\"progressbar\" with a value and the name \"Uploading <file name>\"; announce finished uploads in your own status text, as the first example does.",
    "invalid only changes the look: link your error message to the dropzone with aria-describedby, as the form example does.",
  ],
  faq: [
    {
      q: "Do I need react-dropzone for a shadcn file upload?",
      a: "No. This component uses the browser's own drag-and-drop events and a hidden <input type=\"file\">, the same two things react-dropzone wraps, so it installs with no npm package beyond React, lucide-react and Base UI. It checks types, sizes, counts and duplicates itself and reports each rejected file with a reason.",
    },
    {
      q: "How do I show upload progress in React?",
      a: "Send each file with XMLHttpRequest and read xhr.upload.onprogress; fetch has no upload progress event. The uploads example has a ready uploadWithXhr helper that reports bytes sent and cancels through an AbortSignal; set UPLOAD_URL to your endpoint to use it.",
    },
    {
      q: "How do I limit file types and sizes?",
      a: "Pass accept with MIME types, wildcards or extensions (\"application/pdf,image/jpeg\", \"image/*\", \".csv\") and maxSize in bytes (5 * 1024 * 1024 for 5 MB). The file dialog then offers only those types, and dropped files are checked against the same rules; anything else goes to onFileReject with the reason \"type\" or \"size\".",
    },
    {
      q: "How do I make a shadcn image upload with a preview?",
      a: "FileUploadItemPreview shows a thumbnail for images and an icon for other files. For your own layout, such as a round avatar, useObjectUrl(file) gives a blob: URL for an <img> and revokes it when nothing shows it any more.",
    },
    {
      q: "Can I send the files with a normal form submit?",
      a: "Yes. Give FileUpload a name and the files sit in a hidden file input under that name, so new FormData(form) and a plain form POST include them. The form example lists exactly what would be sent.",
    },
    {
      q: "Can people paste images instead of dropping them?",
      a: "Add paste to FileUploadDropzone and files pasted into it, or into a text field inside it, are added like dropped ones, while pasted text still goes into the field. The attachments example uses it for screenshots.",
    },
    {
      q: "Will the file upload match my theme?",
      a: "Yes. It reads only shadcn/ui's variables (border, primary, muted, ring, destructive and the radius), so it wears whatever theme you install. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
