import type { Metadata } from "next";

import { AppShell } from "@/components/app-shell/app-shell";
import { getCurrentUser } from "@/lib/supabase/server";
import {
  getProfile,
  getRecentNotifications,
  getUnreadNotificationCount,
  getWorkspacesForUser,
  resolveActiveWorkspace,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Dashboard",
};

// The authenticated shell reads the session (cookies) on every request, so
// these routes must be rendered dynamically rather than prerendered.
export const instant = false;

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  const profile = user ? await getProfile(user.id) : null;

  const workspaces = user ? await getWorkspacesForUser(user.id) : [];
  const active = user ? await resolveActiveWorkspace(user.id) : null;
  const [notifications, unreadCount] = user
    ? await Promise.all([
        getRecentNotifications(user.id),
        getUnreadNotificationCount(user.id),
      ])
    : [[], 0];

  return (
    <AppShell
      currentUserId={user?.id ?? null}
      displayName={profile?.display_name ?? user?.email ?? "User"}
      avatarUrl={profile?.avatar_url ?? null}
      email={user?.email ?? null}
      workspaces={workspaces}
      activeWorkspaceId={active?.workspace.id ?? null}
      notifications={notifications}
      unreadNotificationCount={unreadCount}
    >
      {children}
    </AppShell>
  );
}
