// src/router.tsx
import { useState } from 'react';
import { ElectronTitlebar } from '@/components/electron/electron-titlebar';
import { createBrowserRouter, createHashRouter, Outlet, type RouteObject } from 'react-router';

// Import komponen halaman & layout Anda
import LandingPage from '#/features/landing/landing-page';
import AuthenticatedLayout from '@/components/authenticated-layout';

// Import halaman Auth & Authenticated lainnya sesuai path proyek Anda
import { AboutModal } from '@/components/about-modal';
import AuthPage from '@/features/auth/auth';
import LoginPage from '@/features/auth/login-page';
import RegisterPage from '@/features/auth/register-page';
import ChartOfAccountsPage from '@/features/chart-of-accounts/chart-of-accounts-page';
import DashboardPage from '@/features/dashboard/dashboard-page';
import HomePage from '@/features/home/home-page';
import JournalEntryPage from '@/features/journal-entry/journal-entry-page';
import PeriodsPage from '@/features/periods/periods-page';
import SettingsPage from '@/features/settings/settings-page';

// Import halaman Reports
import IncomeStatementPage from '@/features/reports/financial-statements/income-statement-page';
import RetainedEarningsPage from '@/features/reports/financial-statements/retained-earnings-page';
import CashFlowPage from '@/features/reports/financial-statements/statement-of-cash-flow-page';
import FinancialPositionPage from '@/features/reports/financial-statements/statement-of-financial-position-page';
import ReportsIndex from '@/features/reports/reports-page/reports-page';
import WorksheetPage from '@/features/reports/worksheet/worksheet-page';

import PermanentLedgerPage from '@/features/reports/general-ledgers/permanent-page';
import TemporaryLedgerPage from '@/features/reports/general-ledgers/temporary-page';

import AdjustingJournalPage from '@/features/reports/journals/adjusting-page';
import ClosingJournalPage from '@/features/reports/journals/closing-page';
import GeneralJournalPage from '@/features/reports/journals/general-page';

import AdjustedTrialBalancePage from '@/features/reports/trial-balances/adjusted-page';
import PostClosingTrialBalancePage from '@/features/reports/trial-balances/post-closing-page';
import UnadjustedTrialBalancePage from '@/features/reports/trial-balances/unadjusted-page';

function AboutRouteElement() {
  const [open, setOpen] = useState(true);

  return <AboutModal open={open} onClose={() => setOpen(false)} />;
}

function DesktopShellLayout() {
  const isElectron = typeof window !== 'undefined' && Boolean(window.electronWindow);

  if (!isElectron) {
    return <Outlet />;
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden">
      <ElectronTitlebar />
      <div className="min-h-0 flex-1 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}

const routes: RouteObject[] = [
  {
    element: <DesktopShellLayout />,
    children: [
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/auth',
        children: [
          { path: 'auth', element: <AuthPage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      {
        // Pathless layout route pengganti _authenticated.tsx
        element: <AuthenticatedLayout />,
        children: [
          { path: 'about', element: <AboutRouteElement /> },
          { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'home', element: <HomePage /> },
          { path: 'journal-entry', element: <JournalEntryPage /> },
          { path: 'periods', element: <PeriodsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          {
            path: 'reports',
            children: [
              { index: true, element: <ReportsIndex /> },
              { path: 'worksheet', element: <WorksheetPage /> },
              {
                path: 'financial-statements',
                children: [
                  { path: 'income-statement', element: <IncomeStatementPage /> },
                  { path: 'retained-earnings', element: <RetainedEarningsPage /> },
                  { path: 'statement-of-cash-flow', element: <CashFlowPage /> },
                  { path: 'statement-of-financial-position', element: <FinancialPositionPage /> },
                ],
              },
              {
                path: 'general-ledgers',
                children: [
                  { path: 'permanent', element: <PermanentLedgerPage /> },
                  { path: 'temporary', element: <TemporaryLedgerPage /> },
                ],
              },
              {
                path: 'journals',
                children: [
                  { path: 'adjusting', element: <AdjustingJournalPage /> },
                  { path: 'closing', element: <ClosingJournalPage /> },
                  { path: 'general', element: <GeneralJournalPage /> },
                ],
              },
              {
                path: 'trial-balances',
                children: [
                  { path: 'adjusted', element: <AdjustedTrialBalancePage /> },
                  { path: 'post-closing', element: <PostClosingTrialBalancePage /> },
                  { path: 'unadjusted', element: <UnadjustedTrialBalancePage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

const isHashRouterRequired = (): boolean => {
  if (typeof window === 'undefined') return false;

  const protocol = window.location?.protocol ?? '';
  const userAgent = window.navigator?.userAgent ?? '';
  const isElectronUA = /electron/i.test(userAgent);

  return protocol === 'file:' || protocol === 'app:' || isElectronUA;
};

export const router = isHashRouterRequired()
  ? createHashRouter(routes)
  : createBrowserRouter(routes);
