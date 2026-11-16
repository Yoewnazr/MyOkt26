import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Academic" };

export default function AcademicPage() {
  return (
    <ModulePlaceholder
      title="Academic"
      description="Subjects, assignments, deadlines, and study planning."
      icon={GraduationCap}
      phase="Phase 5"
    />
  );
}
