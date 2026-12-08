import type { ComponentMeta } from "../types"

const meta: ComponentMeta = {
  name: "chat",
  title: "Chat",
  description:
    "The parts of a chat UI for shadcn/ui: a message list that follows the newest message, messages with avatars, times and read receipts, bubbles for text, files, images and code, a typing indicator, quick replies and a composer that grows as you type. For AI assistants, support chats, inboxes and help widgets.",
  keywords: ["shadcn chat", "react chat component", "shadcn ai chat", "tailwind chat ui"],
  seo: { heading: "Shadcn Chat" },
  variants: [
    {
      id: "ai-assistant",
      title: "AI assistant",
      description: "Suggestions when empty, answers that stream in word by word with lists and code, copy, regenerate and a model picker.",
      height: 720,
    },
    {
      id: "support",
      title: "Support conversation",
      description: "A chat with a support agent: read receipts, an image you can open full size, typing, and a rating once it's solved.",
      height: 720,
    },
    {
      id: "inbox",
      title: "Inbox",
      description: "Conversations with search, unread counts and online dots beside the open thread; separate screens on phones.",
      height: 720,
    },
    {
      id: "floating-widget",
      title: "Floating widget",
      description: "A launcher in the corner that opens a compact chat with a greeting, office hours, quick replies and email follow-up.",
      height: 700,
    },
    {
      id: "prompt-input",
      title: "Prompt input",
      description: "A composer on its own: files and images with progress and remove, a mode toggle, voice input, a character limit and stop.",
      height: 420,
    },
  ],
  usage: {
    notes: [
      "The install command above writes components/ui/chat.tsx and adds shadcn's Avatar and Button. Chat is a column you give a height; inside it, ChatMessageList scrolls and follows the newest message while messages arrive or stream in, unless the reader has scrolled up, and then a button offers to jump back. Each ChatMessage takes side (\"start\" for them, \"end\" for you) and grouped for a run from the same sender, and holds a ChatMessageAvatar and a ChatMessageContent with ChatMessageHeader, ChatBubble, ChatAttachment, ChatImage, ChatCodeBlock or ChatMessageStatus.",
      "ChatInput is a controlled form: value, onValueChange and onSubmit, which runs on Enter or the send button only when there is something to send and nothing is in flight. busy pauses sending and, with onStop, turns ChatInputSubmit into a Stop button; canSubmit lets a message with only files go out. ChatInputAttach opens the file picker and hands you the files, and ChatInputAttachment shows each one with a preview, upload progress, an error and a remove button. Sending, streaming and uploading are yours to wire up: the examples simulate them with timers.",
    ],
    code: `"use client"

import * as React from "react"

import { Chat, ChatBubble, ChatInput, ChatInputSubmit, ChatInputTextarea, ChatMessage, ChatMessageContent, ChatMessageList } from "@/components/ui/chat"

type Message = { id: string; role: "user" | "assistant"; text: string }
type Props = { messages: Message[]; streaming: boolean; onSend: (text: string) => void; onStop: () => void }

export function AssistantChat({ messages, streaming, onSend, onStop }: Props) {
  const [draft, setDraft] = React.useState("")
  const send = (text: string) => {
    onSend(text.trim())
    setDraft("")
  }
  return (
    <Chat className="h-[600px] rounded-xl border">
      <ChatMessageList aria-label="Conversation with the assistant">
        {messages.map((m, i) => (
          <ChatMessage key={m.id} side={m.role === "user" ? "end" : "start"} streaming={streaming && m.role === "assistant" && i === messages.length - 1}>
            <ChatMessageContent>
              <ChatBubble variant={m.role === "user" ? "default" : "ghost"}>{m.text}</ChatBubble>
            </ChatMessageContent>
          </ChatMessage>
        ))}
      </ChatMessageList>
      <ChatInput value={draft} onValueChange={setDraft} onSubmit={send} busy={streaming} onStop={onStop} className="m-3">
        <ChatInputTextarea aria-label="Message the assistant" placeholder="Ask anything…" />
        <ChatInputSubmit className="self-end" />
      </ChatInput>
    </Chat>
  )
}`,
  },
  a11y: [
    "ChatMessageList is a role=\"log\" region with aria-live=\"polite\", named \"Messages\" unless you pass aria-label, so screen readers read new messages as they arrive; it takes focus, so keyboard users can scroll it with the arrow keys.",
    "While an answer streams in, streaming on its ChatMessage sets aria-busy, so screen readers can wait for the finished message instead of every word.",
    "In ChatInputTextarea Enter sends and Shift+Enter adds a line, and an Enter that picks a word in a Chinese or Japanese input method doesn't send; give the textarea an aria-label, as every example does.",
    "The send button is named \"Send message\", \"Sending\" or \"Stop\", the attach button \"Attach files\" unless you pass label, and each waiting file's remove button \"Remove <file name>\"; image chips tell screen readers the file's name and upload progress.",
    "ChatTypingIndicator is a status that says \"Maya is typing\" when given a name, a failed ChatMessageStatus says \"Not sent\" as an alert (with a Retry button when you pass onRetry), avatars are hidden from screen readers, and ChatMessageHeader stays readable to them on grouped messages, so every message still says who sent it.",
  ],
  faq: [
    {
      q: "Does shadcn/ui have a chat component?",
      a: "Not among its own components. This one is built for shadcn/ui: it uses its Avatar and Button, reads the same theme variables and installs with npx shadcn@latest add into components/ui/chat.tsx.",
    },
    {
      q: "How do I stream AI responses into a shadcn chat?",
      a: "Append each chunk to the answer's text in your state, set streaming on that ChatMessage, and pass busy and onStop to ChatInput so the send button becomes Stop; the list follows the text as it grows unless the reader has scrolled up. The AI assistant example simulates the stream with a timer, so swap in your API or a hook such as the AI SDK's useChat.",
    },
    {
      q: "How do I show Markdown and code in chat messages?",
      a: "ChatBubble takes any React children, so put your Markdown renderer's output in a ChatBubble with variant=\"ghost\", which drops the filled bubble for long answers. ChatCodeBlock shows code with its language or file name and a Copy button, as in the AI assistant example.",
    },
    {
      q: "How does the message list stay on the newest message?",
      a: "ChatMessageList scrolls to the bottom as messages arrive or grow, as long as the reader is within 48px of it (change that with threshold). If they scroll up, it stays put and shows a Jump to latest button, which turns into New messages when something arrives below; a message you send (side=\"end\") always brings the list back down.",
    },
    {
      q: "Can people attach files and images?",
      a: "Yes. ChatInputAttach opens the file picker and passes you the files, ChatInputAttachment shows each one with a preview, progress, an error and a remove button, and canSubmit lets a message with only files be sent. Uploading is yours: the prompt input example fakes the progress and also takes dropped and pasted files.",
    },
    {
      q: "Can I use it for support chats and inboxes, not just AI?",
      a: "Yes. Messages take a side, grouping, a time and a ChatMessageStatus (sending, sent, delivered, read, or not sent with Retry), and ChatTypingIndicator shows the other person typing. The support, inbox and floating widget examples are built from the same parts.",
    },
    {
      q: "Will the chat match my theme?",
      a: "Yes. It reads only shadcn/ui's variables: primary for your bubbles and muted for theirs, input and ring for the composer, card for code blocks, destructive for a failed message. Every example on this page is live in all nine DressCode themes, light and dark.",
    },
  ],
}

export default meta
