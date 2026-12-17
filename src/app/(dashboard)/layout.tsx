import { Suspense } from "react";
import { connection } from "next/server";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/appSidebar";
import { MenuBar } from "./components/menu-bar";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import { Spinner } from "@/components/ui/spinner";

async function DashboardContent({ children }: { children: React.ReactNode }) {
  await connection();

  const loggedInUser = await getCurrentUser();

  if (!loggedInUser) {
    redirect("/login");
  }

  return (
    <SidebarProvider>
      <Suspense fallback={null}>
        <AppSidebar
          user={{
            name: loggedInUser.name ?? "",
            email: loggedInUser.email ?? "",
            image: loggedInUser.image ?? undefined,
          }}
        />
      </Suspense>
      <SidebarInset>
        <MenuBar />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex justify-center items-center p-6">
          <Spinner />
        </div>
      }
    >
      <DashboardContent>{children}</DashboardContent>
    </Suspense>
  );
}
