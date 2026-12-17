import { cache } from "react";
import { auth } from "./auth";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";

export const getSession = cache(async () => {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    return session;
  } catch (error) {
    unstable_rethrow(error);
    console.error("ERROR GETTING SESSION:", error);
    return null;
  }
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  return session?.user || null;
});
