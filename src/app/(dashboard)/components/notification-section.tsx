"use client";

import { Bell, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type NotificationItem = {
  id: string;
  title: string;
  description?: string;
};

export function NotificationSection({
  notifications = [],
}: {
  notifications?: NotificationItem[];
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-xl"
            aria-label="Open notifications"
          />
        }
      >
        <Bell className="size-4" />
        {notifications.length > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary ring-2 ring-background"
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[calc(100vw-2rem)] max-w-80 rounded-2xl p-2"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2 text-sm font-medium text-foreground">
            Notifications
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        {notifications.length === 0 ? (
          <div className="flex min-h-36 flex-col items-center justify-center px-6 py-8 text-center">
            <span className="mb-3 flex size-11 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground">
              <Inbox className="size-5" />
            </span>
            <p className="text-sm font-medium">No new notifications</p>
            <p className="mt-1 text-xs text-muted-foreground">
              You&apos;re all caught up.
            </p>
          </div>
        ) : (
          <DropdownMenuGroup>
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="rounded-xl px-3 py-2.5 hover:bg-accent"
              >
                <p className="text-sm font-medium">{notification.title}</p>
                {notification.description && (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {notification.description}
                  </p>
                )}
              </div>
            ))}
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
