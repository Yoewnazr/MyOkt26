import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import { getDashboardStats, getWorkspacesForUser } from "@/lib/data";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const workspaces = await getWorkspacesForUser(user.id);
  const stats = await getDashboardStats(workspaces.map((w) => w.id));

  return <DashboardView workspaces={workspaces} stats={stats} />;
}
