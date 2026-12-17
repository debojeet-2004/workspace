"use client";

import { FcGoogle } from "react-icons/fc";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

type GoogleAuthButtonProps = {
  callbackURL?: string;
};

export default function GoogleAuthButton({
  callbackURL = "/dashboard",
}: GoogleAuthButtonProps) {
  return (
    <Button
      type="button"
      onClick={() =>
        signIn.social({
          provider: "google",
          callbackURL,
        })
      }
      variant="outline"
      className="flex w-full items-center gap-2"
    >
      <FcGoogle className="h-5 w-5" />
      <span>Continue with Google</span>
    </Button>
  );
}