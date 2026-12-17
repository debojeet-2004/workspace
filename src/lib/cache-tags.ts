export function orgProjectsTag(orgId: string) {
  return `org-projects:${orgId}`;
}

export function projectListTag(orgId: string, userId: string) {
  return `projects:${orgId}:${userId}`;
}

export function projectTag(orgId: string, projectId: string) {
  return `project:${orgId}:${projectId}`;
}

export function projectIssuesTag(orgId: string, projectId: string) {
  return `issues:${orgId}:${projectId}`;
}

export function projectMembersTag(orgId: string, projectId: string) {
  return `members:${orgId}:${projectId}`;
}
