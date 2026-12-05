"use client";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { usePathname } from "next/navigation";
// import BreadcrumbHelper from "@/components/breadcrumb-helper";
import { NotificationSection } from "./notification-section";
import { GithubButton } from "./github-button";

export function MenuBar() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  // const breadcrumbItems = segments.map((segment, index) => ({
  //   name:
  //     segment === "dashboard"
  //       ? "Dashboard"
  //       : segment
  //           .split("-")
  //           .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  //           .join(" "),
  //   href: `/${segments.slice(0, index + 1).join("/")}`,
  // }));

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background/95 px-3 backdrop-blur-md sm:px-5">
      <SidebarTrigger className="size-9 rounded-xl border border-border/70 bg-background shadow-xs" />

      {/* <BreadcrumbHelper
        breadcrumbItems={breadcrumbItems}
        className="min-w-0 flex-1"
      /> */}

      <div className="flex items-center justify-center">
        {/* <GithubButton /> */}
        <NotificationSection />
      </div>
    </header>
  );
}
