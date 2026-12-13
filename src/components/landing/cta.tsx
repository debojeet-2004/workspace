import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";

export default function CallToAction() {
  return (
    <section className="px-5 pb-16 sm:px-8 sm:pb-20">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[24px] bg-[#d8f36a] px-6 py-12 sm:px-10 sm:py-16 lg:px-16">
        <div className="absolute -right-16 -top-32 size-80 rounded-full border border-[#202520]/10" />
        <div className="absolute -right-2 -top-16 size-52 rounded-full border border-[#202520]/10" />
        <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#465536]/75">
              Your next project starts here
            </p>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.03] tracking-[-0.06em] text-[#202520] sm:text-5xl">
              Bring the work
              <br className="hidden sm:block" /> back into focus.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-[#465536]/80">
              Give your team one place to plan, track, and find the context
              behind the work.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <Link
              href="/login"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#202520] px-5 text-sm font-medium text-white transition-colors hover:bg-[#384238]"
            >
              Get started
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
            <span className="flex items-center gap-1.5 text-[10px] text-[#465536]/75">
              <Check aria-hidden="true" className="size-3" />
              Sign in to open your workspace
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
