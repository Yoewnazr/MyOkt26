"use client";

import { useState } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { AppHeader } from "@/components/app-shell/header";
import { RealtimeStatusProvider } from "@/components/app-shell/realtime-status";
import { Sidebar } from "@/components/app-shell/sidebar";
import { useWorkspaceRealtime } from "@/hooks/use-workspace-realtime";
import type { Notification, Workspace } from "@/lib/types";

/**
 * Authenticated application shell: collapsible sidebar + top header + content.
 * Responsive: on mobile the sidebar is hidden and navigation collapses to a
 * drawer (implemented incrementally); content is full-width.
 */
interface AppShellProps {
  children: React.ReactNode;
  currentUserId?: string | null;
  displayName: string;
  avatarUrl: string | null;
  email: string | null;
  workspaces?: Workspace[];
  activeWorkspaceId?: string | null;
  notifications?: Notification[];
  unreadNotificationCount?: number;
}

export function AppShell({
  children,
  currentUserId = null,
  displayName,
  avatarUrl,
  email,
  workspaces = [],
  activeWorkspaceId = null,
  notifications = [],
  unreadNotificationCount = 0,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { status: realtimeStatus } = useWorkspaceRealtime({
    workspaceId: activeWorkspaceId,
    userId: currentUserId,
  });

  return (
    <TooltipProvider delayDuration={200}>
      <RealtimeStatusProvider status={realtimeStatus}>
        <div className="flex h-dvh overflow-hidden">
          <div className="hidden md:block">
            <Sidebar
              collapsed={collapsed}
              onToggle={() => setCollapsed((c) => !c)}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <AppHeader
              displayName={displayName}
              avatarUrl={avatarUrl}
              email={email}
              workspaces={workspaces}
              activeWorkspaceId={activeWorkspaceId}
              notifications={notifications}
              unreadNotificationCount={unreadNotificationCount}
            />
            <main className="flex-1 overflow-y-auto">{children}</main>
          </div>
        </div>
      </RealtimeStatusProvider>
    </TooltipProvider>
  );
}
