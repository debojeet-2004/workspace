import Link from "next/link";
import { ArrowUpRight, Layers3, Menu } from "lucide-react";

const links = [
  { href: "#features", label: "Platform" },
  { href: "#assistant", label: "AI assistant" },
  { href: "#workflow", label: "How it works" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#202520]/10 bg-[#f7f7f2]/90 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link href="/" className="flex items-center gap-2.5" aria-label="Workspace home">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#202520] text-[#d8f36a]">
            <Layers3 aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.04em]">
            workspace
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#646b63] transition-colors hover:text-[#202520]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link
            href="/login"
            className="text-[13px] font-medium text-[#4c554c] transition-colors hover:text-[#202520]"
          >
            Sign in
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#202520] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#384238]"
          >
            Get started
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>

        <details className="relative md:hidden">
          <summary
            aria-label="Open navigation menu"
            className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-[#202520]/15 [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden="true" className="size-5" />
          </summary>
          <div className="absolute right-0 top-12 z-20 flex w-56 flex-col gap-1 rounded-2xl border border-[#202520]/10 bg-[#fffefa] p-2 shadow-xl">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-2.5 text-sm text-[#4c554c] hover:bg-[#f1f2eb]"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              className="mt-1 rounded-xl bg-[#202520] px-3 py-2.5 text-sm font-medium text-white"
            >
              Sign in / Get started
            </Link>
          </div>
        </details>
      </nav>
    </header>
  );
}
