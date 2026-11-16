import type { Metadata } from "next";
import { History } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Activity" };

export default function ActivityPage() {
  return (
    <ModulePlaceholder
      title="Activity"
      description="Audit trail of important workspace actions."
      icon={History}
      phase="Phase 5"
    />
  );
}
