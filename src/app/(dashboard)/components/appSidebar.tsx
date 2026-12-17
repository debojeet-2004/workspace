"use client";

import * as React from "react";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useActiveOrganization } from "@/lib/auth-client";
import {
  Bug,
  ChevronsUpDown,
  FileText,
  Flower2,
  LayoutDashboard,
  Settings2,
  Upload,
  Users,
  ArrowLeft,
  Bot,
} from "lucide-react";
import { usePathname } from "next/navigation";

const nav_items = [
  {
    title: "Projects",
    url: `/projects`,
    icon: FileText,
  },
  // {
  //   title: "Settings",
  //   url: `/settings`,
  //   icon: Settings2,
  // },
];

type SidebarUser = {
  name: string;
  email: string;
  image?: string;
};

export function AppSidebar({
  user: initialUser,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user?: SidebarUser }) {
  const pathname = usePathname();
  const activeOrganization = useActiveOrganization();
  const organizationName = activeOrganization.data?.name?.trim();

  const projectMatch = pathname.match(/^\/projects\/([^/]+)(?:\/|$)/);
  const projectId = projectMatch?.[1];
  const isInsideProject = Boolean(projectId);

  const platformNavItems = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    ...nav_items,
  ];

  const projectNavItems = projectId
    ? [
        {
          title: "Go back to dashboard",
          url: `/dashboard`,
          icon: ArrowLeft,
        },
        {
          title: "Dashboard",
          url: `/projects/${projectId}`,
          icon: LayoutDashboard,
        },
        {
          title: "Issues",
          url: `/projects/${projectId}/issues`,
          icon: Bug,
        },
        {
          title: "Uploaded files",
          url: `/projects/${projectId}/uploadedfiles`,
          icon: Upload,
        },
        {
          title: "Project members",
          url: `/projects/${projectId}/members`,
          icon: Users,
        },
        {
          title: "Chat Assistant",
          url: `/projects/${projectId}/chat-assistant`,
          icon: Bot,
        },
      ]
    : [];

  const user = initialUser ?? {
    name: "",
    email: "",
    image: undefined,
  };

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="cursor-default hover:bg-transparent active:bg-transparent"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-primary/5 text-primary">
                <Flower2 className="size-4" />
              </span>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{organizationName}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          items={isInsideProject ? projectNavItems : platformNavItems}
          itemsCategory={isInsideProject ? "Project" : "Platform"}
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}
