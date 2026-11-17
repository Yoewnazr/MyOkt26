"use client";

import { useRouter } from "next/navigation";
import { Bell, Check } from "lucide-react";

import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/task-meta";
import type { Notification } from "@/lib/types";

interface NotificationsListProps {
  notifications: Notification[];
}

export function NotificationsList({ notifications }: NotificationsListProps) {
  const router = useRouter();

  function handleMarkRead(id: string) {
    void markNotificationRead({ notificationId: id });
    router.refresh();
  }

  function handleMarkAllRead() {
    void markAllNotificationsRead();
    router.refresh();
  }

  const unreadCount = notifications.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-3">
      {unreadCount > 0 ? (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {unreadCount} unread
          </p>
          <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
            Mark all as read
          </Button>
        </div>
      ) : null}

      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={cn(
              "flex items-start gap-3 px-4 py-3",
              !n.read_at && "bg-primary/[0.03]"
            )}
          >
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Bell className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{n.title}</p>
                {!n.read_at ? (
                  <span className="size-2 shrink-0 rounded-full bg-primary" />
                ) : null}
              </div>
              {n.message ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {n.message}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-muted-foreground/70">
                {formatDateTime(n.created_at)}
              </p>
            </div>
            {!n.read_at ? (
              <Button
                variant="ghost"
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={() => handleMarkRead(n.id)}
              >
                <Check className="size-3.5" />
                Mark read
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}