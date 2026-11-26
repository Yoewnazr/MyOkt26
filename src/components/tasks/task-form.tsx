"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createTask, updateTask } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  TASK_PRIORITIES,
  TASK_PRIORITY_LABELS,
  TASK_STATUSES,
  TASK_STATUS_LABELS,
  fromDateTimeLocal,
  toDateTimeLocal,
} from "@/lib/task-meta";
import type {
  Project,
  TaskPriority,
  TaskStatus,
  TaskWithRelations,
  WorkspaceMemberWithProfile,
} from "@/lib/types";

interface TaskFormProps {
  workspaceId: string;
  projects: Project[];
  members: WorkspaceMemberWithProfile[];
  /** When provided, the form edits this task instead of creating a new one. */
  task?: TaskWithRelations | null;
  defaultProjectId?: string;
  onDone?: () => void;
}

export function TaskForm({
  workspaceId,
  projects,
  members,
  task,
  defaultProjectId,
  onDone,
}: TaskFormProps) {
  const router = useRouter();
  const isEdit = Boolean(task);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [projectId, setProjectId] = useState(
    task?.project_id ?? defaultProjectId ?? ""
  );
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");
  const [priority, setPriority] = useState<TaskPriority>(
    task?.priority ?? "medium"
  );
  const [assigneeId, setAssigneeId] = useState(task?.assignee_id ?? "");
  const [dueAt, setDueAt] = useState(toDateTimeLocal(task?.due_at ?? null));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const result = isEdit
      ? await updateTask({
          workspaceId,
          taskId: task!.id,
          title,
          description: description || null,
          projectId: projectId || null,
          status,
          priority,
          assigneeId: assigneeId || null,
          dueAt: fromDateTimeLocal(dueAt),
        })
      : await createTask({
          workspaceId,
          title,
          description: description || null,
          projectId: projectId || null,
          status,
          priority,
          assigneeId: assigneeId || null,
          dueAt: fromDateTimeLocal(dueAt),
        });

    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Something went wrong.");
      return;
    }

    onDone?.();
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="task-title">Title</Label>
        <Input
          id="task-title"
          placeholder="e.g. Draft the GCSP 2033 report"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-description">Description</Label>
        <Textarea
          id="task-description"
          placeholder="Optional details…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="task-project">Project</Label>
          <Select
            id="task-project"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">No project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-assignee">Assignee</Label>
          <Select
            id="task-assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.user_id}>
                {m.profile?.display_name ?? "Member"}
                {m.profile?.matric_no ? ` (${m.profile.matric_no})` : ""}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="task-status">Status</Label>
          <Select
            id="task-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="task-priority">Priority</Label>
          <Select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {TASK_PRIORITY_LABELS[p]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="task-due">Due date &amp; time</Label>
        <Input
          id="task-due"
          type="datetime-local"
          value={dueAt}
          onChange={(e) => setDueAt(e.target.value)}
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" disabled={loading || !title.trim()} className="w-full">
        {loading ? <LoaderCircle className="animate-spin" /> : null}
        {isEdit ? "Save changes" : "Create task"}
      </Button>
    </form>
  );
}

