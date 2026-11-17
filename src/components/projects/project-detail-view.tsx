"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FolderKanban } from "lucide-react";

import { updateProjectStatus } from "@/lib/actions";
import { TaskBoard } from "@/components/tasks/task-board";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  PROJECT_STATUSES,
  PROJECT_STATUS_LABELS,
} from "@/lib/task-meta";
import type {
  Project,
  ProjectStatus,
  ProjectWithProgress,
  TaskChecklistItem,
  TaskCommentWithAuthor,
  TaskWithRelations,
  WorkspaceMemberWithProfile,
} from "@/lib/types";

const STATUS_BADGE_CLASSES: Record<string, string> = {
  active: "border-transparent bg-status-done/15 text-status-done",
  completed: "border-transparent bg-secondary text-secondary-foreground",
  archived: "border-transparent bg-muted text-muted-foreground",
};

interface ProjectDetailViewProps {
  workspaceId: string;
  project: ProjectWithProgress;
  tasks: TaskWithRelations[];
  projects: Project[];
  members: WorkspaceMemberWithProfile[];
  canManage: boolean;
  initialComments: Record<string, TaskCommentWithAuthor[]>;
  initialChecklists: Record<string, TaskChecklistItem[]>;
}

export function ProjectDetailView({
  workspaceId,
  project,
  tasks,
  projects,
  members,
  canManage,
  initialComments,
  initialChecklists,
}: ProjectDetailViewProps) {
  const router = useRouter();

  async function changeStatus(status: ProjectStatus) {
    await updateProjectStatus({
      workspaceId,
      projectId: project.id,
      status,
    });
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <Button variant="ghost" size="sm" className="gap-1.5" asChild>
        <Link href="/projects">
          <ArrowLeft className="size-4" />
          All projects
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-md border border-border bg-secondary">
            <FolderKanban className="size-5 text-muted-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                {project.name}
              </h1>
              <Badge className={cn("capitalize", STATUS_BADGE_CLASSES[project.status])}>
                {PROJECT_STATUS_LABELS[project.status]}
              </Badge>
            </div>
            {project.description ? (
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                {project.description}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-muted-foreground">
              {project.completedTasks}/{project.totalTasks} tasks done ·{" "}
              {project.progress}%
            </p>
          </div>
        </div>

        {canManage ? (
          <Select
            className="w-40"
            value={project.status}
            onChange={(e) => void changeStatus(e.target.value as ProjectStatus)}
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {PROJECT_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        ) : null}
      </div>

      <TaskBoard
        workspaceId={workspaceId}
        tasks={tasks}
        projects={projects}
        members={members}
        canManage={canManage}
        initialComments={initialComments}
        initialChecklists={initialChecklists}
      />
    </div>
  );
}
