import Link from "next/link";
import { ArrowUpRight, FolderKanban } from "lucide-react";
import type { projectType } from "../../dashboard/action";
import { DeleteProjectButton } from "./delete-project-button";

const statusStyles: Record<projectType["status"], string> = {
  planning: "border-sky-500/20 bg-sky-500/[0.08] text-sky-500",
  active: "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-500",
  completed: "border-violet-500/20 bg-violet-500/[0.08] text-violet-500",
  on_hold: "border-amber-500/20 bg-amber-500/[0.08] text-amber-500",
  cancelled: "border-destructive/20 bg-destructive/[0.08] text-destructive",
};

const statusLabels: Record<projectType["status"], string> = {
  planning: "Planning",
  active: "Active",
  completed: "Completed",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

export function ProjectCard({
  project,
  orgId,
}: {
  project: projectType;
  orgId: string;
}) {
  return (
    // The wrapper holds the card styles + hover effect.
    // The delete button is a sibling of <Link>, not a child, so clicking it
    // (or anything inside its dialog) never triggers navigation.
    <div className="group relative flex min-h-64 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <Link href={`/projects/${project.id}`} className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-border/70 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06] text-primary">
              <FolderKanban className="size-4.5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Project
              </p>
              <h2 className="mt-1 truncate text-base font-semibold tracking-tight">
                {project.name}
              </h2>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyles[project.status]}`}
          >
            {statusLabels[project.status]}
          </span>
        </div>

        <div className="flex flex-1 flex-col px-5 py-4">
          <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
            {project.description || "No description added."}
          </p>

          <div className="mt-auto flex items-end justify-between gap-4 pt-5">
            <div className="min-w-0 ">
              <p className="text-xs text-muted-foreground">Role :</p>
              <p className="mt-1 truncate text-xs font-medium capitalize">
                {project.role.replaceAll("_", " ")}
              </p>
            </div>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-[color,background-color,transform] group-hover:border-primary/20 group-hover:bg-primary/[0.06] group-hover:text-primary">
              <ArrowUpRight className="size-4" />
            </span>
          </div>
        </div>
      </Link>

      {/* Sits just left of the arrow button: px-5 (20px) + arrow (36px) + gap (8px) = right-16 */}
      <DeleteProjectButton
        projectId={project.id}
        projectName={project.name}
        orgId={orgId}
        className="absolute bottom-4 right-16"
      />
    </div>
  );
}
