"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { REALTIME_SUBSCRIBE_STATES } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/client";

export type RealtimeConnectionStatus =
  | `${REALTIME_SUBSCRIBE_STATES}`
  | "IDLE";

interface UseWorkspaceRealtimeOptions {
  workspaceId: string | null;
  userId: string | null;
  debounceMs?: number;
}

/**
 * Subscribes to Supabase Realtime postgres_changes for the active workspace's
 * tasks, task checklists, and the signed-in user's notifications. Triggers a
 * debounced router.refresh() so Server Component data stays in sync across tabs
 * and collaborators without manual reloads.
 */
export function useWorkspaceRealtime({
  workspaceId,
  userId,
  debounceMs = 250,
}: UseWorkspaceRealtimeOptions) {
  const router = useRouter();
  const [status, setStatus] = useState<RealtimeConnectionStatus>("IDLE");
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!workspaceId && !userId) {
      return;
    }

    const supabase = createClient();

    const scheduleRefresh = () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
      refreshTimerRef.current = setTimeout(() => {
        refreshTimerRef.current = null;
        router.refresh();
      }, debounceMs);
    };

    const channelName = `workspace-realtime:${workspaceId ?? "none"}:${userId ?? "none"}`;
    let channel = supabase.channel(channelName);

    if (workspaceId) {
      channel = channel
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "tasks",
            filter: `workspace_id=eq.${workspaceId}`,
          },
          scheduleRefresh
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "task_checklists",
          },
          scheduleRefresh
        );
    }

    if (userId) {
      channel = channel.on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        scheduleRefresh
      );
    }

    channel.subscribe((nextStatus) => {
      setStatus(nextStatus);
    });

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
      void supabase.removeChannel(channel);
    };
  }, [workspaceId, userId, debounceMs, router]);

  const effectiveStatus: RealtimeConnectionStatus =
    workspaceId || userId ? status : "IDLE";

  return { status: effectiveStatus };
}
