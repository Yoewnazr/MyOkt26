"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { acceptWorkspaceInvite } from "@/lib/actions";

export function AcceptInviteButton({ token }: { token: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAccept() {
    setBusy(true);
    setError(null);
    const res = await acceptWorkspaceInvite({ token });
    if (!res.success) {
      setError(res.error ?? "Failed to accept invite.");
      setBusy(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-3">
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <Button className="w-full" onClick={handleAccept} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : null}
        Accept &amp; Join Workspace
      </Button>
    </div>
  );
}
