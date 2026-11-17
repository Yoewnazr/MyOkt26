"use client";

import { useState } from "react";
import { LayoutGrid, List, Plus } from "lucide-react";

import { KanbanBoard } from "@/components/tasks/kanban-board";
import { TaskList } from "@/components/tasks/task-list";
import { TaskForm } from "@/components/tasks/task-form";
import { TaskDetailDrawer } from "@/components/tasks/task-detail-drawer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/badges";
import type {
  Project,
  TaskChecklistItem,
  TaskCommentWithAuthor,
  TaskWithRelations,
  WorkspaceMemberWithProfile,
} from "@/lib/types";

type ViewMode = "kanban" | "list";

interface TaskBoardProps {
  workspaceId: string;
  tasks: TaskWithRelations[];
  projects: Project[];
  members: WorkspaceMemberWithProfile[];
  canManage: boolean;
  initialComments: Record<string, TaskCommentWithAuthor[]>;
  initialChecklists: Record<string, TaskChecklistItem[]>;
}

export function TaskBoard({
  workspaceId,
  tasks,
  projects,
  members,
  canManage,
  initialComments,
  initialChecklists,
}: TaskBoardProps) {
  const [view, setView] = useState<ViewMode>("kanban");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <Button
            variant={view === "kanban" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1.5"
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="size-3.5" />
            Board
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1.5"
            onClick={() => setView("list")}
          >
            <List className="size-3.5" />
            List
          </Button>
        </div>

        {canManage ? (
          <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New task
          </Button>
        ) : null}
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to start tracking work."
          action={
            canManage ? (
              <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" />
                New task
              </Button>
            ) : undefined
          }
        />
      ) : view === "kanban" ? (
        <KanbanBoard
          workspaceId={workspaceId}
          tasks={tasks}
          canManage={canManage}
          onOpenTask={setSelectedTask}
        />
      ) : (
        <TaskList
          workspaceId={workspaceId}
          tasks={tasks}
          canManage={canManage}
          onOpenTask={setSelectedTask}
        />
      )}

      {/* Create task dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>
              Add a new task to your workspace.
            </DialogDescription>
          </DialogHeader>
          <TaskForm
            workspaceId={workspaceId}
            projects={projects}
            members={members}
            onDone={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Task detail drawer */}
      {selectedTask ? (
        <TaskDetailDrawer
          key={selectedTask.id}
          workspaceId={workspaceId}
          task={selectedTask}
          comments={initialComments[selectedTask.id] ?? []}
          checklistItems={initialChecklists[selectedTask.id] ?? []}
          canManage={canManage}
          open={Boolean(selectedTask)}
          onOpenChange={(open) => {
            if (!open) setSelectedTask(null);
          }}
          onDeleted={() => setSelectedTask(null)}
        />
      ) : null}
    </div>
  );
}
