"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Settings } from "lucide-react";

import { cn } from "@/lib/utils";
import { NAV_SECTIONS } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/**
 * Mobile navigation: a hamburger button (visible below `md`) that opens a
 * left slide-over drawer reusing the exact navigation groups from
 * `src/lib/navigation.ts`, plus a Settings shortcut at the bottom.
 *
 * The drawer closes automatically whenever the route changes or a link is
 * clicked, so it feels native on mobile PWAs.
 */
export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close whenever the route changes (link click, back/forward, programmatic
  // navigation). Adjusting state during render is React's recommended pattern
  // for resetting state when a prop changes.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu />
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
        {/* Brand */}
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary font-semibold text-primary-foreground">
            M
          </div>
          <SheetTitle className="truncate text-sm font-semibold tracking-tight">
            MyOkt26
          </SheetTitle>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                {section.title}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-label={item.title}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
                          active
                            ? "bg-accent text-accent-foreground"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Settings shortcut */}
        <div className="border-t border-border p-2">
          <Link
            href="/settings"
            aria-label="Settings"
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-2.5 py-2 text-sm transition-colors",
              pathname.startsWith("/settings")
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
            )}
          >
            <Settings className="size-4 shrink-0" />
            <span className="truncate">Settings</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

