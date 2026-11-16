import type { Metadata } from "next";

import { AppShell } from "@/components/app-shell/app-shell";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
