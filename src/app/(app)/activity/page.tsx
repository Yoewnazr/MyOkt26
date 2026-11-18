import type { Metadata } from "next";
import { History } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import { getRecentActivity, resolveActiveWorkspace } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime, humanizeActivity } from "@/lib/task-meta";

export const metadata: Metadata = { title: "Activity" };

// Reads the session cookie; must render dynamically.
export const instant = false;

export default async function ActivityPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  const workspaceName = active?.workspace.name ?? null;

  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a workspace to see the audit trail.
          </p>
        </div>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No workspace yet — activity will appear once you create one.
          </CardContent>
        </Card>
      </div>
    );
  }

  const activity = await getRecentActivity(active.workspace.id, 100);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Activity</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {workspaceName
            ? `${workspaceName} — chronological audit trail.`
            : "Chronological audit trail of workspace actions."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="size-4 text-muted-foreground" />
            Recent activity
          </CardTitle>
          <CardDescription>
            Latest actions across projects and tasks, newest first.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No activity recorded yet. Actions like creating a project, moving
              a task, or adding a comment will show up here.
            </p>
          ) : (
            <ol className="relative space-y-5 border-l border-border pl-6">
              {activity.map((log) => {
                const name = log.actor?.display_name ?? "Someone";
                const initial = name.charAt(0).toUpperCase();
                return (
                  <li key={log.id} className="relative">
                    <span className="absolute -left-[31px] top-0.5 flex size-5 items-center justify-center rounded-full border border-border bg-background">
                      <span className="size-2.5 rounded-full bg-primary" />
                    </span>
                    <div className="flex items-start gap-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-muted-foreground">
                        {initial}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm">
                          <span className="font-medium">
                            {log.actor?.display_name ?? "Someone"}
                          </span>{" "}
                          <span className="text-muted-foreground">
                            {humanizeActivity(log.action)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground/70">
                          {formatDateTime(log.created_at)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

