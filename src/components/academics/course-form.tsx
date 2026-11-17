"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createCourse, updateCourse } from "@/lib/actions";
import {
  COURSE_STATUSES,
  COURSE_STATUS_LABELS,
  SEMESTERS,
  TARGET_GRADES,
} from "@/lib/academic-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type {
  AcademicCourseWithAssessments,
  CourseStatus,
} from "@/lib/types";

interface CourseFormProps {
  course?: AcademicCourseWithAssessments;
  onDone: () => void;
}

export function CourseForm({ course, onDone }: CourseFormProps) {
  const router = useRouter();
  const isEdit = Boolean(course);

  const [code, setCode] = useState(course?.code ?? "");
  const [name, setName] = useState(course?.name ?? "");
  const [creditHours, setCreditHours] = useState(
    String(course?.credit_hours ?? 3)
  );
  const [semester, setSemester] = useState(
    course?.semester ?? "Tahun 1 Semester 1"
  );
  const [lecturer, setLecturer] = useState(course?.lecturer ?? "");
  const [targetGrade, setTargetGrade] = useState(course?.target_grade ?? "A");
  const [status, setStatus] = useState<CourseStatus>(
    course?.status ?? "ongoing"
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const credits = Number(creditHours);
    const payload = {
      code,
      name,
      creditHours: Number.isFinite(credits) ? credits : 3,
      semester,
      lecturer: lecturer.trim() || null,
      targetGrade: targetGrade || null,
    };

    const res = isEdit
      ? await updateCourse({ ...payload, courseId: course!.id, status })
      : await createCourse(payload);

    setBusy(false);
    if (!res.success) {
      setError(res.error ?? "Failed to save course.");
      return;
    }

    onDone();
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="course-code">Course code</Label>
          <Input
            id="course-code"
            placeholder="e.g. GCSP 2033"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="course-name">Course name</Label>
          <Input
            id="course-name"
            placeholder="e.g. Community Health Nursing"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="credit-hours">Credit hours</Label>
          <Input
            id="credit-hours"
            type="number"
            min={1}
            step={1}
            value={creditHours}
            onChange={(e) => setCreditHours(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="target-grade">Target grade</Label>
          <Select
            id="target-grade"
            value={targetGrade}
            onChange={(e) => setTargetGrade(e.target.value)}
          >
            {TARGET_GRADES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        </div>
        {isEdit ? (
          <div className="space-y-2">
            <Label htmlFor="course-status">Status</Label>
            <Select
              id="course-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as CourseStatus)}
            >
              {COURSE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {COURSE_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
          </div>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="semester">Semester</Label>
        <Select
          id="semester"
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
        >
          {SEMESTERS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="lecturer">Lecturer</Label>
        <Input
          id="lecturer"
          placeholder="e.g. Pn. Nurul"
          value={lecturer}
          onChange={(e) => setLecturer(e.target.value)}
        />
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={busy || !code.trim() || !name.trim()}>
        {busy ? <LoaderCircle className="animate-spin" /> : null}
        {isEdit ? "Save changes" : "Add course"}
      </Button>
    </form>
  );
}
