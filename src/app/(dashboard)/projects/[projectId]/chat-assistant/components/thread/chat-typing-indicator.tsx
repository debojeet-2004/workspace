import { Bot } from "lucide-react";

interface ChatTypingIndicatorProps {
  className?: string;
}

export function ChatTypingIndicator({
  className = "",
}: ChatTypingIndicatorProps) {
  return (
    <div role="status" className={`flex w-full gap-3 ${className}`}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-violet-400/30 bg-violet-500/15 text-violet-300">
        <Bot className="h-4 w-4" />
      </div>

      <div className="flex h-8 items-center gap-1" aria-hidden="true">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 rounded-full bg-violet-300/70 motion-safe:animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>

      <span className="sr-only">Assistant is typing</span>
    </div>
  );
}
