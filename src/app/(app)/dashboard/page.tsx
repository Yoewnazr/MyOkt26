import type { Metadata } from "next";
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  CalendarClock,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Dashboard",
};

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

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Workspace overview and personal task summary.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total projects"
          value="—"
          icon={FolderKanban}
          hint="Projects across your workspace"
        />
        <StatCard
          title="Pending tasks"
          value="—"
          icon={Clock}
          hint="Assigned to you or unassigned"
        />
        <StatCard
          title="Completed tasks"
          value="—"
          icon={CheckCircle2}
          hint="Finished in the last 30 days"
        />
        <StatCard
          title="Upcoming deadlines"
          value="—"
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
    </div>
  );
}
