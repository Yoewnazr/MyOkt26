import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <ModulePlaceholder
      title="Analytics"
      description="Productivity analytics and workspace insights."
      icon={BarChart3}
      phase="Phase 5"
    />
  );
}
