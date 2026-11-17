import { createClient } from "@/lib/supabase/server";
import type {
  AcademicAssessment,
  AcademicCourse,
  AcademicCourseWithAssessments,
  AcademicsData,
  ActivityLogWithActor,
  ChecklistProgress,
  DashboardData,
  FinanceData,
  FinanceTransaction,
  MemberRole,
  Notification,
  PersonalSnapshot,
  Profile,
  ProjectWithProgress,
  Task,
  TaskChecklistItem,
  TaskCommentWithAuthor,
  TaskStatus,
  TaskWithRelations,
  Workspace,
  WorkspaceInviteWithWorkspace,
  WorkspaceMemberWithProfile,
} from "@/lib/types";
import {
  averageCoursePercentage,
  computeCourseProgress,
} from "@/lib/academic-meta";
import { monthKey } from "@/lib/finance-meta";

/** Cookie key that remembers the user's selected workspace (multiple workspaces). */
export const ACTIVE_WORKSPACE_COOKIE = "myokt26-active-workspace";

const EMPTY_STATUS_COUNTS: Record<TaskStatus, number> = {
  todo: 0,
  in_progress: 0,
  review: 0,
  done: 0,
};

/** Roles that can create/edit/delete projects, tasks, and comments. */
export function canManageRole(role: MemberRole | null | undefined): boolean {
  return role === "owner" || role === "admin" || role === "member";
}

export interface ActiveWorkspaceContext {
  workspace: Workspace;
  role: MemberRole;
  members: WorkspaceMemberWithProfile[];
}

/**
 * Returns the profile row for a user, or null if none exists yet.
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) return null;
  return (data as Profile) ?? null;
}

/**
 * Returns the workspaces the given user is a member of, oldest first.
 */
export async function getWorkspacesForUser(
  userId: string
): Promise<Workspace[]> {
  const supabase = await createClient();

  const { data: memberships, error } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", userId);

  if (error) return [];

  const ids = (memberships ?? []).map((m) => m.workspace_id);
  if (ids.length === 0) return [];

  const { data: workspaces } = await supabase
    .from("workspaces")
    .select("*")
    .in("id", ids)
    .order("created_at", { ascending: true });

  return (workspaces as Workspace[]) ?? [];
}

/**
 * Resolves the active workspace for a user: their selected-workspace cookie if
 * it's still a valid membership, otherwise their first (oldest) workspace.
 * Also returns their member role and the full member list (joined to profiles)
 * so task assignment can show display_name and matric_no.
 */
export async function resolveActiveWorkspace(
  userId: string
): Promise<ActiveWorkspaceContext | null> {
  const supabase = await createClient();

  const { data: memberships, error } = await supabase
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", userId)
    .order("joined_at", { ascending: true });

  if (error || !memberships?.length) return null;

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const preferredId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value ?? null;

  const preferred = memberships.find((m) => m.workspace_id === preferredId);
  const activeId = preferred?.workspace_id ?? memberships[0].workspace_id;
  const role = (preferred?.role ?? memberships[0].role) as MemberRole;

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", activeId)
    .maybeSingle();

  if (!workspace) return null;

  const members = await getWorkspaceMembers(activeId);

  return { workspace: workspace as Workspace, role, members };
}

/**
 * All members of a workspace, each joined with their profile for display
 * name and matric number (used by the task assignee dropdown).
 */
export async function getWorkspaceMembers(
  workspaceId: string
): Promise<WorkspaceMemberWithProfile[]> {
  const supabase = await createClient();

  const { data: members, error } = await supabase
    .from("workspace_members")
    .select("id, workspace_id, user_id, role, joined_at")
    .eq("workspace_id", workspaceId)
    .order("joined_at", { ascending: true });

  if (error || !members?.length) return [];

  const userIds = members.map((m) => m.user_id);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", userIds);

  const profileMap = new Map<string, Profile>(
    (profiles ?? []).map((p) => [p.id, p as Profile])
  );

  return members.map((m) => ({
    ...m,
    role: m.role as MemberRole,
    profile: profileMap.get(m.user_id) ?? null,
  })) as WorkspaceMemberWithProfile[];
}

/**
 * Active (non-expired, non-exhausted) invites for a workspace, joined with
 * the creating profile so the team page can show who issued each invite.
 */
export async function getWorkspaceInvites(
  workspaceId: string
): Promise<WorkspaceInviteWithWorkspace[]> {
  const supabase = await createClient();

  const { data: invites, error } = await supabase
    .from("workspace_invites")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error || !invites?.length) return [];

  const creatorIds = Array.from(
    new Set(
      (invites as { created_by: string | null }[])
        .map((i) => i.created_by)
        .filter((id): id is string => Boolean(id))
    )
  );
  const { data: profiles } = creatorIds.length
    ? await supabase.from("profiles").select("*").in("id", creatorIds)
    : { data: null };

  const profileMap = new Map<string, Profile>(
    ((profiles ?? []) as Profile[]).map((p) => [p.id, p])
  );

  return (invites as WorkspaceInviteWithWorkspace[]).map((i) => ({
    ...i,
    workspace: null,
    creator: i.created_by ? profileMap.get(i.created_by) ?? null : null,
    isExpired: new Date(i.expires_at).getTime() <= Date.now(),
  }));
}

/**
 * Look up a single invite by its share token, joined with the target
 * workspace so the accept page can describe what the user is joining.
 */
export async function getInviteByToken(
  token: string
): Promise<WorkspaceInviteWithWorkspace | null> {
  const supabase = await createClient();

  const { data: invite, error } = await supabase
    .from("workspace_invites")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  if (error || !invite) return null;
  const row = invite as WorkspaceInviteWithWorkspace;

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", row.workspace_id)
    .maybeSingle();

  return {
    ...row,
    workspace: (workspace as Workspace | null) ?? null,
    creator: null,
    isExpired: new Date(row.expires_at).getTime() <= Date.now(),
  };
}

// NOTE: The remaining data access functions are defined below this marker.

/**
 * All projects in a workspace, enriched with task completion progress.
 */
export async function getProjectsWithProgress(
  workspaceId: string
): Promise<ProjectWithProgress[]> {
  const supabase = await createClient();

  const [{ data: projects }, { data: tasks }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: true }),
    supabase
      .from("tasks")
      .select("project_id, status")
      .eq("workspace_id", workspaceId),
  ]);

  const rows = (projects ?? []) as ProjectWithProgress[];
  const tasksByProject = new Map<string, { total: number; done: number }>();
  for (const t of tasks ?? []) {
    if (!t.project_id) continue;
    const entry = tasksByProject.get(t.project_id) ?? { total: 0, done: 0 };
    entry.total += 1;
    if (t.status === "done") entry.done += 1;
    tasksByProject.set(t.project_id, entry);
  }

  return rows.map((p) => {
    const counts = tasksByProject.get(p.id) ?? { total: 0, done: 0 };
    return {
      ...p,
      totalTasks: counts.total,
      completedTasks: counts.done,
      progress:
        counts.total === 0 ? 0 : Math.round((counts.done / counts.total) * 100),
    };
  });
}

/** Fetch a single project by id (any workspace) for the detail page. */
export async function getProjectById(
  projectId: string
): Promise<ProjectWithProgress | null> {
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) return null;

  const { data: tasks } = await supabase
    .from("tasks")
    .select("status")
    .eq("project_id", projectId);

  const total = (tasks ?? []).length;
  const done = (tasks ?? []).filter((t) => t.status === "done").length;

  return {
    ...(project as ProjectWithProgress),
    totalTasks: total,
    completedTasks: done,
    progress: total === 0 ? 0 : Math.round((done / total) * 100),
  };
}

/**
 * Tasks for a workspace (optionally filtered to a project), enriched with
 * assignee/creator profiles and project names.
 */
export async function getTasksWithRelations(
  workspaceId: string,
  projectId?: string
): Promise<TaskWithRelations[]> {
  const supabase = await createClient();

  let query = supabase
    .from("tasks")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: true });

  if (projectId) query = query.eq("project_id", projectId);

  const { data: tasks } = await query;
  const rows = (tasks ?? []) as Task[];

  if (rows.length === 0) return [];

  const userIds = Array.from(
    new Set(
      rows
        .flatMap((t) => [t.assignee_id, t.created_by])
        .filter((id): id is string => Boolean(id))
    )
  );
  const projectIds = Array.from(
    new Set(
      rows.map((t) => t.project_id).filter((id): id is string => Boolean(id))
    )
  );

  const [profilesRes, projectsRes, checklistsRes] = await Promise.all([
    userIds.length
      ? supabase.from("profiles").select("*").in("id", userIds)
      : Promise.resolve({ data: null }),
    projectIds.length
      ? supabase.from("projects").select("id, name").in("id", projectIds)
      : Promise.resolve({ data: null }),
    supabase
      .from("task_checklists")
      .select("task_id, is_completed")
      .in("task_id", rows.map((t) => t.id)),
  ]);

  const profileMap = new Map<string, Profile>(
    ((profilesRes.data ?? []) as Profile[]).map((p) => [p.id, p])
  );
  const projectMap = new Map<string, string>(
    ((projectsRes.data ?? []) as { id: string; name: string }[]).map((p) => [
      p.id,
      p.name,
    ])
  );

  // Batch-loaded checklist counts (avoids an N+1 query per task card).
  const checklistMap = new Map<string, ChecklistProgress>();
  for (const item of checklistsRes.data ?? []) {
    const entry = checklistMap.get(item.task_id) ?? { total: 0, completed: 0 };
    entry.total += 1;
    if (item.is_completed) entry.completed += 1;
    checklistMap.set(item.task_id, entry);
  }

  return rows.map((t) => ({
    ...t,
    assignee: t.assignee_id ? profileMap.get(t.assignee_id) ?? null : null,
    creator: t.created_by ? profileMap.get(t.created_by) ?? null : null,
    projectName: t.project_id ? projectMap.get(t.project_id) ?? null : null,
    checklist: checklistMap.get(t.id),
  }));
}
/** Fetch a single task by id with assignee/creator/project relations. */
export async function getTaskById(
  taskId: string
): Promise<TaskWithRelations | null> {
  const supabase = await createClient();

  const { data: task } = await supabase
    .from("tasks")
    .select("*")
    .eq("id", taskId)
    .maybeSingle();

  if (!task) return null;
  const row = task as Task;

  const userIds = [row.assignee_id, row.created_by].filter(
    (id): id is string => Boolean(id)
  );
  const [profilesRes, projectsRes] = await Promise.all([
    userIds.length
      ? supabase.from("profiles").select("*").in("id", userIds)
      : Promise.resolve({ data: null }),
    row.project_id
      ? supabase
          .from("projects")
          .select("id, name")
          .eq("id", row.project_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const profileMap = new Map<string, Profile>(
    ((profilesRes.data ?? []) as Profile[]).map((p) => [p.id, p])
  );

  return {
    ...row,
    assignee: row.assignee_id ? profileMap.get(row.assignee_id) ?? null : null,
    creator: row.created_by ? profileMap.get(row.created_by) ?? null : null,
    projectName: row.project_id
      ? (projectsRes.data as { name: string } | null)?.name ?? null
      : null,
  };
}

/** Comments for a task, joined with author profiles, oldest first. */
export async function getTaskComments(
  taskId: string
): Promise<TaskCommentWithAuthor[]> {
  const supabase = await createClient();

  const { data: comments } = await supabase
    .from("task_comments")
    .select("*")
    .eq("task_id", taskId)
    .order("created_at", { ascending: true });

  if (!comments?.length) return [];

  const authorIds = Array.from(new Set(comments.map((c) => c.author_id)));
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", authorIds);

  const profileMap = new Map<string, Profile>(
    (profiles ?? []).map((p) => [p.id, p as Profile])
  );

  return comments.map((c) => ({
    ...c,
    author: profileMap.get(c.author_id) ?? null,
  })) as TaskCommentWithAuthor[];
}

/**
 * Batch-load all comments for a set of tasks, keyed by task id. Used to
 * populate the task detail drawer without an N+1 query per task.
 */
export async function getAllTaskComments(
  taskIds: string[]
): Promise<Record<string, TaskCommentWithAuthor[]>> {
  const result: Record<string, TaskCommentWithAuthor[]> = {};
  if (taskIds.length === 0) return result;

  const supabase = await createClient();

  const { data: comments } = await supabase
    .from("task_comments")
    .select("*")
    .in("task_id", taskIds)
    .order("created_at", { ascending: true });

  if (!comments?.length) return result;

  const authorIds = Array.from(new Set(comments.map((c) => c.author_id)));
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", authorIds);

  const profileMap = new Map<string, Profile>(
    (profiles ?? []).map((p) => [p.id, p as Profile])
  );

  for (const c of comments) {
    const entry = {
      ...c,
      author: profileMap.get(c.author_id) ?? null,
    } as TaskCommentWithAuthor;
    (result[c.task_id] ??= []).push(entry);
  }

  return result;
}

/** Recent activity for a workspace, joined with actor profiles. */
export async function getRecentActivity(
  workspaceId: string,
  limit = 8
): Promise<ActivityLogWithActor[]> {
  const supabase = await createClient();

  const { data: logs } = await supabase
    .from("activity_logs")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (!logs?.length) return [];

  const actorIds = Array.from(
    new Set(
      logs.map((l) => l.actor_id).filter((id): id is string => Boolean(id))
    )
  );
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .in("id", actorIds);

  const profileMap = new Map<string, Profile>(
    (profiles ?? []).map((p) => [p.id, p as Profile])
  );

  return logs.map((l) => ({
    ...l,
    actor: l.actor_id ? profileMap.get(l.actor_id) ?? null : null,
  })) as ActivityLogWithActor[];
}

/**
 * Live dashboard data for the active workspace: project count, task status
 * breakdown, overdue/upcoming deadlines, my tasks, and recent activity.
 */
export async function getDashboardData(
  workspaceId: string,
  userId: string
): Promise<DashboardData> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const inSevenDays = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const [projectsRes, tasksRes, myTasksRes, upcomingRes, overdueRes] =
    await Promise.all([
      supabase
        .from("projects")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId),
      supabase.from("tasks").select("status").eq("workspace_id", workspaceId),
      supabase
        .from("tasks")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("assignee_id", userId)
        .neq("status", "done")
        .order("due_at", { ascending: true, nullsFirst: false }),
      supabase
        .from("tasks")
        .select("*")
        .eq("workspace_id", workspaceId)
        .neq("status", "done")
        .gte("due_at", now)
        .lte("due_at", inSevenDays)
        .order("due_at", { ascending: true })
        .limit(5),
      supabase
        .from("tasks")
        .select("*")
        .eq("workspace_id", workspaceId)
        .neq("status", "done")
        .lt("due_at", now),
    ]);

  const statusCounts: Record<TaskStatus, number> = { ...EMPTY_STATUS_COUNTS };
  for (const t of tasksRes.data ?? []) {
    const s = t.status as TaskStatus;
    if (s in statusCounts) statusCounts[s] += 1;
  }

  return {
    totalProjects: projectsRes.count ?? 0,
    tasksByStatus: statusCounts,
    overdueTasks: (overdueRes.data ?? []).length,
    upcomingDeadlines: (upcomingRes.data ?? []).length,
    myTasks: (myTasksRes.data ?? []) as Task[],
    upcomingTasks: (upcomingRes.data ?? []) as Task[],
    recentActivity: await getRecentActivity(workspaceId),
  };
}

// ---------------------------------------------------------------------------
// Academics (personal tracker)
// ---------------------------------------------------------------------------

/**
 * All courses for the current user, each enriched with its assessments and a
 * weighted progress percentage. RLS isolates these rows to the signed-in user.
 */
export async function getAcademicsData(userId: string): Promise<AcademicsData> {
  const supabase = await createClient();

  const { data: courses, error } = await supabase
    .from("academic_courses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error || !courses?.length) {
    return {
      totalCreditHours: 0,
      activeSubjects: 0,
      averagePercentage: 0,
      courses: [],
    };
  }

  const { data: assessments } = await supabase
    .from("academic_assessments")
    .select("*")
    .eq("user_id", userId)
    .order("assessed_at", { ascending: true, nullsFirst: true });

  const byCourse = new Map<string, AcademicAssessment[]>();
  for (const a of assessments ?? []) {
    const list = byCourse.get(a.course_id) ?? [];
    list.push(a as AcademicAssessment);
    byCourse.set(a.course_id, list);
  }

  const enriched: AcademicCourseWithAssessments[] = (courses as AcademicCourse[]).map(
    (course) => {
      const list = byCourse.get(course.id) ?? [];
      return {
        ...course,
        assessments: list,
        progress: computeCourseProgress(list),
      };
    }
  );

  const activeSubjects = enriched.filter(
    (c) => c.status === "ongoing"
  ).length;
  const totalCreditHours = enriched.reduce(
    (sum, c) => sum + (c.credit_hours || 0),
    0
  );

  return {
    totalCreditHours,
    activeSubjects,
    averagePercentage: averageCoursePercentage(enriched),
    courses: enriched,
  };
}

// ---------------------------------------------------------------------------
// Finance (private tracker)
// ---------------------------------------------------------------------------

/**
 * All finance transactions for the current user (RLS-isolated), plus the set
 * of distinct month keys (newest first) to power the month filter.
 */
export async function getFinanceData(userId: string): Promise<FinanceData> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("finance_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("transaction_date", { ascending: false });

  if (error) return { transactions: [], months: [], currentMonthKey: monthKey(new Date()) };

  const transactions = (data ?? []) as FinanceTransaction[];

  const monthSet = new Set<string>();
  for (const t of transactions) {
    if (t.transaction_date) monthSet.add(t.transaction_date.slice(0, 7));
  }
  const months = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  return {
    transactions,
    months,
    currentMonthKey: monthKey(new Date()),
  };
}

/**
 * Compact private snapshot for the dashboard: current-month net balance and
 * the number of ongoing courses. Personal-only — never shared with the team.
 */
export async function getPersonalSnapshot(
  userId: string
): Promise<PersonalSnapshot> {
  const supabase = await createClient();
  const now = new Date();
  const startOfMonth = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}-01`;

  const [transactionsRes, coursesRes] = await Promise.all([
    supabase
      .from("finance_transactions")
      .select("type, amount")
      .eq("user_id", userId)
      .gte("transaction_date", startOfMonth),
    supabase
      .from("academic_courses")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "ongoing"),
  ]);

  let monthBalance = 0;
  for (const t of transactionsRes.data ?? []) {
    const amount = Number(t.amount) || 0;
    monthBalance += t.type === "income" ? amount : -amount;
  }

  return {
    monthBalance,
    activeCourses: (coursesRes.data ?? []).length,
  };
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

/**
 * Unread notification count for the current user (powers the header badge).
 */
export async function getUnreadNotificationCount(
  userId: string
): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("read_at", null);

  if (error) return 0;
  return count ?? 0;
}

/**
 * Most recent notifications for the current user (newest first). RLS restricts
 * the rows to the signed-in user.
 */
export async function getRecentNotifications(
  userId: string,
  limit = 10
): Promise<Notification[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data ?? []) as Notification[];
}

/**
 * Full notification history for the /notifications page.
 */
export async function getAllNotifications(
  userId: string
): Promise<Notification[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data ?? []) as Notification[];
}

// ---------------------------------------------------------------------------
// Task checklists (sub-tasks)
// ---------------------------------------------------------------------------

/**
 * Checklist items for a task, ordered by position then creation time.
 */
export async function getChecklistItems(
  taskId: string
): Promise<TaskChecklistItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("task_checklists")
    .select("*")
    .eq("task_id", taskId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) return [];
  return (data ?? []) as TaskChecklistItem[];
}

/**
 * Batch-load checklist items for a set of tasks, keyed by task id. Mirrors
 * getAllTaskComments and avoids an N+1 query when opening the detail drawer.
 */
export async function getAllTaskChecklists(
  taskIds: string[]
): Promise<Record<string, TaskChecklistItem[]>> {
  const result: Record<string, TaskChecklistItem[]> = {};
  if (taskIds.length === 0) return result;

  const supabase = await createClient();
  const { data } = await supabase
    .from("task_checklists")
    .select("*")
    .in("task_id", taskIds)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  for (const item of data ?? []) {
    (result[item.task_id] ??= []).push(item as TaskChecklistItem);
  }

  return result;
}


