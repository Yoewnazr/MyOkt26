"use client";

import { useState } from "react";
import { Copy, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { createWorkspaceInvite } from "@/lib/actions";
import type { MemberRole } from "@/lib/types";

export function InvitePanel({ workspaceId }: { workspaceId: string }) {
  const [role, setRole] = useState<MemberRole>("member");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  async function handleCreate() {
    setBusy(true);
    setError(null);
    setLink(null);
    const res = await createWorkspaceInvite({ workspaceId, role });
    if (!res.success || !res.token) {
      setError(res.error ?? "Failed to create invite.");
      setBusy(false);
      return;
    }
    setLink(`${window.location.origin}/invite/${res.token}`);
    setBusy(false);
  }

  async function handleCopy() {
    if (link) await navigator.clipboard.writeText(link);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex items-end gap-2">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">Default role</span>
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value as MemberRole)}
            className="h-8 w-28 text-xs"
            aria-label="Invite role"
          >
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </Select>
        </div>
        <Button size="sm" onClick={handleCreate} disabled={busy}>
          <UserPlus /> New invite
        </Button>
      </div>
      {error ? <span className="text-xs text-destructive">{error}</span> : null}
      {link ? (
        <div className="flex items-center gap-2">
          <code className="max-w-56 truncate rounded bg-secondary px-2 py-1 text-xs">
            {link}
          </code>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy /> Copy
          </Button>
        </div>
      ) : null}
    </div>
  );
}
