import { db } from "@/database/drizzle";
import { and, eq, sql } from "drizzle-orm";

import {
  githubInstallations,
  githubRepos,
  orgInstallations,
} from "@/database/schema/index";

// Insert or update a GitHub App installation globally.
export const upsertInstallation = async (params: {
  installationId: number;
  accountId: string;
  accountLogin: string;
  accountType: string;
  permissions?: Record<string, string>;
  suspendedAt?: Date | null;
  uninstalledAt?: Date | null;
}) => {
  const [installation] = await db
    .insert(githubInstallations)
    .values({
      installationId: params.installationId,
      accountId: params.accountId,
      accountLogin: params.accountLogin,
      accountType: params.accountType,
      permissions: params.permissions,
      suspendedAt: params.suspendedAt ?? null,
      uninstalledAt: params.uninstalledAt ?? null,
    })
    .onConflictDoUpdate({
      target: githubInstallations.installationId,
      set: {
        accountId: params.accountId,
        accountLogin: params.accountLogin,
        accountType: params.accountType,
        permissions: params.permissions,
        suspendedAt: params.suspendedAt ?? null,
        uninstalledAt: params.uninstalledAt ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  return installation;
};

// Link an existing GitHub installation to an organization.
export const linkInstallationToOrg = async (params: {
  orgId: string;
  installationRefId: string;
  linkedBy: string;
}) => {
  const [mapping] = await db
    .insert(orgInstallations)
    .values({
      orgId: params.orgId,
      installationRefId: params.installationRefId,
      linkedBy: params.linkedBy,
    })
    .onConflictDoNothing({
      target: [orgInstallations.orgId, orgInstallations.installationRefId],
    })
    .returning();

  return mapping;
};

// Insert or update repositories belonging to an organization.
export const upsertOrgRepositories = async (params: {
  orgId: string;
  installationRefId: string;
  repos: Array<{
    githubRepositoryId: string;
    repoOwner: string;
    repoName: string;
    fullName: string;
    defaultBranch: string | null;
    isPrivate: boolean;
  }>;
}) => {
  if (params.repos.length === 0) return [];

  const values = params.repos.map((repo) => ({
    orgId: params.orgId,
    installationRefId: params.installationRefId,
    githubRepositoryId: repo.githubRepositoryId,
    repoOwner: repo.repoOwner,
    repoName: repo.repoName,
    fullName: repo.fullName,
    defaultBranch: repo.defaultBranch ?? "main",
    isPrivate: repo.isPrivate,
  }));

  const rows = await db
    .insert(githubRepos)
    .values(values)
    .onConflictDoUpdate({
      target: [
        githubRepos.orgId,
        githubRepos.installationRefId,
        githubRepos.githubRepositoryId,
      ],
      set: {
        repoOwner: sql`excluded.repo_owner`,
        repoName: sql`excluded.repo_name`,
        fullName: sql`excluded.full_name`,
        defaultBranch: sql`excluded.default_branch`,
        isPrivate: sql`excluded.is_private`,
        updatedAt: new Date(),
      },
    })
    .returning();

  return rows;
};

export const getInstallations = async (params: {
  orgId: string;
  linkedBy: string;
}) => {
  const installations = await db
    .select({
      id: githubInstallations.id,
      installationId: githubInstallations.installationId,
      accountLogin: githubInstallations.accountLogin,
      accountType: githubInstallations.accountType,
      suspendedAt: githubInstallations.suspendedAt,
      uninstalledAt: githubInstallations.uninstalledAt,
      linkedAt: orgInstallations.createdAt,
    })
    .from(orgInstallations)
    .innerJoin(
      githubInstallations,
      eq(orgInstallations.installationRefId, githubInstallations.id),
    )
    .where(
      and(
        eq(orgInstallations.orgId, params.orgId),
        eq(orgInstallations.linkedBy, params.linkedBy),
      ),
    );

  return installations;
};

// Find a linked org installation record
export const getOrgInstallation = async (params: {
  orgId: string;
  installationRefId: string;
}) => {
  const [record] = await db
    .select()
    .from(orgInstallations)
    .where(
      and(
        eq(orgInstallations.orgId, params.orgId),
        eq(orgInstallations.installationRefId, params.installationRefId),
      ),
    )
    .limit(1);
  return record;
};

// Delete strictly from orgInstallations
export const deleteOrgInstallation = async (params: {
  orgId: string;
  installationRefId: string;
}) => {
  const [deleted] = await db
    .delete(orgInstallations)
    .where(
      and(
        eq(orgInstallations.orgId, params.orgId),
        eq(orgInstallations.installationRefId, params.installationRefId),
      ),
    )
    .returning();
  return deleted;
};

// List repositories belonging to the organization through linked installations
export const getOrgRepos = async (params: {
  orgId: string;
  linkedBy?: string;
  installationRefId?: string;
}) => {
  const conditions = [
    eq(githubRepos.orgId, params.orgId),
    eq(orgInstallations.orgId, params.orgId),
  ];

  if (params.linkedBy) {
    conditions.push(eq(orgInstallations.linkedBy, params.linkedBy));
  }

  if (params.installationRefId) {
    conditions.push(
      eq(githubRepos.installationRefId, params.installationRefId),
    );
  }

  return await db
    .select({
      id: githubRepos.id,
      installationRefId: githubRepos.installationRefId,
      githubRepositoryId: githubRepos.githubRepositoryId,
      repoOwner: githubRepos.repoOwner,
      repoName: githubRepos.repoName,
      fullName: githubRepos.fullName,
      defaultBranch: githubRepos.defaultBranch,
      isPrivate: githubRepos.isPrivate,
      syncStatus: githubRepos.syncStatus,
      lastSyncedAt: githubRepos.lastSyncedAt,
      accountLogin: githubInstallations.accountLogin,
      accountType: githubInstallations.accountType,
    })
    .from(githubRepos)
    .innerJoin(
      orgInstallations,
      and(
        eq(githubRepos.orgId, orgInstallations.orgId),
        eq(githubRepos.installationRefId, orgInstallations.installationRefId),
      ),
    )
    .innerJoin(
      githubInstallations,
      eq(orgInstallations.installationRefId, githubInstallations.id),
    )
    .where(and(...conditions));
};
