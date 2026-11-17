"use client";

import { useState } from "react";
import { Bell, Check, ChevronsUpDown, LogOut, Plus, Settings } from "lucide-react";
import { useRouter } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import { setActiveWorkspace } from "@/lib/actions";
import { CreateWorkspaceForm } from "@/components/dashboard/create-workspace-form";
import { getInitials } from "@/lib/utils";
import type { Workspace } from "@/lib/types";

interface AppHeaderProps {
  displayName: string;
  avatarUrl: string | null;
  email: string | null;
  workspaces?: Workspace[];
  activeWorkspaceId?: string | null;
}

/**
 * Top header for the authenticated app shell.
 */
export function AppHeader({
  displayName,
  avatarUrl,
  email,
  workspaces = [],
  activeWorkspaceId = null,
}: AppHeaderProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const active = workspaces.find((w) => w.id === activeWorkspaceId) ?? null;
  const workspaceInitial = (active?.name ?? "W").charAt(0).toUpperCase();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function handleSwitch(workspaceId: string) {
    const form = new FormData();
    form.set("workspaceId", workspaceId);
    void setActiveWorkspace(form);
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:px-6">
      {/* Workspace switcher */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <span className="size-5 rounded bg-primary/20 text-xs font-semibold leading-5 text-primary">
              {workspaceInitial}
            </span>
            <span className="hidden max-w-40 truncate sm:inline">
              {active?.name ?? "Select workspace"}
            </span>
            <ChevronsUpDown className="size-3.5 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-60">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          {workspaces.length === 0 ? (
            <p className="px-2 py-1.5 text-xs text-muted-foreground">
              No workspaces yet.
            </p>
          ) : (
            workspaces.map((w) => {
              const isActive = w.id === activeWorkspaceId;
              return (
                <DropdownMenuItem
                  key={w.id}
                  className="gap-2"
                  disabled={isActive}
                  onSelect={() => handleSwitch(w.id)}
                >
                  <span className="flex size-5 items-center justify-center rounded bg-primary/20 text-xs font-semibold text-primary">
                    {w.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">{w.name}</span>
                  {isActive ? <Check className="ml-auto size-4" /> : null}
                </DropdownMenuItem>
              );
            })
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="gap-2 text-primary focus:text-primary"
            onSelect={() => setShowCreate(true)}
          >
            <Plus className="size-4" /> New workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="size-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 pl-1.5 pr-2">
              <Avatar className="size-6">
                <AvatarImage
                  src={avatarUrl ?? ""}
                  alt={displayName}
                />
                <AvatarFallback className="text-xs">
                  {getInitials(displayName) || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="hidden text-sm sm:inline">{displayName}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <span className="block truncate text-sm font-medium">
                {displayName}
              </span>
              {email ? (
                <span className="block truncate text-xs font-normal text-muted-foreground">
                  {email}
                </span>
              ) : null}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/settings")}>
              <Settings className="size-4" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={handleSignOut}
            >
              <LogOut className="size-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New workspace</DialogTitle>
            <DialogDescription>
              Create a separate space for a project, committee, or batch.
            </DialogDescription>
          </DialogHeader>
          <CreateWorkspaceForm onCreated={() => setShowCreate(false)} />
        </DialogContent>
      </Dialog>
    </header>
  );
}
