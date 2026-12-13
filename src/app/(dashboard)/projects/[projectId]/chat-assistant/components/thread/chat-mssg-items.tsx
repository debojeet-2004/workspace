"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Bot, Check, Copy } from "lucide-react";
import { projectChatMessages } from "@/database/schema";
// import { RefreshCw } from "lucide-react"; // Regenerate: not supported by the backend yet

type DbChatMessage = typeof projectChatMessages.$inferSelect;

// Loosened so optimistic (not yet saved) messages fit too: they have no sessionId,
// and createdAt may be a Date, a string from the API, or missing.
export type ChatMessage = Pick<
  DbChatMessage,
  "id" | "role" | "content" | "messageIndex"
> & {
  createdAt?: Date | string;
};

interface ChatMessageItemProps {
  message: ChatMessage;
  // Regenerate: not supported by the backend yet. Uncomment together with the button below.
  // isLast?: boolean;
  // onRegenerate?: () => void;
}

export function ChatMessageItem({
  message,
  // isLast,
  // onRegenerate,
}: ChatMessageItemProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard can be blocked (e.g. insecure context); fail silently
    }
  }

  const createdAt = message.createdAt ? new Date(message.createdAt) : null;
  const time = createdAt?.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`group flex w-full gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/15 text-violet-300">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`flex min-w-0 max-w-[85%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm border border-violet-400/20 bg-violet-500/20 px-4 py-2.5 text-sm text-zinc-100">
            {message.content}
          </div>
        ) : (
          <div className="min-w-0 text-sm leading-relaxed text-zinc-200">
            <ReactMarkdown
              components={{
                p: ({ children }) => (
                  <p className="mb-3 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className="mb-3 list-disc space-y-1 pl-5">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-3 list-decimal space-y-1 pl-5">
                    {children}
                  </ol>
                ),
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-violet-300 underline underline-offset-2 hover:text-violet-200"
                  >
                    {children}
                  </a>
                ),
                pre: ({ children }) => (
                  <pre className="mb-3 overflow-x-auto rounded-lg border border-white/10 bg-black/40 p-3 text-xs [&>code]:bg-transparent [&>code]:p-0">
                    {children}
                  </pre>
                ),
                code: ({ children, className }) => (
                  <code
                    className={`rounded bg-white/10 px-1 py-0.5 font-mono text-[0.85em] ${className ?? ""}`}
                  >
                    {children}
                  </code>
                ),
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy message"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 opacity-0 transition-opacity hover:text-zinc-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 group-hover:opacity-100"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>

          {createdAt && (
            <time dateTime={createdAt.toISOString()} suppressHydrationWarning>
              {time}
            </time>
          )}

          {/* Regenerate: not supported by the backend yet. Uncomment when it is.
          {!isUser && isLast && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              aria-label="Regenerate response"
              className="flex items-center gap-1 rounded px-1.5 py-0.5 transition-colors hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Regenerate
            </button>
          )}
          */}
        </div>
      </div>
    </div>
  );
}
