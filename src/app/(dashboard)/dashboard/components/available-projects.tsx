import Link from "next/link";
import { ArrowUpRight, FolderKanban, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { get_projects, type projectType } from "../action";

export type DashboardProject = {
  id: string;
  name: string;
  description?: string;
  status: projectType["status"];
  role: projectType["role"];
  href?: string;
};

const statusStyles: Record<projectType["status"], string> = {
  planning:
    "border-sky-500/20 bg-sky-500/[0.08] text-sky-600 dark:text-sky-400",
  active:
    "border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-600 dark:text-emerald-400",
  completed:
    "border-violet-500/20 bg-violet-500/[0.08] text-violet-600 dark:text-violet-400",
  on_hold:
    "border-amber-500/20 bg-amber-500/[0.08] text-amber-600 dark:text-amber-400",
  cancelled: "border-destructive/20 bg-destructive/[0.08] text-destructive",
};

const statusLabels: Record<projectType["status"], string> = {
  planning: "Planning",
  active: "Active",
  completed: "Completed",
  on_hold: "On hold",
  cancelled: "Cancelled",
};

export async function AvailableProjects({
  orgId,
  userId,
}: {
  orgId: string;
  userId: string;
}) {
  let projects: DashboardProject[] = [];

  if (orgId && userId) {
    try {
      const response = await get_projects({ orgId, userId });
      const projectData: projectType[] = response.data?.projects || [];

      console.log(response);
      // console.log("AvailableProjects projectData:", projectData);

      projects = projectData.map((project) => ({
        id: project.id,
        name: project.name,
        description: project.description || undefined,
        status: project.status,
        role: project.role,
        href: `/projects/${project.id}`,
      }));
    } catch (error) {
      console.error("AvailableProjects error:", error);
    }
  }
  const visibleProjects = projects.slice(0, 3);

  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex min-h-9 items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            Available projects
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Pick up where you left off
          </p>
        </div>

        {projects.length > 0 && (
          <Button
            render={<Link href="/projects" />}
            variant="ghost"
            size="sm"
            className="rounded-xl"
          >
            Show all
            <ArrowUpRight className="size-3.5" />
          </Button>
        )}
      </div>

      {visibleProjects.length === 0 ? (
        <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm">
            <Inbox className="size-5" />
          </span>
          <p className="text-sm font-medium">No projects available</p>
          <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
            Projects you create or join will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <Link
              key={project.id}
              href={project.href || "/projects"}
              className="group relative flex min-h-52 w-full max-w-[440px] flex-col overflow-hidden rounded-2xl border border-border/80 bg-background p-4 shadow-sm transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-primary/[0.05] blur-3xl transition-colors group-hover:bg-primary/[0.1]"
              />
              <div className="relative flex items-start justify-between gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06] text-primary transition-colors group-hover:border-primary/25 group-hover:bg-primary/10">
                  <FolderKanban className="size-4.5" />
                </span>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusStyles[project.status]}`}
                >
                  {statusLabels[project.status]}
                </span>
              </div>

              <div className="relative mt-5 min-w-0">
                <h3 className="truncate text-base font-semibold tracking-tight">
                  {project.name}
                </h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
                  {project.description || "No description added yet."}
                </p>
              </div>

              <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-muted-foreground">Your role</p>
                  <p className="mt-0.5 truncate text-xs font-medium capitalize">
                    {project.role.replaceAll("_", " ")}
                  </p>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,transform] group-hover:translate-x-0.5 group-hover:bg-primary/[0.08] group-hover:text-primary">
                  <ArrowUpRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
