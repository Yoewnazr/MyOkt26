import type { ReactNode } from "react";
import { Flag, Inbox, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  TASK_PRIORITY_LABELS,
  TASK_STATUS_LABELS,
} from "@/lib/task-meta";
import type { TaskPriority, TaskStatus } from "@/lib/types";

const STATUS_BADGE_CLASSES: Record<TaskStatus, string> = {
  todo: "border-transparent bg-secondary text-secondary-foreground",
  in_progress: "border-transparent bg-status-progress/15 text-status-progress",
  review: "border-transparent bg-status-review/15 text-status-review",
  done: "border-transparent bg-status-done/15 text-status-done",
};

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: "text-priority-low",
  medium: "text-priority-medium",
  high: "text-priority-high",
  urgent: "text-priority-urgent",
};

const PRIORITY_BADGE_CLASSES: Record<TaskPriority, string> = {
  low: "border-transparent bg-secondary text-secondary-foreground",
  medium: "border-transparent bg-priority-medium/15 text-priority-medium",
  high: "border-transparent bg-priority-high/15 text-priority-high",
  urgent: "border-transparent bg-priority-urgent/15 text-priority-urgent",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge className={cn("capitalize", STATUS_BADGE_CLASSES[status])}>
      {TASK_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge className={cn("capitalize", PRIORITY_BADGE_CLASSES[priority])}>
      <Flag className="size-3" />
      {TASK_PRIORITY_LABELS[priority]}
    </Badge>
  );
}

export function PriorityDot({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn("size-2 shrink-0 rounded-full", PRIORITY_COLOR[priority])}
      style={{ backgroundColor: "currentColor" }}
      aria-hidden
    />
  );
}

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <div className="flex size-10 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-5 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-medium">{title}</p>
        {description ? (
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
