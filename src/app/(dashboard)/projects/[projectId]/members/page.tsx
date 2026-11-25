import { Users } from "lucide-react";

export const instant = false;

export default function ProjectMembersPage() {
  return (
    <div className="flex w-full flex-col gap-5">
      <h1 className="text-2xl font-semibold tracking-tight">Project members</h1>
      <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 text-center">
        <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
          <Users className="size-5" />
        </span>
        <p className="text-sm font-medium">No additional members</p>
      </section>
    </div>
  );
}
