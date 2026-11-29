import { handleInstallationCallback } from "@/services/github";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  // 1. Extract GitHub callback parameters
  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");
  const state = searchParams.get("state");

  // 2. Frontend redirect URL
  const fallbackUrl = new URL("/dashboard", request.nextUrl.origin);

  try {
    // 3. Validate required parameters
    if (!installationId || !setupAction || !state) {
      throw new Error("Missing GitHub callback parameters");
    }

    const parsedInstallationId = Number(installationId);

    if (
      !Number.isSafeInteger(parsedInstallationId) ||
      parsedInstallationId <= 0
    ) {
      throw new Error("Invalid installation ID");
    }

    // 4. Call service layer
    await handleInstallationCallback({
      installationId: parsedInstallationId,
      setupAction,
      state,
    });

    // 5. Redirect on success
    fallbackUrl.searchParams.set("status", "success");

    return NextResponse.redirect(fallbackUrl);
  } catch (error) {
    // Log actual error on the server
    console.error("GitHub installation callback failed:", error);

    // 6. Redirect on failure
    fallbackUrl.searchParams.set("status", "failed");

    return NextResponse.redirect(fallbackUrl);
  }
}
