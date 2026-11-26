"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Copy } from "lucide-react";

import { duplicateTask, updateTaskStatus } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { formatDate, TASK_STATUSES } from "@/lib/task-meta";
import type { TaskStatus, TaskWithRelations } from "@/lib/types";

interface TaskListProps {
  workspaceId: string;
  tasks: TaskWithRelations[];
  canManage: boolean;
  onOpenTask: (task: TaskWithRelations) => void;
}

export function TaskList({
  workspaceId,
  tasks,
  canManage,
  onOpenTask,
}: TaskListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function move(task: TaskWithRelations, direction: -1 | 1) {
    if (!canManage) return;
    const idx = TASK_STATUSES.indexOf(task.status);
    const next = TASK_STATUSES[idx + direction];
    if (!next) return;
    startTransition(() => {
      void updateTaskStatus({
        workspaceId,
        taskId: task.id,
        status: next as TaskStatus,
      });
    });
  }

  function handleDuplicate(taskId: string) {
    if (!canManage) return;
    startTransition(async () => {
      await duplicateTask({ workspaceId, taskId });
      router.refresh();
    });
  }

  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      {tasks.map((task) => {
        const idx = TASK_STATUSES.indexOf(task.status);
        return (
          <div
            key={task.id}
            className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
            onClick={() => onOpenTask(task)}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{task.title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <StatusBadge status={task.status} />
                <PriorityBadge priority={task.priority} />
                {task.due_at ? (
                  <span className="text-xs text-muted-foreground">
                    {formatDate(task.due_at)}
                  </span>
                ) : null}
              </div>
            </div>

            {canManage ? (
              <div
                className="flex shrink-0 items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                {idx > 0 ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label="Move back"
                    onClick={() => move(task, -1)}
                  >
                    <ArrowLeft className="size-3.5" />
                  </Button>
                ) : null}
                {idx < TASK_STATUSES.length - 1 ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={pending}
                    aria-label="Move forward"
                    onClick={() => move(task, 1)}
                  >
                    <ArrowRight className="size-3.5" />
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={pending}
                  aria-label="Duplicate task"
                  title="Duplicate task"
                  onClick={() => handleDuplicate(task.id)}
                >
                  <Copy className="size-3.5" />
                </Button>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
