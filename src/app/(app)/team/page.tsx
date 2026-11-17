import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import {
  getWorkspaceInvites,
  getWorkspaceMembers,
  resolveActiveWorkspace,
} from "@/lib/data";
import { TeamView } from "@/components/team/team-view";

export const metadata: Metadata = { title: "Team" };

// Reads session + active workspace cookies; must be rendered dynamically.
export const instant = false;

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const active = await resolveActiveWorkspace(user.id);
  if (!active) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a workspace to start managing your team.
          </p>
        </div>
      </div>
    );
  }

  const members = await getWorkspaceMembers(active.workspace.id);
  const invites = await getWorkspaceInvites(active.workspace.id);

  return (
    <TeamView
      workspaceId={active.workspace.id}
      workspaceName={active.workspace.name}
      members={members}
      invites={invites}
      currentUserId={user.id}
      currentRole={active.role}
    />
  );
}

