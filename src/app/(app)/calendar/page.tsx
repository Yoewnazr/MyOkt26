import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Calendar" };

export default function CalendarPage() {
  return (
    <ModulePlaceholder
      title="Calendar"
      description="Monthly and weekly views with task scheduling and deadlines."
      icon={CalendarDays}
      phase="Phase 4"
    />
  );
}
