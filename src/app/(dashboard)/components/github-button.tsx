"use client";

import { Check } from "lucide-react";
import { FaGithub } from "react-icons/fa";

import { Button } from "@/components/ui/button";

export function GithubButton({
  connected = false,
  onClick,
}: {
  connected?: boolean;
  onClick?: () => void;
}) {
  if (connected) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onClick}
        className="rounded-xl border-emerald-500/20 bg-emerald-500/[0.08] text-emerald-600 hover:bg-emerald-500/[0.14] hover:text-emerald-600 dark:text-emerald-400"
      >
        <FaGithub />
        <span className="hidden sm:inline">GitHub connected</span>
        <Check className="size-3.5" />
      </Button>
    );
  }

  return (
    <Button type="button" size="sm" onClick={onClick} className="rounded-xl">
      <FaGithub />
      <span className="hidden sm:inline">Connect GitHub</span>
    </Button>
  );
}
