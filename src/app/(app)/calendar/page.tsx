import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import { getTasksWithRelations, resolveActiveWorkspace } from "@/lib/data";
import { CalendarView } from "@/components/calendar/calendar-view";
import { EmptyState } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Calendar" };

export const instant = false;

export default async function CalendarPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl p-6 lg:p-8">
        <EmptyState
          icon={CalendarDays}
          title="No workspace yet"
          description="Create a workspace from the dashboard to see your calendar."
        />
      </div>
    );
  }

  const tasks = await getTasksWithRelations(active.workspace.id);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Deadlines and scheduled tasks in {active.workspace.name}.
        </p>
      </div>

      <CalendarView tasks={tasks.filter((t) => Boolean(t.due_at))} />
    </div>
  );
}
