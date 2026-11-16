import type { Metadata } from "next";
import { Users } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <ModulePlaceholder
      title="Team"
      description="Member directory, profiles, roles, and invitations."
      icon={Users}
      phase="Phase 3"
    />
  );
}
