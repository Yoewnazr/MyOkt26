"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckSquare,
  Copy,
  Eye,
  GripVertical,
  MessageSquare,
  MoreHorizontal,
  Trash2,
} from "lucide-react";

import { deleteTask, duplicateTask, updateTaskStatus } from "@/lib/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge } from "@/components/ui/badges";
import { cn, getInitials } from "@/lib/utils";
import { formatDate, isOverdue, TASK_STATUSES } from "@/lib/task-meta";
import type { TaskStatus, TaskWithRelations } from "@/lib/types";

interface TaskCardProps {
  task: TaskWithRelations;
  workspaceId: string;
  canManage: boolean;
  commentCount?: number;
  onOpen: (task: TaskWithRelations) => void;
}

export function TaskCard({
  task,
  workspaceId,
  canManage,
  commentCount = 0,
  onOpen,
}: TaskCardProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const statusIndex = TASK_STATUSES.indexOf(task.status);
  const overdue = isOverdue(task.due_at);
  const checklist = task.checklist;
  const checklistTotal = checklist?.total ?? 0;
  const checklistDone = checklist?.completed ?? 0;
  const checklistPercent =
    checklistTotal > 0 ? Math.round((checklistDone / checklistTotal) * 100) : 0;

  function move(direction: -1 | 1) {
    if (!canManage) return;
    const next = TASK_STATUSES[statusIndex + direction];
    if (!next) return;
    startTransition(() => {
      void updateTaskStatus({ workspaceId, taskId: task.id, status: next as TaskStatus });
    });
  }

  function handleDuplicate() {
    if (!canManage) return;
    startTransition(async () => {
      await duplicateTask({ workspaceId, taskId: task.id });
      router.refresh();
    });
  }

  function handleDelete() {
    if (!canManage) return;
    startTransition(async () => {
      await deleteTask({ workspaceId, taskId: task.id });
      router.refresh();
    });
  }

  return (
    <div
      className="group cursor-pointer rounded-lg border border-border bg-card p-3 shadow-sm transition-colors hover:border-ring/50"
      onClick={() => onOpen(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(task);
        }
      }}
    >
      <div className="flex items-start gap-2">
        {canManage ? (
          <GripVertical className="mt-0.5 size-4 shrink-0 text-muted-foreground/40" />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium leading-snug">{task.title}</p>
          {task.projectName ? (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {task.projectName}
            </p>
          ) : null}
        </div>
        {canManage ? (
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6 shrink-0 text-muted-foreground opacity-70 transition-opacity hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100 data-[state=open]:opacity-100"
                  aria-label="Task actions"
                  disabled={pending}
                >
                  <MoreHorizontal className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onSelect={() => onOpen(task)}>
                  <Eye />
                  Open details
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={handleDuplicate} disabled={pending}>
                  <Copy />
                  Duplicate task
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={handleDelete}
                  disabled={pending}
                >
                  <Trash2 />
                  Delete task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        {task.due_at ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs",
              overdue
                ? "border-transparent bg-destructive/15 text-destructive"
                : "border-border text-muted-foreground"
            )}
          >
            <Calendar className="size-3" />
            {formatDate(task.due_at)}
          </span>
        ) : null}
        {commentCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MessageSquare className="size-3" />
            {commentCount}
          </span>
        ) : null}
      </div>

      {checklistTotal > 0 ? (
        <div className="mt-2 flex items-center gap-1.5">
          <CheckSquare className="size-3 text-muted-foreground" />
          <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-status-done transition-all"
              style={{ width: `${checklistPercent}%` }}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {checklistDone}/{checklistTotal}
          </span>
        </div>
      ) : null}

      <div className="mt-2.5 flex items-center justify-between">
        {task.assignee ? (
          <div className="flex items-center gap-1.5">
            <Avatar className="size-5">
              <AvatarFallback className="text-[10px]">
                {getInitials(task.assignee.display_name)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-xs text-muted-foreground">
              {task.assignee.display_name ?? "Assignee"}
            </span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground/50">Unassigned</span>
        )}

        {canManage ? (
          <div
            className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            {statusIndex > 0 ? (
              <Button
                variant="ghost"
                size="icon"
                className="size-6"
                disabled={pending}
                aria-label="Move back"
                onClick={() => move(-1)}
              >
                <ArrowLeft className="size-3.5" />
              </Button>
            ) : null}
            {statusIndex < TASK_STATUSES.length - 1 ? (
              <Button
                variant="ghost"
                size="icon"
                className="size-6"
                disabled={pending}
                aria-label="Move forward"
                onClick={() => move(1)}
              >
                <ArrowRight className="size-3.5" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
