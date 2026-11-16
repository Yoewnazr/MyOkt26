import type { Metadata } from "next";
import { FolderKanban } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <ModulePlaceholder
      title="Projects"
      description="Create, edit, and track projects across your workspace."
      icon={FolderKanban}
      phase="Phase 4"
    />
  );
}
