import type { Metadata } from "next";
import { Users } from "lucide-react";

import { getCurrentUser } from "@/lib/supabase/server";
import { getInviteByToken } from "@/lib/data";
import { AcceptInviteButton } from "@/components/invite/accept-invite-button";

export const metadata: Metadata = { title: "Invite" };

// Reads the session cookie; must render dynamically.
export const instant = false;

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const user = await getCurrentUser();

  // Unauthenticated users are handled by the proxy (redirect to /login?next=).
  // Defensive fallback in case the proxy is bypassed.
  if (!user) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You need to sign in to accept this invite.
        </p>
        <a href={`/login?next=/invite/${encodeURIComponent(token)}`} className="mt-4 text-sm font-medium text-primary hover:underline">
          Go to sign in
        </a>
      </div>
    );
  }

  const invite = await getInviteByToken(token);

  if (!invite) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
        <h1 className="text-xl font-semibold">Invite not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This invite link is invalid, expired, or has already been revoked.
        </p>
      </div>
    );
  }

  const expired = invite.isExpired;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-12 items-center justify-center rounded-full bg-primary/15">
          <Users className="size-6 text-primary" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">
          Join {invite.workspace?.name ?? "workspace"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You&apos;ve been invited to collaborate in this workspace as a{" "}
          <span className="font-medium text-foreground capitalize">
            {invite.role}
          </span>
          .
        </p>

        {expired ? (
          <p className="mt-6 text-sm text-destructive">
            This invite has expired. Ask an admin for a new link.
          </p>
        ) : (
          <AcceptInviteButton token={token} />
        )}
      </div>
    </div>
  );
}
