import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  phase: string;
}

/**
 * Structural placeholder for modules implemented in later phases.
 * Renders real, honest copy — never pretends a feature works.
 */
export function ModulePlaceholder({
  title,
  description,
  icon: Icon,
  phase,
}: ModulePlaceholderProps) {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-6 lg:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary">
              <Icon className="size-4 text-muted-foreground" />
            </div>
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>
                This module is scheduled for {phase}.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            The structure is in place and this page is wired into the
            application shell. Functionality will be implemented in a future
            phase with full database integration and security.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
