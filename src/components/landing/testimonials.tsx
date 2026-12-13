import { Quote } from "lucide-react";

export default function Testimonials() {
  return (
    <section className="bg-[#fffefa] px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#71823e]">
            Built for real teams
          </p>
          <h2 className="mt-4 max-w-lg font-serif text-4xl leading-[1.06] tracking-[-0.06em] sm:text-5xl">
            The best proof comes from the people doing the work.
          </h2>
        </div>
        <div className="border-l-2 border-[#d8f36a] pl-5 sm:pl-7">
          <Quote aria-hidden="true" className="size-5 text-[#71823e]" />
          <p className="mt-4 max-w-xl text-lg leading-8 tracking-[-0.02em] text-[#687067] sm:text-xl">
            Customer stories will appear here as teams share their experience
            with Workspace.
          </p>
          <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#899080]">
            Testimonial placeholder - replace with verified customer feedback
          </p>
        </div>
      </div>
    </section>
  );
}
