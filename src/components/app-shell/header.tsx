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
import {
  markAllNotificationsRead,
  markNotificationRead,
  setActiveWorkspace,
} from "@/lib/actions";
import { CreateWorkspaceForm } from "@/components/dashboard/create-workspace-form";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import { getInitials } from "@/lib/utils";
import { formatDateTime } from "@/lib/task-meta";
import type { Notification, Workspace } from "@/lib/types";

interface AppHeaderProps {
  displayName: string;
  avatarUrl: string | null;
  email: string | null;
  workspaces?: Workspace[];
  activeWorkspaceId?: string | null;
  notifications?: Notification[];
  unreadNotificationCount?: number;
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
  notifications = [],
  unreadNotificationCount = 0,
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

  function handleMarkRead(notificationId: string) {
    void markNotificationRead({ notificationId });
    router.refresh();
  }

  function handleMarkAllRead() {
    void markAllNotificationsRead();
    router.refresh();
  }

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border px-3 sm:px-4 lg:px-6">
      {/* Mobile nav trigger + workspace switcher */}
      <div className="flex min-w-0 items-center gap-1">
        <MobileNav />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <span className="size-5 shrink-0 rounded bg-primary/20 text-xs font-semibold leading-5 text-primary">
                {workspaceInitial}
              </span>
              <span className="truncate max-w-[140px]">
                {active?.name ?? "Select workspace"}
              </span>
              <ChevronsUpDown className="size-3.5 shrink-0 opacity-60" />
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
      </div>
      <div className="flex items-center gap-1">
        {/* Notifications bell */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative"
            >
              <Bell className="size-4" />
              {unreadNotificationCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-destructive-foreground">
                  {unreadNotificationCount > 9 ? "9+" : unreadNotificationCount}
                </span>
              ) : null}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <div className="flex items-center justify-between px-2 py-1.5">
              <DropdownMenuLabel className="px-0">Notifications</DropdownMenuLabel>
              {unreadNotificationCount > 0 ? (
                <button
                  type="button"
                  className="text-xs font-medium text-primary hover:underline"
                  onClick={handleMarkAllRead}
                >
                  Mark all as read
                </button>
              ) : null}
            </div>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                No notifications yet.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="flex items-start gap-2 px-2 py-2 transition-colors hover:bg-accent/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{n.title}</p>
                      {n.message ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {n.message}
                        </p>
                      ) : null}
                      <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                        {formatDateTime(n.created_at)}
                      </p>
                    </div>
                    {!n.read_at ? (
                      <button
                        type="button"
                        aria-label="Mark as read"
                        className="mt-0.5 shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        onClick={() => handleMarkRead(n.id)}
                      >
                        <Check className="size-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/notifications")}>
              View all notifications
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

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
