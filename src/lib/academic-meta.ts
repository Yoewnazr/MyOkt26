import type {
  AcademicAssessment,
  AssessmentCategory,
  CourseStatus,
} from "@/lib/types";

export const ASSESSMENT_CATEGORIES: AssessmentCategory[] = [
  "assignment",
  "quiz",
  "osce",
  "clinical",
  "midterm",
  "final",
];

export const ASSESSMENT_CATEGORY_LABELS: Record<AssessmentCategory, string> = {
  assignment: "Assignment",
  quiz: "Quiz",
  osce: "OSCE",
  clinical: "Clinical",
  midterm: "Midterm",
  final: "Final",
};

export const COURSE_STATUSES: CourseStatus[] = [
  "ongoing",
  "completed",
  "dropped",
];

export const COURSE_STATUS_LABELS: Record<CourseStatus, string> = {
  ongoing: "Ongoing",
  completed: "Completed",
  dropped: "Dropped",
};

/** Common Malaysian nursing/diploma semester names (kept editable). */
export const SEMESTERS = [
  "Tahun 1 Semester 1",
  "Tahun 1 Semester 2",
  "Tahun 2 Semester 1",
  "Tahun 2 Semester 2",
  "Tahun 3 Semester 1",
  "Tahun 3 Semester 2",
];

export const TARGET_GRADES = [
  "A",
  "A-",
  "B+",
  "B",
  "B-",
  "C+",
  "C",
  "C-",
  "D",
  "Pass",
];

/**
 * Weighted course progress. Uses assessment weightage when any non-zero
 * weightage exists; otherwise falls back to a simple average. Returns a
 * percentage clamped to 0–100.
 */
export function computeCourseProgress(
  assessments: AcademicAssessment[]
): number {
  if (assessments.length === 0) return 0;

  const totalWeightage = assessments.reduce(
    (sum, a) => sum + (a.weightage || 0),
    0
  );

  if (totalWeightage > 0) {
    const weighted = assessments.reduce((sum, a) => {
      const pct = a.max_score > 0 ? (a.score / a.max_score) * 100 : 0;
      return sum + pct * (a.weightage || 0);
    }, 0);
    return clamp01(weighted / totalWeightage);
  }

  const avg =
    assessments.reduce((sum, a) => {
      return sum + (a.max_score > 0 ? (a.score / a.max_score) * 100 : 0);
    }, 0) / assessments.length;

  return clamp01(avg);
}

/** Weighted average percentage across courses (ignores courses without data). */
export function averageCoursePercentage(
  courses: { assessments: AcademicAssessment[] }[]
): number {
  const withData = courses.filter((c) => c.assessments.length > 0);
  if (withData.length === 0) return 0;

  const sum = withData.reduce(
    (total, c) => total + computeCourseProgress(c.assessments),
    0
  );
  return clamp01(sum / withData.length);
}

function clamp01(value: number): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}
