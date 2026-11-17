/**
 * Shared TypeScript types mirroring the live Supabase schema.
 *
 * Enum unions were verified empirically against the database check
 * constraints (see probe results). Keep these in sync with any future schema
 * migrations.
 */

export type ProjectStatus = "active" | "archived" | "completed";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type MemberRole = "owner" | "admin" | "member" | "viewer";

export interface Profile {
  id: string;
  display_name: string | null;
  matric_no: string | null;
  phone_no: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  created_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: MemberRole;
  joined_at: string;
}

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  workspace_id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  created_by: string | null;
  due_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string;
  body: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  workspace_id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: unknown;
  created_at: string;
}

export interface WorkspaceInvite {
  id: string;
  workspace_id: string;
  token: string;
  role: MemberRole;
  created_by: string | null;
  expires_at: string;
  max_uses: number;
  use_count: number;
  created_at: string;
}

export interface WorkspaceInviteWithWorkspace extends WorkspaceInvite {
  workspace: Workspace | null;
  creator: Profile | null;
  isExpired: boolean;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string | null;
  read_at: string | null;
  created_at: string;
}

export interface WorkspaceMemberWithProfile extends WorkspaceMember {
  profile: Profile | null;
}

export interface ProjectWithProgress extends Project {
  totalTasks: number;
  completedTasks: number;
  progress: number;
}

export interface TaskWithRelations extends Task {
  assignee: Profile | null;
  creator: Profile | null;
  projectName: string | null;
  /** Batch-loaded checklist progress (optional, populated by the data layer). */
  checklist?: ChecklistProgress;
}

export interface TaskCommentWithAuthor extends TaskComment {
  author: Profile | null;
}

export interface TaskChecklistItem {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  position: number;
  created_by: string | null;
  created_at: string;
}

export interface ChecklistProgress {
  total: number;
  completed: number;
}

export interface ActivityLogWithActor extends ActivityLog {
  actor: Profile | null;
}

export interface DashboardData {
  totalProjects: number;
  tasksByStatus: Record<TaskStatus, number>;
  overdueTasks: number;
  upcomingDeadlines: number;
  myTasks: Task[];
  upcomingTasks: Task[];
  recentActivity: ActivityLogWithActor[];
}

// ---------------------------------------------------------------------------
// Academics (personal, isolated per user via RLS)
// ---------------------------------------------------------------------------

export type CourseStatus = "ongoing" | "completed" | "dropped";

export type AssessmentCategory =
  | "assignment"
  | "quiz"
  | "osce"
  | "clinical"
  | "midterm"
  | "final";

export interface AcademicCourse {
  id: string;
  user_id: string;
  code: string;
  name: string;
  credit_hours: number;
  semester: string;
  lecturer: string | null;
  target_grade: string | null;
  status: CourseStatus;
  created_at: string;
}

export interface AcademicAssessment {
  id: string;
  course_id: string;
  user_id: string;
  title: string;
  category: AssessmentCategory;
  score: number;
  max_score: number;
  weightage: number;
  assessed_at: string | null;
  created_at: string;
}

export interface AcademicCourseWithAssessments extends AcademicCourse {
  assessments: AcademicAssessment[];
  /** Weighted assessment percentage (0–100); falls back to simple average. */
  progress: number;
}

export interface AcademicsData {
  totalCreditHours: number;
  activeSubjects: number;
  averagePercentage: number;
  courses: AcademicCourseWithAssessments[];
}

// ---------------------------------------------------------------------------
// Finance (strictly private, isolated per user via RLS)
// ---------------------------------------------------------------------------

export type FinanceType = "income" | "expense";

export interface FinanceTransaction {
  id: string;
  user_id: string;
  type: FinanceType;
  category: string;
  amount: number;
  description: string | null;
  transaction_date: string;
  created_at: string;
}

export interface FinanceData {
  transactions: FinanceTransaction[];
  /** Month keys present in the data, newest first ("YYYY-MM"). */
  months: string[];
  /** The month the summary cards default to ("YYYY-MM"). */
  currentMonthKey: string;
}

export interface PersonalSnapshot {
  /** Net balance (income − expenses) for the current month, in RM. */
  monthBalance: number;
  /** Number of courses with status "ongoing". */
  activeCourses: number;
}
