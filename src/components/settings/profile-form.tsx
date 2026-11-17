"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/lib/actions";

interface ProfileFormProps {
  email: string;
  displayName: string;
  matricNo: string;
  phoneNo: string;
}

export function ProfileForm({
  email,
  displayName,
  matricNo,
  phoneNo,
}: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(displayName);
  const [matric, setMatric] = useState(matricNo);
  const [phone, setPhone] = useState(phoneNo);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);

    const res = await updateProfile({
      displayName: name,
      matricNo: matric,
      phoneNo: phone,
    });

    if (!res.success) {
      setError(res.error ?? "Failed to update profile.");
      setBusy(false);
      return;
    }

    setBusy(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          This information is shown to your team members.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} disabled />
          </div>

          <div className="space-y-2">
            <Label htmlFor="display-name">Display name</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Lovelace"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="matric-no">Matric number</Label>
            <Input
              id="matric-no"
              value={matric}
              onChange={(e) => setMatric(e.target.value)}
              placeholder="e.g. A19CS0123"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone-no">Phone number</Label>
            <Input
              id="phone-no"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+60 12-345 6789"
            />
          </div>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          {saved ? (
            <p className="text-sm text-status-done">Profile updated.</p>
          ) : null}

          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            Save changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
