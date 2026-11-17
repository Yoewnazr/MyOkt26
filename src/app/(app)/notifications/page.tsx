import type { Metadata } from "next";
import { BellOff } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import { getAllNotifications } from "@/lib/data";
import { NotificationsList } from "@/components/notifications/notifications-list";

export const metadata: Metadata = { title: "Notifications" };

export const instant = false;

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const notifications = await getAllNotifications(user.id);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Assignments, comments, and workspace activity that mention you.
        </p>
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-secondary">
            <BellOff className="size-5 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">No notifications</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              When someone assigns you a task or comments on your work, it will
              show up here.
            </p>
          </div>
        </div>
      ) : (
        <NotificationsList notifications={notifications} />
      )}
    </div>
  );
}
