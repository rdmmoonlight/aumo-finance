import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Calendar,
  FileBarChart,
  FileSpreadsheet,
  Home,
  LayoutDashboard,
  Settings,
} from 'lucide-react';

export type SidebarNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

export const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { title: 'Home', url: '/home', icon: Home },
  { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Periods', url: '/periods', icon: Calendar },
  { title: 'Chart of Accounts', url: '/chart-of-accounts', icon: BookOpen },
  { title: 'Journal Entry', url: '/journal-entry', icon: FileSpreadsheet },
  { title: 'Reports', url: '/reports', icon: FileBarChart },
  { title: 'Settings', url: '/settings', icon: Settings },
];
