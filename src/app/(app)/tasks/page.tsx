import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  canManageRole,
  getAllTaskChecklists,
  getAllTaskComments,
  getProjectsWithProgress,
  getTasksWithRelations,
  resolveActiveWorkspace,
} from "@/lib/data";
import { TaskBoard } from "@/components/tasks/task-board";
import { RealtimeLiveBadge } from "@/components/app-shell/realtime-status";
import { EmptyState } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Tasks" };

export const instant = false;

export default async function TasksPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6 lg:p-8">
        <EmptyState
          title="No workspace yet"
          description="Create a workspace from the dashboard to start tracking tasks."
        />
      </div>
    );
  }

  const [tasks, projects] = await Promise.all([
    getTasksWithRelations(active.workspace.id),
    getProjectsWithProgress(active.workspace.id),
  ]);

  const [comments, checklists] = await Promise.all([
    getAllTaskComments(tasks.map((t) => t.id)),
    getAllTaskChecklists(tasks.map((t) => t.id)),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <RealtimeLiveBadge />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          Track and organise work in {active.workspace.name}.
        </p>
      </div>

      <TaskBoard
        workspaceId={active.workspace.id}
        currentUserId={user.id}
        tasks={tasks}
        projects={projects}
        members={active.members}
        canManage={canManageRole(active.role)}
        initialComments={comments}
        initialChecklists={checklists}
      />
    </div>
  );
}
