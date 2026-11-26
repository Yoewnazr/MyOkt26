"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Plus, Search, X } from "lucide-react";

import { KanbanBoard } from "@/components/tasks/kanban-board";
import { TaskList } from "@/components/tasks/task-list";
import { TaskForm } from "@/components/tasks/task-form";
import { TaskDetailDrawer } from "@/components/tasks/task-detail-drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/badges";
import { TASK_PRIORITY_LABELS } from "@/lib/task-meta";
import type {
  Project,
  TaskChecklistItem,
  TaskCommentWithAuthor,
  TaskPriority,
  TaskWithRelations,
  WorkspaceMemberWithProfile,
} from "@/lib/types";

type ViewMode = "kanban" | "list";

const FILTER_PRIORITIES: TaskPriority[] = ["urgent", "high", "medium", "low"];

interface TaskBoardProps {
  workspaceId: string;
  currentUserId?: string;
  defaultProjectId?: string;
  tasks: TaskWithRelations[];
  projects: Project[];
  members: WorkspaceMemberWithProfile[];
  canManage: boolean;
  initialComments: Record<string, TaskCommentWithAuthor[]>;
  initialChecklists: Record<string, TaskChecklistItem[]>;
}

export function TaskBoard({
  workspaceId,
  currentUserId,
  defaultProjectId,
  tasks,
  projects,
  members,
  canManage,
  initialComments,
  initialChecklists,
}: TaskBoardProps) {
  const [view, setView] = useState<ViewMode>("kanban");
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | TaskPriority>("all");

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    assigneeFilter !== "all" ||
    priorityFilter !== "all";

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc =
          task.description?.toLowerCase().includes(query) ?? false;
        if (!matchesTitle && !matchesDesc) return false;
      }

      if (assigneeFilter === "me") {
        if (!currentUserId || task.assignee_id !== currentUserId) return false;
      } else if (assigneeFilter === "unassigned") {
        if (task.assignee_id) return false;
      } else if (assigneeFilter !== "all") {
        if (task.assignee_id !== assigneeFilter) return false;
      }

      if (priorityFilter !== "all" && task.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [tasks, searchQuery, assigneeFilter, priorityFilter, currentUserId]);

  const activeTask = selectedTaskId
    ? tasks.find((t) => t.id === selectedTaskId) ?? null
    : null;

  function clearFilters() {
    setSearchQuery("");
    setAssigneeFilter("all");
    setPriorityFilter("all");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <Button
            variant={view === "kanban" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1.5"
            onClick={() => setView("kanban")}
          >
            <LayoutGrid className="size-3.5" />
            Board
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="sm"
            className="gap-1.5"
            onClick={() => setView("list")}
          >
            <List className="size-3.5" />
            List
          </Button>
        </div>

        {canManage ? (
          <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            New task
          </Button>
        ) : null}
      </div>

      {tasks.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card/50 p-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tasks by title or description…"
              aria-label="Search tasks"
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Select
              aria-label="Filter by assignee"
              className="w-full sm:w-48"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
            >
              <option value="all">All members</option>
              {currentUserId ? (
                <option value="me">Assigned to me</option>
              ) : null}
              <option value="unassigned">Unassigned</option>
              {members.map((m) => (
                <option key={m.user_id} value={m.user_id}>
                  {m.profile?.display_name ?? "Member"}
                  {m.profile?.matric_no ? ` (${m.profile.matric_no})` : ""}
                </option>
              ))}
            </Select>

            <Select
              aria-label="Filter by priority"
              className="w-full sm:w-40"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as "all" | TaskPriority)
              }
            >
              <option value="all">All priorities</option>
              {FILTER_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {TASK_PRIORITY_LABELS[p]}
                </option>
              ))}
            </Select>
          </div>

          <div className="flex items-center justify-between gap-2 sm:ml-auto">
            <span className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? `${filteredTasks.length} of ${tasks.length} matching`
                : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
            </span>
            {hasActiveFilters ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 gap-1 px-2 text-xs"
                onClick={clearFilters}
              >
                <X className="size-3.5" />
                Clear filters
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to start tracking work."
          action={
            canManage ? (
              <Button size="sm" className="gap-1.5" onClick={() => setCreateOpen(true)}>
                <Plus className="size-4" />
                New task
              </Button>
            ) : undefined
          }
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description="No tasks match your current search or filter criteria."
          action={
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : view === "kanban" ? (
        <KanbanBoard
          workspaceId={workspaceId}
          tasks={filteredTasks}
          canManage={canManage}
          onOpenTask={(t) => setSelectedTaskId(t.id)}
        />
      ) : (
        <TaskList
          workspaceId={workspaceId}
          tasks={filteredTasks}
          canManage={canManage}
          onOpenTask={(t) => setSelectedTaskId(t.id)}
        />
      )}

      {/* Create task dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create task</DialogTitle>
            <DialogDescription>
              Add a new task to your workspace.
            </DialogDescription>
          </DialogHeader>
          <TaskForm
            workspaceId={workspaceId}
            projects={projects}
            members={members}
            defaultProjectId={defaultProjectId}
            onDone={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Task detail drawer */}
      {activeTask ? (
        <TaskDetailDrawer
          key={activeTask.id}
          workspaceId={workspaceId}
          task={activeTask}
          comments={initialComments[activeTask.id] ?? []}
          checklistItems={initialChecklists[activeTask.id] ?? []}
          canManage={canManage}
          open={Boolean(activeTask)}
          onOpenChange={(open) => {
            if (!open) setSelectedTaskId(null);
          }}
          onDeleted={() => setSelectedTaskId(null)}
        />
      ) : null}
    </div>
  );
}
