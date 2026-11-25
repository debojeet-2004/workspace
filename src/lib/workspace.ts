import { eq } from "drizzle-orm";

import { db } from "../database/drizzle";
import {
  members,
  organizations,
} from "../database/schema/organizations/organizations";

export const DEFAULT_WORKSPACE_NAME = "Workspace";
export const DEFAULT_WORKSPACE_SLUG = "workspace";

// Memoized so we only hit the DB once per process for the workspace id.
let cachedWorkspaceId: string | null = null;

/**
 * Returns the id of the single shared "workspace" organization used for the MVP.
 * Creates it on first use if it does not exist yet.
 */
export const getDefaultWorkspaceId = async (): Promise<string> => {
  if (cachedWorkspaceId) return cachedWorkspaceId;

  const [existing] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, DEFAULT_WORKSPACE_SLUG))
    .limit(1);

  if (existing) {
    cachedWorkspaceId = existing.id;
    return existing.id;
  }

  const [created] = await db
    .insert(organizations)
    .values({
      name: DEFAULT_WORKSPACE_NAME,
      slug: DEFAULT_WORKSPACE_SLUG,
    })
    .onConflictDoNothing({ target: organizations.slug })
    .returning({ id: organizations.id });

  if (created) {
    cachedWorkspaceId = created.id;
    return created.id;
  }

  // Another request created it between our SELECT and INSERT.
  const [raced] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, DEFAULT_WORKSPACE_SLUG))
    .limit(1);

  if (!raced) throw new Error("Failed to resolve the default workspace");

  cachedWorkspaceId = raced.id;
  return raced.id;
};

/**
 * Idempotently makes the user a member of the default workspace and returns its id.
 * Safe to call on every login.
 */
export const ensureDefaultWorkspaceMembership = async (
  userId: string,
): Promise<string> => {
  const workspaceId = await getDefaultWorkspaceId();

  await db
    .insert(members)
    .values({
      organizationId: workspaceId,
      userId,
      role: "member",
    })
    .onConflictDoNothing();

  return workspaceId;
};
