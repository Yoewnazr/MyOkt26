import { createClient } from "@/lib/supabase/server";
import type { DashboardStats, Profile, Workspace } from "@/lib/types";

/**
 * Returns the profile row for a user, or null if none exists yet.
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) return null;
  return (data as Profile) ?? null;
}

/**
 * Returns the workspaces the given user is a member of, oldest first.
 */
export async function getWorkspacesForUser(
  userId: string
): Promise<Workspace[]> {
  const supabase = await createClient();

  const { data: memberships, error } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId);

  if (error) return [];

  const ids = (memberships ?? []).map((m) => m.workspace_id);
  if (ids.length === 0) return [];

  const { data: workspaces } = await supabase
    .from("workspaces")
    .select("*")
    .in("id", ids)
    .order("created_at", { ascending: true });

  return (workspaces as Workspace[]) ?? [];
}

/**
 * Aggregated counts for the dashboard stat cards across a set of workspaces.
 */
export async function getDashboardStats(
  workspaceIds: string[]
): Promise<DashboardStats> {
  const empty: DashboardStats = {
    totalProjects: 0,
    pendingTasks: 0,
    completedTasks: 0,
    upcomingDeadlines: 0,
  };

  if (workspaceIds.length === 0) return empty;

  const supabase = await createClient();
  const now = new Date();
  const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    { count: totalProjects },
    { count: pendingTasks },
    { count: completedTasks },
    { count: upcomingDeadlines },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .in("workspace_id", workspaceIds),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .in("workspace_id", workspaceIds)
      .in("status", ["todo", "in_progress"]),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .in("workspace_id", workspaceIds)
      .eq("status", "done"),
    supabase
      .from("tasks")
      .select("*", { count: "exact", head: true })
      .in("workspace_id", workspaceIds)
      .gte("due_at", now.toISOString())
      .lte("due_at", inSevenDays.toISOString()),
  ]);

  return {
    totalProjects: totalProjects ?? 0,
    pendingTasks: pendingTasks ?? 0,
    completedTasks: completedTasks ?? 0,
    upcomingDeadlines: upcomingDeadlines ?? 0,
  };
}
