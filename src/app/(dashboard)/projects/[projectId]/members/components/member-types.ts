export type ProjectMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  gender: "Male" | "Female";
  role: MemberRole;
  joinedAt: string;
};

export type MemberTab = "members" | "activity";


export type MemberRole =
  | "project_manager"
  | "developer"
  | "viewer";
