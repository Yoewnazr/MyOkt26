"use client";

import { useState } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  Plus,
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
import type { DashboardStats, Workspace } from "@/lib/types";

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
  stats: DashboardStats;
}

export function DashboardView({ workspaces, stats }: DashboardViewProps) {
  const [showCreate, setShowCreate] = useState(false);
  const workspaceName = workspaces[0]?.name ?? null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {workspaceName
              ? `${workspaceName} — overview and personal task summary.`
              : "Workspace overview and personal task summary."}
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

      {workspaces.length === 0 ? (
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total projects"
              value={String(stats.totalProjects)}
              icon={FolderKanban}
              hint="Projects across your workspace"
            />
            <StatCard
              title="Pending tasks"
              value={String(stats.pendingTasks)}
              icon={Clock}
              hint="Assigned to you or unassigned"
            />
            <StatCard
              title="Completed tasks"
              value={String(stats.completedTasks)}
              icon={CheckCircle2}
              hint="Finished in the last 30 days"
            />
            <StatCard
              title="Upcoming deadlines"
              value={String(stats.upcomingDeadlines)}
              icon={CalendarClock}
              hint="Due within the next 7 days"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>
                  Latest actions across your workspace.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Activity will appear here once your workspace is connected.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>My tasks</CardTitle>
                <CardDescription>Your personal task summary.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  No tasks yet. Tasks will be synced from your workspace.
                </p>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
