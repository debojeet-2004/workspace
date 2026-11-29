export type IssueType = "bug" | "feature" | "improvement";
export type IssueStatus =
  "cancled" | "todo" | "in_progress" | "review" | "completed";
export type IssuePriority = "low" | "medium" | "high" | "urgent";
export type IssueStatusTab =
  "all" | "open" | "in_progress" | "review" | "completed";

export type IssuePerson = {
  name: string;
  initials: string;
  color: string;
  avatarUrl?: string | null;
  userId?: string;
};

export type IssueComment = {
  id: string;
  author: IssuePerson;
  body: string;
  createdAt: string;
};

export type Issue = {
  id: string;
  title: string;
  description: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  deadline: string | null;
  createdAt: string;

  assignees: IssuePerson[];
  createdBy: IssuePerson;
  comments?: IssueComment[];
  canAssign?: boolean;
  canComment?: boolean;
};

export type IssueListItem = {
  id: string;
  title: string;
  type: IssueType;
  status: IssueStatus;
  priority: IssuePriority;
  deadline: string | null;
  createdBy: string;
  userAvator: string | null;
};

export type AssignableProjectMember = {
  userId: string;
  userName: string;
  userEmail: string;
  userImage: string | null;
  role: "project_manager" | "developer";
};
