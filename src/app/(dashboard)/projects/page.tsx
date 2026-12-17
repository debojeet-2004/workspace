import { Suspense } from "react";
import { FolderKanban } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CreateProjectButton } from "./components/create-project-button";
import { ProjectCard } from "./components/project-card";
import { get_projects, type projectType } from "../dashboard/action";
import { getSession } from "@/lib/session";

function ProjectsSkeleton() {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-8 w-36" />
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="min-h-64 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

async function ProjectsContent() {
  const data = await getSession();
  const orgId = data?.session?.activeOrganizationId || "";
  let projects: projectType[] = [];

  if (orgId) {
    try {
      const response = await get_projects({ orgId });
      if (!response.success) {
        console.error(response.errormessage);
      } else {
        projects = response.data;
      }
    } catch (error) {
      console.error("Projects page error:", error);
    }
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            All projects
          </h1>
        </div>
        <CreateProjectButton orgId={orgId} />
      </header>

      {projects.length === 0 ? (
        <section className="min-h-[420px] rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
          <div className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm">
              <FolderKanban className="size-5" />
            </span>
            <p className="text-sm font-medium">No projects available</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
              Create your first project to start organizing work.
            </p>
          </div>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} orgId={orgId} />
          ))}
        </section>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<ProjectsSkeleton />}>
      <ProjectsContent />
    </Suspense>
  );
}
