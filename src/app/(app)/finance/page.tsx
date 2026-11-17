import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import { getFinanceData } from "@/lib/data";
import { FinanceView } from "@/components/finance/finance-view";

export const metadata: Metadata = { title: "Finance" };

// Reads the session cookie; must render dynamically.
export const instant = false;

export default async function FinancePage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const data = await getFinanceData(user.id);

  return (
    <FinanceView
      transactions={data.transactions}
      months={data.months}
      currentMonthKey={data.currentMonthKey}
    />
  );
}

