"use client";

import { useState, useTransition } from "react";

import { updateTaskStatus } from "@/lib/actions";
import { TaskCard } from "@/components/tasks/task-card";
import { cn } from "@/lib/utils";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "@/lib/task-meta";
import type { TaskStatus, TaskWithRelations } from "@/lib/types";

interface KanbanBoardProps {
  workspaceId: string;
  tasks: TaskWithRelations[];
  canManage: boolean;
  onOpenTask: (task: TaskWithRelations) => void;
}

export function KanbanBoard({
  workspaceId,
  tasks,
  canManage,
  onOpenTask,
}: KanbanBoardProps) {
  const [, startTransition] = useTransition();
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  const columns = TASK_STATUSES.map((status) => ({
    status,
    label: TASK_STATUS_LABELS[status],
    tasks: tasks.filter((t) => t.status === status),
  }));

  function handleDrop(status: TaskStatus, taskId: string) {
    setDragOver(null);
    if (!canManage) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === status) return;
    startTransition(() => {
      void updateTaskStatus({ workspaceId, taskId, status });
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {columns.map((column) => (
        <div
          key={column.status}
          className={cn(
            "flex min-h-32 flex-col rounded-xl border border-border bg-secondary/30 p-2 transition-colors",
            dragOver === column.status && "border-ring bg-accent/40"
          )}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(column.status);
          }}
          onDragLeave={() => setDragOver((s) => (s === column.status ? null : s))}
          onDrop={(e) => {
            e.preventDefault();
            const taskId = e.dataTransfer.getData("text/plain");
            handleDrop(column.status, taskId);
          }}
        >
          <div className="mb-2 flex items-center justify-between px-1 pt-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {column.label}
            </span>
            <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-muted-foreground">
              {column.tasks.length}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-2">
            {column.tasks.length === 0 ? (
              <p className="px-1 py-4 text-center text-xs text-muted-foreground/50">
                No tasks
              </p>
            ) : (
              column.tasks.map((task) => (
                <div
                  key={task.id}
                  draggable={canManage}
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", task.id)
                  }
                >
                  <TaskCard
                    task={task}
                    workspaceId={workspaceId}
                    canManage={canManage}
                    onOpen={onOpenTask}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
