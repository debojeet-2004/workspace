import type { LucideIcon } from "lucide-react";
import { Bug, Code2, FileText, Zap } from "lucide-react";

export interface ChatSuggestion {
  /** Text shown on the chip and sent as the prompt when clicked */
  label: string;
  icon: LucideIcon;
  /** Tailwind text color for the icon, e.g. "text-violet-400" */
  iconClassName?: string;
}

export const DEFAULT_SUGGESTIONS: ChatSuggestion[] = [
  {
    label: "Summarize project docs",
    icon: FileText,
    iconClassName: "text-indigo-400",
  },
  {
    label: "Explain the architecture",
    icon: Code2,
    iconClassName: "text-violet-300",
  },
  {
    label: "Find deployment steps",
    icon: Zap,
    iconClassName: "text-violet-400",
  },
  { label: "Help with this issue", icon: Bug, iconClassName: "text-rose-400" },
];

interface ChatEmptyStateProps {
  suggestions?: ChatSuggestion[];
  onSelectPrompt: (prompt: string) => void;
}

export function ChatEmptyState({
  suggestions = DEFAULT_SUGGESTIONS,
  onSelectPrompt,
}: ChatEmptyStateProps) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6 px-4 py-10 text-center">
      <BotIllustration />

      <div className="space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl">
          Hello! How can I help you today?
        </h2>
        <p className="mx-auto max-w-md text-sm text-zinc-400 sm:text-base">
          Ask questions about your project documentation, architecture, or
          codebase.
        </p>
      </div>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {suggestions.map(({ label, icon: Icon, iconClassName }) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelectPrompt(label)}
            className="group flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] px-5 py-3.5 text-left text-sm text-zinc-200 transition-colors hover:border-violet-400/40 hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70"
          >
            <Icon
              className={`h-5 w-5 shrink-0 ${iconClassName ?? "text-violet-400"}`}
            />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** Inline SVG so there's no image asset to manage. Swap for your own artwork anytime. */
function BotIllustration() {
  return (
    <svg
      viewBox="0 0 320 190"
      className="h-40 w-auto sm:h-44"
      role="img"
      aria-label="Friendly assistant robot"
    >
      <defs>
        <linearGradient id="bot-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9e6ff" />
          <stop offset="1" stopColor="#6f66b8" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id="bot-ear" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8b7bff" />
          <stop offset="1" stopColor="#5b4bd6" />
        </linearGradient>
        <radialGradient id="bot-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#7c6cff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7c6cff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft glow + orbit */}
      <ellipse cx="160" cy="100" rx="120" ry="70" fill="url(#bot-glow)" />
      <ellipse
        cx="160"
        cy="118"
        rx="125"
        ry="26"
        fill="none"
        stroke="#7c6cff"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />

      {/* floating tiles */}
      <g transform="rotate(-12 52 70)">
        <rect x="34" y="48" width="36" height="44" rx="8" fill="#5b4bd6" />
        <rect x="42" y="60" width="20" height="3" rx="1.5" fill="#d9d4ff" />
        <rect x="42" y="68" width="20" height="3" rx="1.5" fill="#d9d4ff" />
        <rect x="42" y="76" width="13" height="3" rx="1.5" fill="#d9d4ff" />
      </g>
      <g transform="rotate(10 262 40)">
        <rect
          x="244"
          y="22"
          width="40"
          height="40"
          rx="10"
          fill="#1d1b2e"
          stroke="#4b4380"
        />
        <path
          d="M259 34l-7 8 7 8M269 34l7 8-7 8"
          fill="none"
          stroke="#cfc9ff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <circle
        cx="268"
        cy="112"
        r="20"
        fill="#14121f"
        stroke="#7c6cff"
        strokeWidth="1.5"
      />
      <path
        d="M259 108h18M259 116h18M266 104l-4 16"
        stroke="#cfc9ff"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* robot */}
      <circle cx="160" cy="12" r="7" fill="#8b7bff" />
      <rect x="158" y="16" width="4" height="12" fill="#8b7bff" />
      <rect x="104" y="48" width="14" height="34" rx="7" fill="url(#bot-ear)" />
      <rect x="202" y="48" width="14" height="34" rx="7" fill="url(#bot-ear)" />
      <path
        d="M112 150c4-26 20-40 48-40s44 14 48 40v30H112z"
        fill="url(#bot-body)"
      />
      <circle cx="160" cy="138" r="7" fill="#8b7bff" opacity="0.85" />
      <rect
        x="110"
        y="26"
        width="100"
        height="78"
        rx="34"
        fill="url(#bot-body)"
      />
      <rect x="118" y="38" width="84" height="52" rx="22" fill="#0e0c18" />
      <circle cx="141" cy="62" r="8" fill="#6ea8ff" />
      <circle cx="179" cy="62" r="8" fill="#6ea8ff" />
      <path
        d="M152 76q8 6 16 0"
        fill="none"
        stroke="#8b7bff"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
