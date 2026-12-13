import Link from "next/link";
import { Layers3 } from "lucide-react";

const footerLinks = [
  { href: "#features", label: "Platform" },
  { href: "#assistant", label: "AI assistant" },
  { href: "#workflow", label: "How it works" },
];

export default function Footer() {
  return (
    <footer className="border-t border-[#202520]/10 bg-[#f7f7f2] px-5 py-8 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Workspace home">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#202520] text-[#d8f36a]">
            <Layers3 aria-hidden="true" className="size-4" />
          </span>
          <span className="text-sm font-semibold tracking-[-0.04em]">
            workspace
          </span>
        </Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2">
          {footerLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs text-[#737a70] transition-colors hover:text-[#202520]"
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/login"
            className="text-xs text-[#737a70] transition-colors hover:text-[#202520]"
          >
            Sign in
          </Link>
        </nav>
        <p className="text-[10px] text-[#92998e]">Workspace</p>
      </div>
    </footer>
  );
}
