import { Suspense } from "react";
import Link from "next/link";
import { Layers3, LockKeyhole } from "lucide-react";

import GoogleAuthButton from "../_components/googleAuthButton";
import LoginVisual from "../_components/login-visual";

// Only allow relative paths, so nobody can use ?next= to redirect to another site.
function getSafeNext(next: string | string[] | undefined) {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value) return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/dashboard";
  }
  return value;
}

async function LoginAuthButton({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const callbackURL = getSafeNext(next);
  return <GoogleAuthButton callbackURL={callbackURL} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  return (
    <main className="min-h-svh bg-[#0b0d0b] text-[#f4f5ef] lg:grid lg:h-svh lg:grid-cols-[43%_57%] lg:overflow-hidden">
      <section className="relative flex min-h-svh flex-col px-6 py-7 sm:px-10 lg:px-11 xl:px-16">
        <Link
          href="/"
          aria-label="Workspace home"
          className="mx-auto flex w-full max-w-[410px] items-center gap-3 lg:mx-0"
        >
          <span className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#d8f36a]">
            <Layers3 aria-hidden="true" className="size-[18px]" strokeWidth={2} />
          </span>
          <span className="text-[16px] font-semibold tracking-[-0.04em]">
            workspace
          </span>
        </Link>

        <div className="mx-auto my-auto w-full max-w-[410px] py-16">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a6b27f]">
            Your work, in one place
          </p>
          <h1 className="mt-4 font-serif text-[42px] leading-[1.05] tracking-[-0.06em] text-[#f4f5ef] sm:text-[48px]">
            Welcome back.
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-6 text-[#989e95]">
            Manage projects, collaborate with your team, and let AI handle the
            complexity.
          </p>

          <div className="mt-9">
            <Suspense fallback={<GoogleAuthButton callbackURL="/dashboard" />}>
              <LoginAuthButton searchParams={searchParams} />
            </Suspense>
          </div>

          <div className="mt-6 flex items-start gap-2.5 text-[11px] leading-5 text-[#777e75]">
            <LockKeyhole
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-[#9aa582]"
            />
            <p>
              Secure sign-in with Google. Your account and project data stay
              protected.
            </p>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[410px] items-center justify-between gap-4 text-[10px] text-[#626960] lg:mx-0">
          <span>Workspace for development teams</span>
          <span className="hidden sm:inline">Sign in to continue</span>
        </div>
      </section>

      <LoginVisual />
    </main>
  );
}
