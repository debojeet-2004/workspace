import type { Metadata } from "next";
import AiShowcase from "@/components/landing/ai-showcase";
import CallToAction from "@/components/landing/cta";
import Features from "@/components/landing/features";
import Footer from "@/components/landing/footer";
import Hero from "@/components/landing/hero";
import Navbar from "@/components/landing/navbar";
import Testimonials from "@/components/landing/testimonials";
import Workflow from "@/components/landing/workflow";

export const metadata: Metadata = {
  title: "Workspace - Project management with context",
  description:
    "Bring project planning, issue tracking, and document-grounded AI into one workspace built for development teams.",
};

export default function Home() {
  return (
    <main className="overflow-hidden bg-[#f7f7f2] text-[#202520]">
      <Navbar />
      <Hero />
      <Features />
      <AiShowcase />
      <Workflow />
      <Testimonials />
      <CallToAction />
      <Footer />
    </main>
  );
}
