import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import { getAcademicsData } from "@/lib/data";
import { AcademicsView } from "@/components/academics/academics-view";

export const metadata: Metadata = { title: "Academics" };

// Reads the session cookie; must render dynamically.
export const instant = false;

export default async function AcademicsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const data = await getAcademicsData(user.id);

  return (
    <AcademicsView
      totalCreditHours={data.totalCreditHours}
      activeSubjects={data.activeSubjects}
      averagePercentage={data.averagePercentage}
      courses={data.courses}
    />
  );
}
