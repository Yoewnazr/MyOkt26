"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  Plus,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateWorkspaceForm } from "@/components/dashboard/create-workspace-form";
import { PriorityBadge, StatusBadge } from "@/components/ui/badges";
import { cn } from "@/lib/utils";
import { formatDate, humanizeActivity } from "@/lib/task-meta";
import { formatMYR } from "@/lib/finance-meta";
import type { DashboardData, PersonalSnapshot, Workspace } from "@/lib/types";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  hint: string;
}

function StatCard({ title, value, icon: Icon, hint }: StatCardProps) {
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

interface DashboardViewProps {
  workspaces: Workspace[];
  activeWorkspaceName: string | null;
  data: DashboardData;
  hasWorkspace: boolean;
  snapshot: PersonalSnapshot;
}

export function DashboardView({
  workspaces,
  activeWorkspaceName,
  data,
  hasWorkspace,
  snapshot,
}: DashboardViewProps) {
  const [showCreate, setShowCreate] = useState(false);

  const totalTasks =
    data.tasksByStatus.todo +
    data.tasksByStatus.in_progress +
    data.tasksByStatus.review +
    data.tasksByStatus.done;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {activeWorkspaceName
              ? `${activeWorkspaceName} — overview and task summary.`
              : "Workspace overview and task summary."}
          </p>
        </div>
        {workspaces.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCreate((s) => !s)}
          >
            <Plus />
            New workspace
          </Button>
        ) : null}
      </div>

      {!hasWorkspace ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
                <Building2 className="size-4 text-muted-foreground" />
              </div>
              <div>
                <CardTitle>Set up your first workspace</CardTitle>
                <CardDescription>
                  A workspace holds your projects, tasks, and team. Create one
                  to get started.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="max-w-md">
            <CreateWorkspaceForm />
          </CardContent>
        </Card>
      ) : (
        <>
          {showCreate ? (
            <Card>
              <CardHeader>
                <CardTitle>Create a workspace</CardTitle>
                <CardDescription>
                  Start a new workspace for a different team or project.
                </CardDescription>
              </CardHeader>
              <CardContent className="max-w-md">
                <CreateWorkspaceForm onCreated={() => setShowCreate(false)} />
              </CardContent>
            </Card>
          ) : null}


          {/* Private personal snapshot */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  This month&apos;s balance
                </CardTitle>
                <Wallet className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div
                  className={cn(
                    "text-2xl font-semibold tracking-tight",
                    snapshot.monthBalance >= 0
                      ? "text-status-done"
                      : "text-destructive"
                  )}
                >
                  {formatMYR(snapshot.monthBalance)}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Private allowance tracker.{" "}
                  <Link
                    href="/finance"
                    className="text-primary hover:underline"
                  >
                    Open finance
                  </Link>
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active courses
                </CardTitle>
                <GraduationCap className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold tracking-tight">
                  {snapshot.activeCourses}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Courses in progress.{" "}
                  <Link
                    href="/academics"
                    className="text-primary hover:underline"
                  >
                    Open academics
                  </Link>
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total projects"
              value={String(data.totalProjects)}
              icon={FolderKanban}
              hint="Projects in this workspace"
            />
            <StatCard
              title="Open tasks"
              value={String(
                data.tasksByStatus.todo +
                  data.tasksByStatus.in_progress +
                  data.tasksByStatus.review
              )}
              icon={Clock}
              hint="Todo, in progress, and review"
            />
            <StatCard
              title="Completed tasks"
              value={String(data.tasksByStatus.done)}
              icon={CheckCircle2}
              hint={`of ${totalTasks} total tasks`}
            />
            <StatCard
              title="Upcoming deadlines"
              value={String(data.upcomingDeadlines)}
              icon={CalendarClock}
              hint="Due within the next 7 days"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming deadlines</CardTitle>
                <CardDescription>
                  Open tasks due within 7 days.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.upcomingTasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No upcoming deadlines. Nice and calm.
                  </p>
                ) : (
                  data.upcomingTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border p-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{task.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(task.due_at)}
                        </p>
                      </div>
                      <PriorityBadge priority={task.priority} />
                    </div>
                  ))
                )}
                {data.overdueTasks > 0 ? (
                  <p className="flex items-center gap-1.5 text-xs text-destructive">
                    <AlertCircle className="size-3.5" />
                    {data.overdueTasks} overdue task
                    {data.overdueTasks === 1 ? "" : "s"}
                  </p>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My tasks</CardTitle>
                <CardDescription>Assigned to you and still open.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.myTasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    You have no open tasks.{" "}
                    <Link href="/tasks" className="text-primary hover:underline">
                      Browse the board
                    </Link>
                    .
                  </p>
                ) : (
                  data.myTasks.slice(0, 5).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border p-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{task.title}</p>
                        {task.due_at ? (
                          <p className="text-xs text-muted-foreground">
                            {formatDate(task.due_at)}
                          </p>
                        ) : null}
                      </div>
                      <StatusBadge status={task.status} />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Latest actions in this workspace.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recentActivity.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Activity will appear here once you create projects and tasks.
                </p>
              ) : (
                data.recentActivity.map((log) => (
                  <div key={log.id} className="flex items-start gap-3">
                    <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-muted-foreground">
                      {(log.actor?.display_name ?? "?").charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 text-sm">
                      <span className="font-medium">
                        {log.actor?.display_name ?? "Someone"}
                      </span>{" "}
                      <span className={cn("text-muted-foreground")}>
                        {humanizeActivity(log.action)}
                      </span>
                      <p className="text-xs text-muted-foreground/70">
                        {formatDate(log.created_at)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
