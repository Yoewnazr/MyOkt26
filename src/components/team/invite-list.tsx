"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/task-meta";
import { revokeWorkspaceInvite } from "@/lib/actions";
import type {
  MemberRole,
  WorkspaceInviteWithWorkspace,
} from "@/lib/types";

const ROLE_LABELS: Record<MemberRole, string> = {
  owner: "Owner",
  admin: "Admin",
  member: "Member",
  viewer: "Viewer",
};

export function InviteList({
  workspaceId,
  invites,
}: {
  workspaceId: string;
  invites: WorkspaceInviteWithWorkspace[];
}) {
  const activeInvites = invites.filter((i) => !i.isExpired);

  if (activeInvites.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-muted-foreground" />
          <CardTitle className="text-base">Active invites</CardTitle>
          <CardDescription className="text-xs">
            {activeInvites.length} pending
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {activeInvites.map((invite) => (
          <div
            key={invite.id}
            className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 hover:bg-accent/40"
          >
            <div className="min-w-0">
              <code className="text-xs text-foreground">
                /invite/{invite.token}
              </code>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {ROLE_LABELS[invite.role]} · expires{" "}
                {formatDate(invite.expires_at)}
              </p>
            </div>
            <RevokeButton workspaceId={workspaceId} inviteId={invite.id} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function RevokeButton({
  workspaceId,
  inviteId,
}: {
  workspaceId: string;
  inviteId: string;
}) {
  const [busy, setBusy] = useState(false);

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await revokeWorkspaceInvite({ workspaceId, inviteId });
      }}
      className="text-destructive hover:text-destructive"
    >
      Revoke
    </Button>
  );
}
