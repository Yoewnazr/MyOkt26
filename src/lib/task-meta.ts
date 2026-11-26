import type { ProjectStatus, TaskPriority, TaskStatus } from "@/lib/types";

export const TASK_STATUSES: TaskStatus[] = [
  "todo",
  "in_progress",
  "review",
  "done",
];

export const TASK_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "active",
  "archived",
  "completed",
];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  review: "Review",
  done: "Done",
};

export const TASK_PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  active: "Active",
  archived: "Archived",
  completed: "Completed",
};

/** Human-friendly date, e.g. "17 Nov 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Compact date + time, e.g. "17 Nov, 10:30". */
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Returns true when the timestamp is in the past. */
export function isOverdue(dueAt: string | null): boolean {
  if (!dueAt) return false;
  return new Date(dueAt).getTime() < Date.now();
}

/** Convert an ISO timestamp to a `datetime-local` input value (local time). */
export function toDateTimeLocal(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

/** Normalize a `datetime-local` string into an ISO timestamp (or null). */
export function fromDateTimeLocal(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

/** Simple humanized label for activity_logs.action (e.g. "task.created"). */
export function humanizeActivity(action: string): string {
  const labels: Record<string, string> = {
    "project.created": "created a project",
    "project.duplicated": "duplicated a project",
    "project.status_changed": "updated a project status",
    "task.created": "created a task",
    "task.duplicated": "duplicated a task",
    "task.updated": "updated a task",
    "task.status_changed": "moved a task",
    "task.deleted": "deleted a task",
    "comment.created": "commented on a task",
  };
  return labels[action] ?? action.replaceAll(".", " ").replaceAll("_", " ");
}
