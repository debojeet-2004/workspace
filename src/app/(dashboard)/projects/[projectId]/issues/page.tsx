import { getSession } from "@/lib/session";
import { CreateIssueButton } from "../components/create-issue-button";
import { notFound } from "next/navigation";

export const instant = false;

export default async function ProjectIssuesPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const [{ projectId }, session] = await Promise.all([params, getSession()]);
  const orgId = session?.session?.activeOrganizationId;

  if (!orgId) {
    notFound();
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary/80">
            Project work
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Issues</h1>
        </div>
        <CreateIssueButton orgId={orgId} projectId={projectId} />
      </header>

      <section className="flex min-h-[420px] items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 text-center">
        <p className="text-sm text-muted-foreground">
          This project&apos;s issues will appear here.
        </p>
      </section>
    </div>
  );
}
