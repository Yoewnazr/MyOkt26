import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CalendarDays,
  GraduationCap,
  Wallet,
  Bell,
  History,
  BarChart3,
  ListTodo,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/**
 * Primary application navigation.
 * Business logic for which sections render (e.g. finance privacy) is kept
 * separate from UI; this is purely presentational structure.
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Work",
    items: [
      { title: "Tasks", href: "/tasks", icon: ListTodo },
      { title: "Projects", href: "/projects", icon: FolderKanban },
      { title: "Calendar", href: "/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "People",
    items: [{ title: "Team", href: "/team", icon: Users }],
  },
  {
    title: "Personal",
    items: [
      { title: "Academics", href: "/academics", icon: GraduationCap },
      { title: "Finance", href: "/finance", icon: Wallet },
    ],
  },
  {
    title: "Activity",
    items: [
      { title: "Notifications", href: "/notifications", icon: Bell },
      { title: "History", href: "/activity", icon: History },
    ],
  },
];
