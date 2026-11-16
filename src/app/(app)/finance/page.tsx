import type { Metadata } from "next";
import { Wallet } from "lucide-react";

import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = { title: "Finance" };

export default function FinancePage() {
  return (
    <ModulePlaceholder
      title="Finance"
      description="Private personal finance tracking — income, expenses, budgets."
      icon={Wallet}
      phase="Phase 5"
    />
  );
}
