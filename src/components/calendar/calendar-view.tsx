"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PriorityDot } from "@/components/ui/badges";
import { EmptyState } from "@/components/ui/badges";
import { cn } from "@/lib/utils";
import { TASK_STATUS_LABELS } from "@/lib/task-meta";
import type { TaskWithRelations } from "@/lib/types";

interface CalendarViewProps {
  tasks: TaskWithRelations[];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function CalendarView({ tasks }: CalendarViewProps) {
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const tasksByDay = useMemo(() => {
    const map = new Map<string, TaskWithRelations[]>();
    for (const task of tasks) {
      if (!task.due_at) continue;
      const d = new Date(task.due_at);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const list = map.get(key) ?? [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [tasks]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  function shift(delta: number) {
    setCursor(new Date(year, month + delta, 1));
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight">
          {cursor.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" onClick={() => shift(-1)}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
          >
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={() => shift(1)}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-border bg-border">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="bg-card px-2 py-2 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground"
          >
            {day}
          </div>
        ))}

        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} className="min-h-24 bg-card" />;
          }
          const key = `${year}-${month}-${day}`;
          const dayTasks = tasksByDay.get(key) ?? [];
          const isToday =
            today.getFullYear() === year &&
            today.getMonth() === month &&
            today.getDate() === day;

          return (
            <div
              key={key}
              className={cn(
                "min-h-24 bg-card p-1.5",
                isToday && "bg-accent/30"
              )}
            >
              <span
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full text-xs",
                  isToday
                    ? "bg-primary font-semibold text-primary-foreground"
                    : "text-muted-foreground"
                )}
              >
                {day}
              </span>
              <div className="mt-1 space-y-1">
                {dayTasks.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-1 truncate rounded border border-border bg-secondary/50 px-1.5 py-0.5 text-[11px] leading-tight"
                    title={`${task.title} — ${TASK_STATUS_LABELS[task.status]}`}
                  >
                    <PriorityDot priority={task.priority} />
                    <span className="truncate">{task.title}</span>
                  </div>
                ))}
                {dayTasks.length > 3 ? (
                  <p className="px-1 text-[10px] text-muted-foreground">
                    +{dayTasks.length - 3} more
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No scheduled tasks"
          description="Tasks with a due date will appear here."
        />
      ) : null}
    </div>
  );
}
