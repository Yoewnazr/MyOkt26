"use client";

import { createContext, useContext } from "react";
import type { RealtimeConnectionStatus } from "@/hooks/use-workspace-realtime";

const RealtimeStatusContext = createContext<RealtimeConnectionStatus>("IDLE");

export function RealtimeStatusProvider({
  status,
  children,
}: {
  status: RealtimeConnectionStatus;
  children: React.ReactNode;
}) {
  return (
    <RealtimeStatusContext.Provider value={status}>
      {children}
    </RealtimeStatusContext.Provider>
  );
}

export function useRealtimeStatus(): RealtimeConnectionStatus {
  return useContext(RealtimeStatusContext);
}

/**
 * Unobtrusive "Live" status indicator shown when the Supabase Realtime
 * channel is actively SUBSCRIBED.
 */
export function RealtimeLiveBadge() {
  const status = useRealtimeStatus();

  if (status !== "SUBSCRIBED") {
    return null;
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"
      title="Realtime live sync active"
    >
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
        <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
      </span>
      Live
    </span>
  );
}
