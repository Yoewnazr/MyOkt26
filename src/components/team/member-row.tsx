"use client";

import { useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn, getInitials } from "@/lib/utils";
import { formatDate } from "@/lib/task-meta";
import { removeMember, updateMemberRole } from "@/lib/actions";
import type {
  MemberRole,
  WorkspaceMemberWithProfile,
} from "@/lib/types";

const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

const ROLE_BADGE: Record<MemberRole, string> = {
  owner: "border-transparent bg-primary/20 text-primary",
  admin: "border-transparent bg-status-progress/15 text-status-progress",
  member: "border-transparent bg-secondary text-secondary-foreground",
  viewer: "border-transparent bg-status-review/15 text-status-review",
};

export function RoleBadge({ role }: { role: MemberRole }) {
  return (
    <Badge className={cn("capitalize", ROLE_BADGE[role])}>
      {ROLE_LABELS[role]}
    </Badge>
  );
}

export function MemberRow({
  workspaceId,
  member,
  isSelf,
  canAdmin,
}: {
  workspaceId: string;
  member: WorkspaceMemberWithProfile;
  isSelf: boolean;
  canAdmin: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isOwner = member.role === "owner";
  const name = member.profile?.display_name ?? "Unnamed member";
  const lockOwner = isOwner || isSelf;

  async function handleRoleChange(role: string) {
    setBusy(true);
    setError(null);
    const res = await updateMemberRole({
      workspaceId,
      memberId: member.id,
      role: role as MemberRole,
    });
    if (!res.success) setError(res.error ?? "Failed to update role.");
    setBusy(false);
  }

  async function handleRemove() {
    setBusy(true);
    setError(null);
    const res = await removeMember({ workspaceId, memberId: member.id });
    if (!res.success) setError(res.error ?? "Failed to remove member.");
    setBusy(false);
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg px-2 py-2.5 transition-colors hover:bg-accent/40 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar className="size-9">
          <AvatarImage src={member.profile?.avatar_url ?? ""} alt={name} />
          <AvatarFallback>{getInitials(name) || "U"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="flex items-center gap-2 truncate text-sm font-medium">
            {name}
            {isSelf ? (
              <span className="text-xs font-normal text-muted-foreground">
                (you)
              </span>
            ) : null}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {member.profile?.matric_no ?? "No matric number"} · Joined{" "}
            {formatDate(member.joined_at)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pl-12 sm:pl-0">
        {error ? (
          <span className="text-xs text-destructive">{error}</span>
        ) : null}

        {canAdmin && !lockOwner ? (
          <>
            <Select
              value={member.role}
              disabled={busy}
              onChange={(e) => handleRoleChange(e.target.value)}
              aria-label={`Change role for ${name}`}
              className="h-8 w-28 text-xs"
            >
              <option value="admin">Admin</option>
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </Select>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={handleRemove}
              className="text-destructive hover:text-destructive"
            >
              Remove
            </Button>
          </>
        ) : (
          <RoleBadge role={member.role} />
        )}
      </div>
    </div>
  );
}
