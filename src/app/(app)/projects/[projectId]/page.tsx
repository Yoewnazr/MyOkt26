import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FolderKanban } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  canManageRole,
  getAllTaskChecklists,
  getAllTaskComments,
  getProjectById,
  getProjectsWithProgress,
  getTasksWithRelations,
  resolveActiveWorkspace,
} from "@/lib/data";
import { ProjectDetailView } from "@/components/projects/project-detail-view";
import { EmptyState } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Project" };

export const instant = false;

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6 lg:p-8">
        <EmptyState
          icon={FolderKanban}
          title="No workspace yet"
          description="Create a workspace from the dashboard to start a project."
        />
      </div>
    );
  }

  const [project, tasks, projects] = await Promise.all([
    getProjectById(projectId),
    getTasksWithRelations(active.workspace.id, projectId),
    getProjectsWithProgress(active.workspace.id),
  ]);

  const [comments, checklists] = await Promise.all([
    getAllTaskComments(tasks.map((t) => t.id)),
    getAllTaskChecklists(tasks.map((t) => t.id)),
  ]);

  // Only show projects from the active workspace.
  if (!project || project.workspace_id !== active.workspace.id) {
    notFound();
  }

  return (
    <ProjectDetailView
      workspaceId={active.workspace.id}
      currentUserId={user.id}
      project={project}
      tasks={tasks}
      projects={projects}
      members={active.members}
      canManage={canManageRole(active.role)}
      initialComments={comments}
      initialChecklists={checklists}
    />
  );
}
