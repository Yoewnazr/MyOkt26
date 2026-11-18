import type { Metadata } from "next";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  FolderKanban,
  ListTodo,
  TrendingUp,
} from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  getProjectsWithProgress,
  getTasksWithRelations,
  resolveActiveWorkspace,
} from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
} from "@/lib/task-meta";
import type { TaskPriority, TaskStatus, TaskWithRelations } from "@/lib/types";

export const metadata: Metadata = { title: "Analytics" };

// Reads the session cookie; must render dynamically.
export const instant = false;

const STATUS_BAR_CLASSES: Record<TaskStatus, string> = {
  todo: "bg-status-todo",
  in_progress: "bg-status-progress",
  review: "bg-status-review",
  done: "bg-status-done",
};

const PRIORITY_BAR_CLASSES: Record<TaskPriority, string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
  urgent: "bg-priority-urgent",
};

interface StatCardProps {
  title: string;
  value: string;
  hint: string;
  icon: typeof FolderKanban;
}

function StatCard({ title, value, hint, icon: Icon }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

/** Horizontal distribution bar with a percentage label. */
function DistributionBar({
  label,
  count,
  total,
  barClassName,
}: {
  label: string;
  count: number;
  total: number;
  barClassName: string;
}) {
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">
          {count}
          <span className="ml-1 text-xs text-muted-foreground">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className={cn("h-full rounded-full transition-all", barClassName)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** Count open tasks whose due date has passed (module scope avoids React purity rules). */
function countOpenOverdue(tasks: TaskWithRelations[]): number {
  const now = Date.now();
  return tasks.filter(
    (t) => t.status !== "done" && t.due_at && new Date(t.due_at).getTime() < now
  ).length;
}

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  const workspaceName = active?.workspace.name ?? null;

  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a workspace to see productivity insights.
          </p>
        </div>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No workspace yet — analytics will appear once you create one.
          </CardContent>
        </Card>
      </div>
    );
  }

  const [projects, tasks] = await Promise.all([
    getProjectsWithProgress(active.workspace.id),
    getTasksWithRelations(active.workspace.id),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const overdueTasks = countOpenOverdue(tasks);
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const statusCounts: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };
  const priorityCounts: Record<TaskPriority, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };
  for (const t of tasks) {
    statusCounts[t.status] += 1;
    priorityCounts[t.priority] += 1;
  }

  // Per-member workload: open (non-done) tasks assigned to each member.
  const workload = active.members.map((member) => {
    const assigned = tasks.filter((t) => t.assignee_id === member.user_id);
    const done = assigned.filter((t) => t.status === "done").length;
    return {
      name:
        member.profile?.display_name ??
        member.profile?.matric_no ??
        "Unknown member",
      matric: member.profile?.matric_no ?? null,
      role: member.role,
      total: assigned.length,
      done,
      open: assigned.length - done,
    };
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {workspaceName
            ? `${workspaceName} — productivity and workload insights.`
            : "Productivity and workload insights."}
        </p>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total projects"
          value={String(projects.length)}
          hint={`${projects.filter((p) => p.status === "active").length} active`}
          icon={FolderKanban}
        />
        <StatCard
          title="Total tasks"
          value={String(totalTasks)}
          hint={`${completedTasks} completed`}
          icon={ListTodo}
        />
        <StatCard
          title="Completion rate"
          value={`${completionRate}%`}
          hint="Done vs. all tasks"
          icon={TrendingUp}
        />
        <StatCard
          title="Overdue"
          value={String(overdueTasks)}
          hint="Open tasks past due"
          icon={AlertCircle}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Status breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="size-4 text-muted-foreground" />
              Status breakdown
            </CardTitle>
            <CardDescription>Distribution of tasks by status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TASK_STATUSES.map((status) => (
              <DistributionBar
                key={status}
                label={TASK_STATUS_LABELS[status]}
                count={statusCounts[status]}
                total={totalTasks}
                barClassName={STATUS_BAR_CLASSES[status]}
              />
            ))}
          </CardContent>
        </Card>

        {/* Priority distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-muted-foreground" />
              Priority distribution
            </CardTitle>
            <CardDescription>Distribution of tasks by priority.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TASK_PRIORITIES.map((priority) => (
              <DistributionBar
                key={priority}
                label={TASK_PRIORITY_LABELS[priority]}
                count={priorityCounts[priority]}
                total={totalTasks}
                barClassName={PRIORITY_BAR_CLASSES[priority]}
              />
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Member workload */}
      <Card>
        <CardHeader>
          <CardTitle>Member workload</CardTitle>
          <CardDescription>
            Assigned tasks per member, with completion progress.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {workload.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No members to show yet.
            </p>
          ) : (
            <div className="space-y-3">
              {workload.map((w) => {
                const pct =
                  w.total === 0 ? 0 : Math.round((w.done / w.total) * 100);
                return (
                  <div
                    key={w.name}
                    className="flex items-center gap-4 rounded-md border border-border p-3"
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-muted-foreground">
                      {w.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">{w.name}</p>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {w.open} open / {w.total} total
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

