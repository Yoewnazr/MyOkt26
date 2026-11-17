"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { createAssessment } from "@/lib/actions";
import {
  ASSESSMENT_CATEGORIES,
  ASSESSMENT_CATEGORY_LABELS,
} from "@/lib/academic-meta";
import { todayInputValue } from "@/lib/finance-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { AssessmentCategory } from "@/lib/types";

export function AssessmentForm({
  courseId,
  onDone,
}: {
  courseId: string;
  onDone: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<AssessmentCategory>("assignment");
  const [score, setScore] = useState("");
  const [maxScore, setMaxScore] = useState("100");
  const [weightage, setWeightage] = useState("");
  const [assessedAt, setAssessedAt] = useState(todayInputValue());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const res = await createAssessment({
      courseId,
      title,
      category,
      score: Number(score) || 0,
      maxScore: Number(maxScore) || 100,
      weightage: Number(weightage) || 0,
      assessedAt: assessedAt || null,
    });

    setBusy(false);
    if (!res.success) {
      setError(res.error ?? "Failed to log assessment.");
      return;
    }

    onDone();
    router.refresh();
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <Label htmlFor="assessment-title">Title</Label>
        <Input
          id="assessment-title"
          placeholder="e.g. Quiz 1"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="assessment-category">Category</Label>
          <Select
            id="assessment-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as AssessmentCategory)}
          >
            {ASSESSMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {ASSESSMENT_CATEGORY_LABELS[c]}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="assessed-at">Date</Label>
          <Input
            id="assessed-at"
            type="date"
            value={assessedAt}
            onChange={(e) => setAssessedAt(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="score">Score</Label>
          <Input
            id="score"
            type="number"
            min={0}
            step="any"
            placeholder="0"
            value={score}
            onChange={(e) => setScore(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="max-score">Max score</Label>
          <Input
            id="max-score"
            type="number"
            min={1}
            step="any"
            value={maxScore}
            onChange={(e) => setMaxScore(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="weightage">Weightage (%)</Label>
          <Input
            id="weightage"
            type="number"
            min={0}
            step="any"
            placeholder="0"
            value={weightage}
            onChange={(e) => setWeightage(e.target.value)}
          />
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={busy || !title.trim()}>
        {busy ? <LoaderCircle className="animate-spin" /> : null}
        Log assessment
      </Button>
    </form>
  );
}
