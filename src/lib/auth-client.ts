import { organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.BACKEND_URL || "http://localhost:8000",
  plugins: [organizationClient()],
});
export const { 
  signIn, 
  signUp, 
  useSession, 
  signOut,
  useActiveOrganization,
  useListOrganizations, 
} = authClient;