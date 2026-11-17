import type { Metadata } from "next";

import { getCurrentUser } from "@/lib/supabase/server";
import { getProfile } from "@/lib/data";
import { ProfileForm } from "@/components/settings/profile-form";

export const metadata: Metadata = { title: "Settings" };

// Reads the session cookie; must render dynamically.
export const instant = false;

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const profile = await getProfile(user.id);

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your profile details visible to your team.
        </p>
      </div>

      <ProfileForm
        email={user.email ?? ""}
        displayName={profile?.display_name ?? ""}
        matricNo={profile?.matric_no ?? ""}
        phoneNo={profile?.phone_no ?? ""}
      />
    </div>
  );
}
