"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { ACTIVE_WORKSPACE_COOKIE } from "@/lib/data";
import type { ProjectStatus, TaskPriority, TaskStatus } from "@/lib/types";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const MANAGE_ROLES = new Set(["owner", "admin", "member"]);

/**
 * Resolve the user's role in a workspace by querying workspace_members.
 * Returns null when not a member (and therefore not authorized).
 */
async function getRoleInWorkspace(
  workspaceId: string
): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id)
    .maybeSingle();

  return (data?.role as string) ?? null;
}

/** Verify the current user can create/edit/delete in the workspace. */
async function assertCanManage(
  workspaceId: string
): Promise<ActionResult | null> {
  const role = await getRoleInWorkspace(workspaceId);
  if (!role) {
    return { success: false, error: "You are not a member of this workspace." };
  }
  if (!MANAGE_ROLES.has(role)) {
    return {
      success: false,
      error: "You do not have permission to make changes.",
    };
  }
  return null;
}

async function logActivity(
  workspaceId: string,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata?: Record<string, unknown>
) {
  const supabase = await createClient();
  await supabase.from("activity_logs").insert({
    workspace_id: workspaceId,
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata: metadata ?? {},
  });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function createProject(input: {
  workspaceId: string;
  name: string;
  description: string | null;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const name = input.name.trim();
  if (!name) return { success: false, error: "Project name is required." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .insert({
      workspace_id: input.workspaceId,
      name,
      description: input.description?.trim() || null,
      status: "active",
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  await logActivity(input.workspaceId, user.id, "project.created", "project", data.id, {
    name,
  });
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateProjectStatus(input: {
  workspaceId: string;
  projectId: string;
  status: ProjectStatus;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("projects")
    .update({ status: input.status })
    .eq("id", input.projectId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "project.status_changed",
    "project",
    input.projectId,
    { status: input.status }
  );
  revalidatePath("/projects");
  revalidatePath(`/projects/${input.projectId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function createTask(input: {
  workspaceId: string;
  title: string;
  description: string | null;
  projectId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueAt: string | null;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const title = input.title.trim();
  if (!title) return { success: false, error: "Task title is required." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      workspace_id: input.workspaceId,
      project_id: input.projectId || null,
      title,
      description: input.description?.trim() || null,
      status: input.status,
      priority: input.priority,
      assignee_id: input.assigneeId || null,
      due_at: input.dueAt || null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  await logActivity(input.workspaceId, user.id, "task.created", "task", data.id, {
    title,
  });
  revalidatePath("/tasks");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  if (input.projectId) revalidatePath(`/projects/${input.projectId}`);
  return { success: true };
}

export async function updateTask(input: {
  workspaceId: string;
  taskId: string;
  title: string;
  description: string | null;
  projectId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string | null;
  dueAt: string | null;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const title = input.title.trim();
  if (!title) return { success: false, error: "Task title is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      project_id: input.projectId || null,
      title,
      description: input.description?.trim() || null,
      status: input.status,
      priority: input.priority,
      assignee_id: input.assigneeId || null,
      due_at: input.dueAt || null,
    })
    .eq("id", input.taskId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(input.workspaceId, user.id, "task.updated", "task", input.taskId, {
    title,
  });
  revalidatePath("/tasks");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  if (input.projectId) revalidatePath(`/projects/${input.projectId}`);
  return { success: true };
}

/** Lightweight status transition (drag/drop or quick arrow buttons). */
export async function updateTaskStatus(input: {
  workspaceId: string;
  taskId: string;
  status: TaskStatus;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ status: input.status })
    .eq("id", input.taskId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "task.status_changed",
    "task",
    input.taskId,
    { status: input.status }
  );
  revalidatePath("/tasks");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  return { success: true };
}

export async function deleteTask(input: {
  workspaceId: string;
  taskId: string;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", input.taskId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(input.workspaceId, user.id, "task.deleted", "task", input.taskId);
  revalidatePath("/tasks");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  revalidatePath("/calendar");
  return { success: true };
}

/** Lightweight priority change from the task detail drawer. */
export async function updateTaskPriority(input: {
  workspaceId: string;
  taskId: string;
  priority: TaskPriority;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ priority: input.priority })
    .eq("id", input.taskId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "task.updated",
    "task",
    input.taskId,
    { priority: input.priority }
  );
  revalidatePath("/tasks");
  revalidatePath("/projects");
  revalidatePath("/dashboard");
  return { success: true };
}


// ---------------------------------------------------------------------------
// Comments
// ---------------------------------------------------------------------------

export async function createComment(input: {
  workspaceId: string;
  taskId: string;
  body: string;
}): Promise<ActionResult> {
  const denied = await assertCanManage(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const body = input.body.trim();
  if (!body) return { success: false, error: "Comment cannot be empty." };

  const supabase = await createClient();
  const { error } = await supabase.from("task_comments").insert({
    task_id: input.taskId,
    author_id: user.id,
    body,
  });

  if (error) return { success: false, error: error.message };

  await logActivity(input.workspaceId, user.id, "comment.created", "task", input.taskId);
  revalidatePath("/tasks");
  revalidatePath("/projects");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Workspace selection (cookie)
// ---------------------------------------------------------------------------

export async function setActiveWorkspace(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  const workspaceId = (formData.get("workspaceId") as string) ?? "";

  if (user && workspaceId) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("workspace_members")
      .select("workspace_id")
      .eq("workspace_id", workspaceId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      const cookieStore = await cookies();
      cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspaceId, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

