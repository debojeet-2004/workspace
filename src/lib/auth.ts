import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "../database/drizzle";
import {
  accounts,
  sessions,
  users,
  verification,
} from "../database/schema/users/users";
import { organization } from "better-auth/plugins";
import {
  invitations,
  members,
  organizations,
} from "../database/schema/organizations/organizations";
import { ensureDefaultWorkspaceMembership } from "./workspace";

export const auth = betterAuth({
  appName: "workspace",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      // Core Better Auth tables
      user: users,
      account: accounts,
      session: sessions,
      verification: verification,

      // Organization plugin tables
      organization: organizations,
      member: members,
      invitation: invitations,
    },
  }),

  // telling betterauth about the
  // custum cols of the user table
  user: {
    additionalFields: {
      bio: {
        type: "string",
        required: false,
      },
      age: {
        type: "number",
        required: false,
      },
      gender: {
        type: "string",
        required: false,
      },
    },
  },

  // telling that the database is
  // using uuid as the primary key
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },

  advanced: {
    database: {
      generateId: "uuid",
    },
  },

  // Every user automatically belongs to the single shared workspace org.
  databaseHooks: {
    user: {
      create: {
        // Fires on signup (email or social) — new users join the workspace.
        after: async (user) => {
          await ensureDefaultWorkspaceMembership(user.id);
        },
      },
    },
    session: {
      create: {
        // Fires on every login — also covers users created before this hook existed,
        // and points the session at the workspace org.
        before: async (session) => {
          const workspaceId = await ensureDefaultWorkspaceMembership(
            session.userId,
          );

          // console.log("WORKSPACE_ID:", workspaceId);

          return {
            data: {
              ...session,
              activeOrganizationId: workspaceId,
            },
          };
        },
      },
    },
  },

  // plugins: [
  //   organization({
  //     // Invitation email configuration can be added here.
  //     // async sendInvitationEmail(data) {
  //     //   const inviteLink = `https://example.com/accept-invitation/${data.id}`;
  //     //   sendOrganizationInvitation({
  //     //     email: data.email,
  //     //     invitedByUsername: data.inviter.user.name,
  //     //     invitedByEmail: data.inviter.user.email,
  //     //     teamName: data.organization.name,
  //     //     inviteLink,
  //     //   });
  //     // },
  //   }),
  // ],

  plugins: [organization()],

  // social login providers configuration
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID! as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET! as string,
    },
  },

  trustedOrigins: [
    "http://localhost:3000",
    "https://workspace-lemon-seven-68.vercel.app"
  ],
});
