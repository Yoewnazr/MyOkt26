"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  MemberRole,
  WorkspaceInviteWithWorkspace,
  WorkspaceMemberWithProfile,
} from "@/lib/types";
import { MemberRow } from "@/components/team/member-row";
import { InvitePanel } from "@/components/team/invite-panel";
import { InviteList } from "@/components/team/invite-list";

interface TeamViewProps {
  workspaceId: string;
  workspaceName: string;
  members: WorkspaceMemberWithProfile[];
  invites: WorkspaceInviteWithWorkspace[];
  currentUserId: string;
  currentRole: MemberRole;
}

export function TeamView({
  workspaceId,
  workspaceName,
  members,
  invites,
  currentUserId,
  currentRole,
}: TeamViewProps) {
  const [query, setQuery] = useState("");
  const canAdmin = currentRole === "owner" || currentRole === "admin";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => {
      const name = m.profile?.display_name ?? "";
      const matric = m.profile?.matric_no ?? "";
      return name.toLowerCase().includes(q) || matric.toLowerCase().includes(q);
    });
  }, [members, query]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {workspaceName} — {members.length} member
            {members.length === 1 ? "" : "s"}.
          </p>
        </div>
        {canAdmin ? <InvitePanel workspaceId={workspaceId} /> : null}
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or matric number…"
          className="pl-9"
          aria-label="Search members"
        />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-muted-foreground" />
            <CardTitle className="text-base">Members</CardTitle>
            <CardDescription className="text-xs">
              {filtered.length} of {members.length}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-1">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No members match your search.
            </p>
          ) : (
            filtered.map((m) => (
              <MemberRow
                key={m.id}
                workspaceId={workspaceId}
                member={m}
                isSelf={m.user_id === currentUserId}
                canAdmin={canAdmin}
              />
            ))
          )}
        </CardContent>
      </Card>

      {canAdmin ? (
        <InviteList workspaceId={workspaceId} invites={invites} />
      ) : null}
    </div>
  );
}
