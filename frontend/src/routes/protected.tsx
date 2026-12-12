import type { RouteObject } from 'react-router';

import AuthenticatedLayout from '@/components/authenticated-layout';
import ChartOfAccountsPage from '@/features/chart-of-accounts/chart-of-accounts-page';
import DashboardPage from '@/features/dashboard/dashboard-page';
import HomePage from '@/features/home/home-page';
import JournalEntryPage from '@/features/journal-entry/journal-entry-page';
import PeriodsPage from '@/features/periods/periods-page';
import SettingsPage from '@/features/settings/settings-page';

import { reportsRoutes } from './reports';

export const protectedRoutes: RouteObject[] = [
  {
    // Pathless layout route pengganti _authenticated.tsx
    element: <AuthenticatedLayout />,
    children: [
      { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'home', element: <HomePage /> },
      { path: 'journal-entry', element: <JournalEntryPage /> },
      { path: 'periods', element: <PeriodsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      reportsRoutes,
    ],
  },
];
