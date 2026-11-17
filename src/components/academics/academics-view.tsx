"use client";

import { useState } from "react";
import {
  BookOpen,
  GraduationCap,
  Plus,
  Target,
  Trash2,
} from "lucide-react";

import {
  ASSESSMENT_CATEGORY_LABELS,
  COURSE_STATUS_LABELS,
} from "@/lib/academic-meta";
import { deleteAssessment, deleteCourse } from "@/lib/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/badges";
import { cn } from "@/lib/utils";
import type {
  AcademicAssessment,
  AcademicCourseWithAssessments,
} from "@/lib/types";
import { CourseForm } from "@/components/academics/course-form";
import { AssessmentForm } from "@/components/academics/assessment-form";

interface AcademicsViewProps {
  totalCreditHours: number;
  activeSubjects: number;
  averagePercentage: number;
  courses: AcademicCourseWithAssessments[];
}

export function AcademicsView({
  totalCreditHours,
  activeSubjects,
  averagePercentage,
  courses,
}: AcademicsViewProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<AcademicCourseWithAssessments | null>(
    null
  );
  const [logging, setLogging] = useState<AcademicCourseWithAssessments | null>(
    null
  );

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Academics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your personal course and assessment tracker — private to you.
          </p>
        </div>
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <Plus /> Add course
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Credit hours"
          value={String(totalCreditHours)}
          hint="Total registered credits"
        />
        <SummaryCard
          label="Active subjects"
          value={String(activeSubjects)}
          hint="Courses in progress"
        />
        <SummaryCard
          label="Average"
          value={`${Math.round(averagePercentage)}%`}
          hint="Across assessed courses"
        />
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses yet"
          description="Add your first course to start tracking credit hours and assessments."
          action={
            <Button size="sm" onClick={() => setShowCreate(true)}>
              <Plus /> Add course
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onEdit={() => setEditing(course)}
              onLog={() => setLogging(course)}
            />
          ))}
        </div>
      )}

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add course</DialogTitle>
            <DialogDescription>
              Record a subject with its code, credit hours, and target grade.
            </DialogDescription>
          </DialogHeader>
          <CourseForm onDone={() => setShowCreate(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit course</DialogTitle>
            <DialogDescription>
              Update the details for {editing?.code}.
            </DialogDescription>
          </DialogHeader>
          {editing ? (
            <CourseForm course={editing} onDone={() => setEditing(null)} />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(logging)} onOpenChange={(o) => !o && setLogging(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log assessment</DialogTitle>
            <DialogDescription>
              Record a score for {logging?.code} — {logging?.name}.
            </DialogDescription>
          </DialogHeader>
          {logging ? (
            <AssessmentForm courseId={logging.id} onDone={() => setLogging(null)} />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold tracking-tight">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function CourseCard({
  course,
  onEdit,
  onLog,
}: {
  course: AcademicCourseWithAssessments;
  onEdit: () => void;
  onLog: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setBusy(true);
    await deleteCourse({ courseId: course.id });
    setBusy(false);
  }

  const progress = Math.round(course.progress);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <BookOpen className="size-4 shrink-0 text-muted-foreground" />
              <CardTitle className="truncate text-base">{course.code}</CardTitle>
              <Badge
                className={cn(
                  "capitalize",
                  course.status === "completed"
                    ? "border-transparent bg-status-done/15 text-status-done"
                    : course.status === "dropped"
                      ? "border-transparent bg-secondary text-secondary-foreground"
                      : "border-transparent bg-status-progress/15 text-status-progress"
                )}
              >
                {COURSE_STATUS_LABELS[course.status]}
              </Badge>
            </div>
            <CardDescription className="mt-1 truncate">
              {course.name}
            </CardDescription>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={handleDelete}
              className="text-destructive hover:text-destructive"
              aria-label={`Delete ${course.code}`}
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            {course.credit_hours} credit hour{course.credit_hours === 1 ? "" : "s"}
          </span>
          <span>{course.semester}</span>
          {course.lecturer ? <span>{course.lecturer}</span> : null}
          {course.target_grade ? (
            <span className="inline-flex items-center gap-1">
              <Target className="size-3" /> Target {course.target_grade}
            </span>
          ) : null}
        </div>

        {/* Progress bar */}
        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Assessments */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">
              Assessments
            </p>
            <Button variant="ghost" size="sm" onClick={onLog}>
              <Plus /> Log
            </Button>
          </div>
          {course.assessments.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No assessments logged yet.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {course.assessments.map((a) => (
                <AssessmentRow key={a.id} assessment={a} />
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AssessmentRow({ assessment }: { assessment: AcademicAssessment }) {
  const [busy, setBusy] = useState(false);
  const pct =
    assessment.max_score > 0
      ? Math.round((assessment.score / assessment.max_score) * 100)
      : 0;

  return (
    <li className="flex items-center justify-between gap-3 rounded-md border border-border px-2.5 py-1.5 text-xs">
      <div className="min-w-0">
        <p className="truncate font-medium">
          {assessment.title}{" "}
          <span className="font-normal text-muted-foreground">
            · {ASSESSMENT_CATEGORY_LABELS[assessment.category]}
            {assessment.weightage ? ` · ${assessment.weightage}%` : ""}
          </span>
        </p>
        <p className="text-muted-foreground">
          {assessment.score} / {assessment.max_score}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span
          className={cn(
            "font-medium",
            pct >= 50 ? "text-status-done" : "text-destructive"
          )}
        >
          {pct}%
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="size-7 p-0 text-destructive hover:text-destructive"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await deleteAssessment({ assessmentId: assessment.id });
            setBusy(false);
          }}
          aria-label={`Delete ${assessment.title}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </li>
  );
}

