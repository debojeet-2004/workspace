import { db } from "@/database/drizzle";
import { organizations } from "@/database/schema";
import { eq } from "drizzle-orm";

export const getOrgbyId = async (orgId: string) => {
  const [org] = await db
    .select({
      id: organizations.id,
    })
    .from(organizations)
    .where(eq(organizations.id, orgId))
    .limit(1);

  return org;
};
