import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  canManageRole,
  getProjectsWithProgress,
  resolveActiveWorkspace,
} from "@/lib/data";
import { ProjectsView } from "@/components/projects/projects-view";
import { EmptyState } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Projects" };

export const instant = false;

export default async function ProjectsPage() {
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

  const projects = await getProjectsWithProgress(active.workspace.id);

  return (
    <ProjectsView
      workspaceId={active.workspace.id}
      workspaceName={active.workspace.name}
      projects={projects}
      canManage={canManageRole(active.role)}
    />
  );
}
