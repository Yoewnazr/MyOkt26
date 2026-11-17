import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  getDashboardData,
  getPersonalSnapshot,
  getWorkspacesForUser,
  resolveActiveWorkspace,
} from "@/lib/data";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const instant = false;

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const workspaces = await getWorkspacesForUser(user.id);
  const active = await resolveActiveWorkspace(user.id);

  const data = active
    ? await getDashboardData(active.workspace.id, user.id)
    : {
        totalProjects: 0,
        tasksByStatus: { todo: 0, in_progress: 0, review: 0, done: 0 },
        overdueTasks: 0,
        upcomingDeadlines: 0,
        myTasks: [],
        upcomingTasks: [],
        recentActivity: [],
      };

  const snapshot = await getPersonalSnapshot(user.id);

  return (
    <DashboardView
      workspaces={workspaces}
      activeWorkspaceName={active?.workspace.name ?? null}
      data={data}
      hasWorkspace={Boolean(active)}
      snapshot={snapshot}
    />
  );
}
