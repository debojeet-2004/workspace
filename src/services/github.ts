import crypto from "node:crypto";
import { failure, handleActionError, success } from "./utility";
import { getOrgbyId } from "@/database/repositories/orgs/repo";
import { githubApp } from "@/lib/github";
import {
  linkInstallationToOrg,
  upsertInstallation,
  upsertOrgRepositories,
} from "@/database/repositories/github/repo";
import { authorize } from "./authorization";

const sanitizeReturnTo = (path?: string) =>
  path && path.startsWith("/") && !path.startsWith("//") ? path : "/dashboard";

export const buildInstallationUrl = async (
  orgId: string,
  userId: string,
  returnTo = "/dashboard",
) => {
  try {
    const appSlug = process.env.GITHUB_APP_SLUG;
    if (!appSlug) return failure("GitHub App slug is missing.");

    const secret = process.env.GITHUB_STATE_SECRET;
    if (!secret) return failure("GitHub state secret is missing.");

    const org = await getOrgbyId(orgId);
    if (!org) return failure("Organization not found.");

    const payload = Buffer.from(
      JSON.stringify({
        orgId,
        userId,
        returnTo: sanitizeReturnTo(returnTo),
        timestamp: Date.now(),
      }),
    ).toString("base64url");

    const signature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("base64url");

    const state = `${payload}.${signature}`;

    const url = new URL(`https://github.com/apps/${appSlug}/installations/new`);
    url.searchParams.set("state", state);

    return success({ url: url.toString() });
  } catch (error) {
    return handleActionError(
      "buildInstallationUrl",
      error,
      "Unable to start GitHub installation.",
    );
  }
};

const verifyInstallationState = (state: string) => {
  const secret = process.env.GITHUB_STATE_SECRET;
  if (!secret) return failure("GitHub state secret is missing.");

  const [payload, receivedSignature] = state.split(".");
  if (!payload || !receivedSignature) return failure("Invalid state token.");

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const received = Buffer.from(receivedSignature);
  const expected = Buffer.from(expectedSignature);

  if (
    received.length !== expected.length ||
    !crypto.timingSafeEqual(received, expected)
  ) {
    return failure("Invalid state signature.");
  }

  let data: {
    orgId?: string;
    userId?: string;
    returnTo?: string;
    timestamp?: number;
  };
  try {
    data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return failure("Invalid state payload.");
  }

  const { orgId, userId, returnTo, timestamp } = data;
  if (!orgId || !userId || !timestamp) {
    return failure("Invalid state payload.");
  }

  // Token expires after 20 minutes
  const isExpired = Date.now() - timestamp > 20 * 60 * 1000;
  if (isExpired || timestamp > Date.now()) {
    return failure("State token expired or invalid.");
  }

  return success({
    orgId,
    userId,
    returnTo: sanitizeReturnTo(returnTo),
  });
};

export type InstallationCallbackInput = {
  installationId: number;
  setupAction: "install" | "update" | "request" | "uninstall" | string;
  state: string;
};

export const handleInstallationCallback = async (
  input: InstallationCallbackInput,
) => {
  try {
    // 1. Verify state and recover organization/user IDs + returnTo.
    const state = verifyInstallationState(input.state);
    if (!state.success) return failure(state.errormessage);

    // 2. Verify organization exists.
    const org = await getOrgbyId(state.data.orgId);
    if (!org) return failure("Organization not found.");

    // 3. Verify GitHub installation.
    const { data: installation } = await githubApp.octokit.request(
      "GET /app/installations/{installation_id}",
      { installation_id: input.installationId },
    );

    // 4. Extract GitHub account details.
    const account = installation.account;
    const accountLogin =
      account && "login" in account
        ? account.login
        : account && "slug" in account
          ? account.slug
          : undefined;

    if (!account || !accountLogin) {
      return failure("Invalid GitHub installation account.");
    }

    const accountId = String(account.id);
    const accountType =
      ("type" in account && account.type) || installation.target_type || "User";

    // 5. Save/update the global installation record.
    const savedInstallation = await upsertInstallation({
      installationId: input.installationId,
      accountId,
      accountLogin,
      accountType,
      permissions: (installation.permissions ?? {}) as Record<string, string>,
      suspendedAt: installation.suspended_at
        ? new Date(installation.suspended_at)
        : null,
      uninstalledAt: null,
    });

    // 6. Link installation to the organization.
    await linkInstallationToOrg({
      orgId: state.data.orgId,
      installationRefId: savedInstallation.id,
      linkedBy: state.data.userId,
    });

    // 7. Fetch repositories accessible through this installation.
    const installationOctokit = await githubApp.getInstallationOctokit(
      input.installationId,
    );

    const allRepos: Array<{
      githubRepositoryId: string;
      repoOwner: string;
      repoName: string;
      fullName: string;
      defaultBranch: string | null;
      isPrivate: boolean;
    }> = [];

    let page = 1;
    const perPage = 100;

    while (true) {
      const { data } = await installationOctokit.request(
        "GET /installation/repositories",
        { per_page: perPage, page },
      );

      for (const repo of data.repositories) {
        allRepos.push({
          githubRepositoryId: String(repo.id),
          repoOwner: repo.owner.login,
          repoName: repo.name,
          fullName: repo.full_name,
          defaultBranch: repo.default_branch ?? null,
          isPrivate: repo.private,
        });
      }

      if (
        data.repositories.length < perPage ||
        allRepos.length >= data.total_count
      ) {
        break;
      }

      page++;
    }

    // 8. Save repositories against the organization.
    if (allRepos.length > 0) {
      await upsertOrgRepositories({
        orgId: state.data.orgId,
        installationRefId: savedInstallation.id,
        repos: allRepos,
      });
    }

    // 9. Return success with returnTo for the callback redirect.
    return success({
      installationId: savedInstallation.installationId,
      repoCount: allRepos.length,
      returnTo: state.data.returnTo,
    });
  } catch (error) {
    return handleActionError(
      "handleInstallationCallback",
      error,
      "Failed to complete GitHub installation.",
    );
  }
};

// everyone can see their installation only
//
// export const getInstallations = async (input:{
//     orgId:string;
//     orgRole:"owner" | "admin" | "member";
// }) => {
//     try {
//         const access = await authorize("")
//     } catch (error) {

//     }
// }
