"use client";

import { useState } from "react";
import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";

import { CreateProjectForm } from "@/components/projects/create-project-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/badges";
import { cn } from "@/lib/utils";
import { PROJECT_STATUS_LABELS } from "@/lib/task-meta";
import type { ProjectWithProgress } from "@/lib/types";

const STATUS_BADGE_CLASSES: Record<string, string> = {
  active: "border-transparent bg-status-done/15 text-status-done",
  completed: "border-transparent bg-secondary text-secondary-foreground",
  archived: "border-transparent bg-muted text-muted-foreground",
};

interface ProjectsViewProps {
  workspaceId: string;
  workspaceName: string;
  projects: ProjectWithProgress[];
  canManage: boolean;
}

export function ProjectsView({
  workspaceId,
  workspaceName,
  projects,
  canManage,
}: ProjectsViewProps) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Subjects, biros, and group assignments in {workspaceName}.
          </p>
        </div>
        {canManage ? (
          <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New project
          </Button>
        ) : null}
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create a project for a subject, committee, or group assignment."
          action={
            canManage ? (
              <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" />
                New project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group flex flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-ring/50"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
                  <FolderKanban className="size-4 text-muted-foreground" />
                </div>
                <Badge
                  className={cn(
                    "capitalize",
                    STATUS_BADGE_CLASSES[project.status]
                  )}
                >
                  {PROJECT_STATUS_LABELS[project.status]}
                </Badge>
              </div>

              <h2 className="mt-3 truncate text-sm font-semibold tracking-tight">
                {project.name}
              </h2>
              {project.description ? (
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {project.description}
                </p>
              ) : null}

              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {project.completedTasks}/{project.totalTasks} tasks
                </span>
                <span>{project.progress}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>
              Projects can be subjects, biros, committees, or group assignments.
            </DialogDescription>
          </DialogHeader>
          <CreateProjectForm
            workspaceId={workspaceId}
            onDone={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
