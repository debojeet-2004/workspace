"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AlertCircle, RotateCcw, Send } from "lucide-react";

const MAX_LENGTH = 10000;

type ChatComposerProps = {
  onSend: (message: string) => Promise<void>;
  isTurnActive: boolean;
  error?: string | null;
  onRetry?: () => void;
};

export default function ChatComposer({
  onSend,
  isTurnActive,
  error,
  onRetry,
}: ChatComposerProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isDisabled = isTurnActive || isSending;
  const canSend = message.trim().length > 0 && !isDisabled;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  }, [message]);

  const handleSend = async () => {
    if (!canSend) return;

    try {
      setIsSending(true);
      await onSend(message.trim());
      setMessage("");
    } catch {
      // The parent already surfaces the failure through the `error` prop.
      // Keep the text in the box so the user can edit it or retry.
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 w-full bg-background px-4 pb-4 pt-2">
      <div className="mx-auto max-w-3xl">
        {error && (
          <div className="mb-3 flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/5 p-3">
            <div className="flex items-center gap-2 text-sm text-destructive">
              <AlertCircle className="size-4" />
              <span>{error}</span>
            </div>

            {onRetry && (
              <button
                onClick={onRetry}
                className="flex items-center gap-1 text-sm text-destructive"
              >
                <RotateCcw className="size-3.5" />
                Retry
              </button>
            )}
          </div>
        )}

        <div className="rounded-2xl border bg-background shadow-sm focus-within:border-primary/50">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX_LENGTH))}
            onKeyDown={handleKeyDown}
            disabled={isDisabled}
            maxLength={MAX_LENGTH}
            rows={1}
            placeholder="Ask anything about this project..."
            className="max-h-[200px] min-h-12 w-full resize-none bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />

          <div className="flex items-center justify-between px-3 pb-3">
            <span className="text-xs text-muted-foreground">
              {message.length}/{MAX_LENGTH}
            </span>

            <button
              onClick={() => void handleSend()}
              disabled={!canSend}
              aria-label="Send message"
              className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </div>
        </div>

        <p className="mt-2 text-center text-xs text-muted-foreground">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
