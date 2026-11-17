"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, LoaderCircle, Trash2 } from "lucide-react";

import {
  createComment,
  deleteTask,
  updateTaskPriority,
  updateTaskStatus,
} from "@/lib/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { PriorityBadge } from "@/components/ui/badges";
import { cn, getInitials } from "@/lib/utils";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  formatDate,
  formatDateTime,
  isOverdue,
} from "@/lib/task-meta";
import type {
  TaskCommentWithAuthor,
  TaskPriority,
  TaskStatus,
  TaskWithRelations,
} from "@/lib/types";

interface TaskDetailDrawerProps {
  workspaceId: string;
  task: TaskWithRelations;
  comments: TaskCommentWithAuthor[];
  canManage: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function TaskDetailDrawer({
  workspaceId,
  task,
  comments,
  canManage,
  open,
  onOpenChange,
  onDeleted,
}: TaskDetailDrawerProps) {
  const router = useRouter();
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!comment.trim()) return;
    setError(null);
    setSubmitting(true);
    const result = await createComment({
      workspaceId,
      taskId: task.id,
      body: comment,
    });
    setSubmitting(false);
    if (!result.success) {
      setError(result.error ?? "Failed to post comment.");
      return;
    }
    setComment("");
    router.refresh();
  }

  async function handleDelete() {
    if (!canManage) return;
    setDeleting(true);
    const result = await deleteTask({ workspaceId, taskId: task.id });
    setDeleting(false);
    if (result.success) {
      onOpenChange(false);
      onDeleted?.();
      router.refresh();
    } else {
      setError(result.error ?? "Failed to delete task.");
    }
  }

  async function changeStatus(status: TaskStatus) {
    if (!canManage) return;
    await updateTaskStatus({ workspaceId, taskId: task.id, status });
    router.refresh();
  }

  async function changePriority(priority: TaskPriority) {
    if (!canManage) return;
    await updateTaskPriority({ workspaceId, taskId: task.id, priority });
    router.refresh();
  }

  const assignee = task.assignee;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-lg"
      >
        <SheetHeader className="border-b border-border p-6">
          <SheetTitle className="pr-8">{task.title}</SheetTitle>
          <SheetDescription>
            Created {formatDateTime(task.created_at)}
            {task.creator ? ` by ${task.creator.display_name ?? "a member"}` : ""}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Status</Label>
              {canManage ? (
                <Select
                  value={task.status}
                  onChange={(e) => void changeStatus(e.target.value as TaskStatus)}
                >
                  {TASK_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {TASK_STATUS_LABELS[s]}
                    </option>
                  ))}
                </Select>
              ) : (
                <span className="text-sm capitalize">
                  {TASK_STATUS_LABELS[task.status]}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Priority</Label>
              {canManage ? (
                <Select
                  value={task.priority}
                  onChange={(e) =>
                    void changePriority(e.target.value as TaskPriority)
                  }
                >
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {TASK_PRIORITY_LABELS[p]}
                    </option>
                  ))}
                </Select>
              ) : (
                <PriorityBadge priority={task.priority} />
              )}
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Assignee</Label>
            {assignee ? (
              <div className="flex items-center gap-2">
                <Avatar className="size-6">
                  <AvatarFallback className="text-[10px]">
                    {getInitials(assignee.display_name)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{assignee.display_name ?? "Member"}</span>
                {assignee.matric_no ? (
                  <span className="text-xs text-muted-foreground">
                    {assignee.matric_no}
                  </span>
                ) : null}
              </div>
            ) : (
              <span className="text-sm text-muted-foreground">Unassigned</span>
            )}
          </div>

          {task.due_at ? (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Due</Label>
              <div
                className={cn(
                  "flex items-center gap-1.5 text-sm",
                  isOverdue(task.due_at) && "text-destructive"
                )}
              >
                <Calendar className="size-4" />
                {formatDate(task.due_at)}
              </div>
            </div>
          ) : null}

          {task.projectName ? (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Project</Label>
              <span className="text-sm">{task.projectName}</span>
            </div>
          ) : null}

          {task.description ? (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Description</Label>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">
                {task.description}
              </p>
            </div>
          ) : null}

          {canManage ? (
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              disabled={deleting}
              onClick={() => void handleDelete()}
            >
              {deleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
              Delete task
            </Button>
          ) : null}

          <Separator />

          {/* Comments */}
          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Comments ({comments.length})
            </h3>
            <div className="space-y-4">
              {comments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No comments yet. Start the discussion.
                </p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-xs">
                        {getInitials(c.author?.display_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium">
                          {c.author?.display_name ?? "Member"}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(c.created_at)}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-sm">
                        {c.body}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {canManage ? (
              <form className="mt-4 space-y-2" onSubmit={handleCommentSubmit}>
                <Input
                  placeholder="Write a comment…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                {error ? (
                  <p className="text-xs text-destructive" role="alert">
                    {error}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting || !comment.trim()}
                >
                  {submitting ? <LoaderCircle className="animate-spin" /> : null}
                  Post comment
                </Button>
              </form>
            ) : (
              <p className="mt-4 text-xs text-muted-foreground">
                Viewers cannot post comments.
              </p>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

