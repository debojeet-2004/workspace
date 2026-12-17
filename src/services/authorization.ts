import { cache } from "react";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/database/drizzle";
import { members, projectMembers, projects } from "@/database/schema";
import { getCurrentUser } from "@/lib/session";
import { failure, isUuid, success } from "./utility";

const ALL = ["project_manager", "developer", "viewer"] as const;
const WRITERS = ["project_manager", "developer"] as const;
const MANAGERS = ["project_manager"] as const;

// 1. All project rules in one simple map
const PROJECT_POLICIES = {
  "project.read": ALL,
  "project.update": MANAGERS,
  "project.delete": MANAGERS, // + creator check below
  "project.members.read": ALL,
  "project.members.manage": MANAGERS,

  "issue.read": ALL,
  "issue.create": WRITERS,
  "issue.update": WRITERS,
  "issue.delete": WRITERS,
  "issue.assign": WRITERS,
  "issue.comment": WRITERS,

  "document.read": ALL,
  "document.upload": WRITERS,
  "document.delete": WRITERS,

  "repo.read": ALL,
  "repo.link": WRITERS,
  "repo.unlink": WRITERS,

  "chat.access": WRITERS,
} as const;

type OrgAction = "project.list" | "project.create";
type ProjectAction = keyof typeof PROJECT_POLICIES;
export type Action = OrgAction | ProjectAction;

const getOrgMembership = cache(async (orgId: string, userId: string) => {
  const [member] = await db
    .select({ role: members.role })
    .from(members)
    .where(
      and(eq(members.organizationId, orgId), eq(members.userId, userId)),
    )
    .limit(1);

  return member ?? null;
});

const getProjectAccessRow = cache(
  async (orgId: string, projectId: string, userId: string) => {
    const [row] = await db
      .select({
        orgRole: members.role,
        projectId: projects.id,
        projectRole: projectMembers.role,
        createdBy: projects.createdBy,
      })
      .from(members)
      .leftJoin(
        projects,
        and(
          eq(projects.id, projectId),
          eq(projects.orgId, members.organizationId),
          isNull(projects.deletedAt),
        ),
      )
      .leftJoin(
        projectMembers,
        and(
          eq(projectMembers.projectId, projects.id),
          eq(projectMembers.userId, members.userId),
          eq(projectMembers.orgId, members.organizationId),
        ),
      )
      .where(
        and(eq(members.organizationId, orgId), eq(members.userId, userId)),
      )
      .limit(1);

    return row ?? null;
  },
);

// 2. Single authorize function for every service
export async function authorize(
  action: Action,
  params: {
    orgId: string;
    projectId?: string;
  },
) {
  const user = await getCurrentUser();
  if (!user) return failure("Authentication required.");

  if (!isUuid(params.orgId)) return failure("Invalid organization ID.");

  // Org-level actions (no projectId needed)
  if (action === "project.list" || action === "project.create") {
    const member = await getOrgMembership(params.orgId, user.id);

    if (!member) return failure("User is not a member of this organization.");

    return success({ userId: user.id, orgRole: member.role });
  }

  // Project-level actions (1 query checks org + project + role + creator)
  if (!isUuid(params.projectId)) return failure("Invalid project ID.");

  const row = await getProjectAccessRow(
    params.orgId,
    params.projectId,
    user.id,
  );

  if (!row?.orgRole) return failure("Organization access denied.");
  if (!row?.projectId) return failure("Project not found.");

  const allowedRoles: readonly string[] = PROJECT_POLICIES[action];
  const hasRole = !!row.projectRole && allowedRoles.includes(row.projectRole);
  const isAllowed =
    action === "project.delete"
      ? hasRole && row.createdBy === user.id
      : hasRole;

  if (!isAllowed) {
    return failure("You do not have permission to perform this action.");
  }

  return success({ userId: user.id, role: row.projectRole });
}
