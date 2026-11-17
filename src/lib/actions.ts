"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";

import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { ACTIVE_WORKSPACE_COOKIE } from "@/lib/data";
import type {
  AssessmentCategory,
  CourseStatus,
  FinanceType,
  MemberRole,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from "@/lib/types";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export interface InviteActionResult extends ActionResult {
  token?: string;
}

const MANAGE_ROLES = new Set(["owner", "admin", "member"]);
const ADMIN_ROLES = new Set(["owner", "admin"]);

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

/** Verify the current user can manage members/invites (owner or admin only). */
async function assertCanAdmin(
  workspaceId: string
): Promise<ActionResult | null> {
  const role = await getRoleInWorkspace(workspaceId);
  if (!role) {
    return { success: false, error: "You are not a member of this workspace." };
  }
  if (!ADMIN_ROLES.has(role)) {
    return {
      success: false,
      error: "Only owners and admins can manage members.",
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
// Team management (members + invites)
// ---------------------------------------------------------------------------

const ASSIGNABLE_ROLES = new Set(["admin", "member", "viewer"]);

export async function updateMemberRole(input: {
  workspaceId: string;
  memberId: string;
  role: MemberRole;
}): Promise<ActionResult> {
  const denied = await assertCanAdmin(input.workspaceId);
  if (denied) return denied;

  if (!ASSIGNABLE_ROLES.has(input.role)) {
    return {
      success: false,
      error: "The owner role cannot be assigned here.",
    };
  }

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();

  // Never allow demoting or changing the workspace owner.
  const { data: target } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("id", input.memberId)
    .eq("workspace_id", input.workspaceId)
    .maybeSingle();

  if (!target) return { success: false, error: "Member not found." };
  if (target.role === "owner") {
    return { success: false, error: "The workspace owner cannot be changed." };
  }

  const { error } = await supabase
    .from("workspace_members")
    .update({ role: input.role })
    .eq("id", input.memberId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "member.role_changed",
    "member",
    input.memberId,
    { role: input.role }
  );
  revalidatePath("/team");
  return { success: true };
}

export async function removeMember(input: {
  workspaceId: string;
  memberId: string;
}): Promise<ActionResult> {
  const denied = await assertCanAdmin(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();

  const { data: target } = await supabase
    .from("workspace_members")
    .select("role, user_id")
    .eq("id", input.memberId)
    .eq("workspace_id", input.workspaceId)
    .maybeSingle();

  if (!target) return { success: false, error: "Member not found." };
  if (target.role === "owner") {
    return { success: false, error: "The workspace owner cannot be removed." };
  }

  const { error } = await supabase
    .from("workspace_members")
    .delete()
    .eq("id", input.memberId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "member.removed",
    "member",
    input.memberId,
    { userId: target.user_id }
  );
  revalidatePath("/team");
  return { success: true };
}

export async function createWorkspaceInvite(input: {
  workspaceId: string;
  role: MemberRole;
}): Promise<InviteActionResult> {
  const denied = await assertCanAdmin(input.workspaceId);
  if (denied) return denied;

  if (input.role !== "member" && input.role !== "viewer") {
    return { success: false, error: "Invites can only grant member or viewer." };
  }

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  // 32-hex-char (128-bit) token, URL-safe for shareable links.
  const token = randomBytes(16).toString("hex");

  const supabase = await createClient();
  const { error } = await supabase.from("workspace_invites").insert({
    workspace_id: input.workspaceId,
    role: input.role,
    created_by: user.id,
    token,
  });

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "invite.created",
    "invite",
    null,
    { role: input.role }
  );
  revalidatePath("/team");
  return { success: true, token };
}

export async function revokeWorkspaceInvite(input: {
  workspaceId: string;
  inviteId: string;
}): Promise<ActionResult> {
  const denied = await assertCanAdmin(input.workspaceId);
  if (denied) return denied;

  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("workspace_invites")
    .delete()
    .eq("id", input.inviteId)
    .eq("workspace_id", input.workspaceId);

  if (error) return { success: false, error: error.message };

  await logActivity(
    input.workspaceId,
    user.id,
    "invite.revoked",
    "invite",
    input.inviteId
  );
  revalidatePath("/team");
  return { success: true };
}

/**
 * Accept an invite: delegates membership creation to the database RPC (which
 * enforces expiry/use-count/membership rules server-side), then sets the
 * active workspace cookie so the user lands in their new workspace.
 */
export async function acceptWorkspaceInvite(input: {
  token: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_workspace_invite", {
    invite_token: input.token,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Resolve the workspace id to point the cookie at it.
  const { data: invite } = await supabase
    .from("workspace_invites")
    .select("workspace_id")
    .eq("token", input.token)
    .maybeSingle();

  if (invite?.workspace_id) {
    const cookieStore = await cookies();
    cookieStore.set(ACTIVE_WORKSPACE_COOKIE, invite.workspace_id, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  revalidatePath("/", "layout");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Profile settings
// ---------------------------------------------------------------------------

export async function updateProfile(input: {
  displayName: string;
  matricNo: string;
  phoneNo: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const displayName = input.displayName.trim();
  if (!displayName) return { success: false, error: "Display name is required." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      matric_no: input.matricNo.trim() || null,
      phone_no: input.phoneNo.trim() || null,
    })
    .eq("id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/settings");
  revalidatePath("/", "layout");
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

// ---------------------------------------------------------------------------
// Academics (personal)
// ---------------------------------------------------------------------------

export async function createCourse(input: {
  code: string;
  name: string;
  creditHours: number;
  semester: string;
  lecturer: string | null;
  targetGrade: string | null;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const code = input.code.trim();
  const name = input.name.trim();
  if (!code || !name) {
    return { success: false, error: "Course code and name are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("academic_courses").insert({
    user_id: user.id,
    code,
    name,
    credit_hours: input.creditHours,
    semester: input.semester,
    lecturer: input.lecturer ?? null,
    target_grade: input.targetGrade ?? null,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/academics");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateCourse(input: {
  courseId: string;
  code: string;
  name: string;
  creditHours: number;
  semester: string;
  lecturer: string | null;
  targetGrade: string | null;
  status: CourseStatus;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const code = input.code.trim();
  const name = input.name.trim();
  if (!code || !name) {
    return { success: false, error: "Course code and name are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("academic_courses")
    .update({
      code,
      name,
      credit_hours: input.creditHours,
      semester: input.semester,
      lecturer: input.lecturer ?? null,
      target_grade: input.targetGrade ?? null,
      status: input.status,
    })
    .eq("id", input.courseId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/academics");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteCourse(input: {
  courseId: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("academic_courses")
    .delete()
    .eq("id", input.courseId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/academics");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createAssessment(input: {
  courseId: string;
  title: string;
  category: AssessmentCategory;
  score: number;
  maxScore: number;
  weightage: number;
  assessedAt: string | null;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const title = input.title.trim();
  if (!title) return { success: false, error: "Assessment title is required." };

  const supabase = await createClient();
  const { error } = await supabase.from("academic_assessments").insert({
    course_id: input.courseId,
    user_id: user.id,
    title,
    category: input.category,
    score: input.score,
    max_score: input.maxScore,
    weightage: input.weightage,
    assessed_at: input.assessedAt ?? null,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/academics");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteAssessment(input: {
  assessmentId: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("academic_assessments")
    .delete()
    .eq("id", input.assessmentId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/academics");
  revalidatePath("/dashboard");
  return { success: true };
}

// ---------------------------------------------------------------------------
// Finance (private)
// ---------------------------------------------------------------------------

export async function createTransaction(input: {
  type: FinanceType;
  category: string;
  amount: number;
  description: string | null;
  transactionDate: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const category = input.category.trim();
  const amount = Number(input.amount);
  if (!category) return { success: false, error: "Category is required." };
  if (!Number.isFinite(amount) || amount <= 0) {
    return { success: false, error: "Amount must be greater than zero." };
  }
  if (!input.transactionDate) {
    return { success: false, error: "Date is required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("finance_transactions").insert({
    user_id: user.id,
    type: input.type,
    category,
    amount,
    description: input.description?.trim() || null,
    transaction_date: input.transactionDate,
  });

  if (error) return { success: false, error: error.message };

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteTransaction(input: {
  transactionId: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("finance_transactions")
    .delete()
    .eq("id", input.transactionId)
    .eq("user_id", user.id);

  if (error) return { success: false, error: error.message };

  revalidatePath("/finance");
  revalidatePath("/dashboard");
  return { success: true };
}

