import type { Metadata } from "next";
import { Bell } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <ModulePlaceholder
      title="Notifications"
      description="In-app notifications for assignments, deadlines, and workspace activity."
      icon={Bell}
      phase="Phase 5"
    />
  );
}
