// src/router.tsx
import { createBrowserRouter, createHashRouter, type RouteObject } from 'react-router';

// Import komponen halaman & layout Anda
import AuthenticatedLayout from '@/components/authenticated-layout';
import LandingPage from '#/features/landing/landing-page';

// Import halaman Auth & Authenticated lainnya sesuai path proyek Anda
import AuthPage from '@/features/auth/auth';
import LoginPage from '@/features/auth/login-page';
import RegisterPage from '@/features/auth/register-page';
import AboutPage from '@/features/_authenticated/about';
import ChartOfAccountsPage from '@/features/_authenticated/chart-of-accounts';
import DashboardPage from '@/routes/_authenticated/dashboard';
import HomePage from '@/routes/_authenticated/home';
import JournalEntryPage from '@/routes/_authenticated/journal-entry';
import PeriodsPage from '@/routes/_authenticated/periods';
import SettingsPage from '@/routes/_authenticated/settings';
import ToolsPage from '@/routes/_authenticated/tools';

// Import halaman Reports
import ReportsIndex from '@/routes/_authenticated/reports/index';
import WorksheetPage from '@/routes/_authenticated/reports/worksheet';
import FinancialStatementsIndex from '@/routes/_authenticated/reports/financial-statements/index';
import IncomeStatementPage from '@/routes/_authenticated/reports/financial-statements/income-statement';
import RetainedEarningsPage from '@/routes/_authenticated/reports/financial-statements/retained-earnings';
import CashFlowPage from '@/routes/_authenticated/reports/financial-statements/statement-of-cash-flow';
import FinancialPositionPage from '@/routes/_authenticated/reports/financial-statements/statement-of-financial-position';
import GeneralLedgersIndex from '@/routes/_authenticated/reports/general-ledgers/index';
import PermanentLedgerPage from '@/routes/_authenticated/reports/general-ledgers/permanent';
import TemporaryLedgerPage from '@/routes/_authenticated/reports/general-ledgers/temporary';
import JournalsIndex from '@/routes/_authenticated/reports/journals/index';
import AdjustingJournalPage from '@/routes/_authenticated/reports/journals/adjusting';
import ClosingJournalPage from '@/routes/_authenticated/reports/journals/closing';
import GeneralJournalPage from '@/routes/_authenticated/reports/journals/general';
import TrialBalancesIndex from '@/routes/_authenticated/reports/trial-balances/index';
import AdjustedTrialBalancePage from '@/routes/_authenticated/reports/trial-balances/adjusted';
import PostClosingTrialBalancePage from '@/routes/_authenticated/reports/trial-balances/post-closing';
import UnadjustedTrialBalancePage from '@/routes/_authenticated/reports/trial-balances/unadjusted';

const routes: RouteObject[] = [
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
      { path: 'about', element: <AboutPage /> },
      { path: 'chart-of-accounts', element: <ChartOfAccountsPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'home', element: <HomePage /> },
      { path: 'journal-entry', element: <JournalEntryPage /> },
      { path: 'periods', element: <PeriodsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'tools', element: <ToolsPage /> },
      {
        path: 'reports',
        children: [
          { index: true, element: <ReportsIndex /> },
          { path: 'worksheet', element: <WorksheetPage /> },
          {
            path: 'financial-statements',
            children: [
              { index: true, element: <FinancialStatementsIndex /> },
              { path: 'income-statement', element: <IncomeStatementPage /> },
              { path: 'retained-earnings', element: <RetainedEarningsPage /> },
              { path: 'statement-of-cash-flow', element: <CashFlowPage /> },
              { path: 'statement-of-financial-position', element: <FinancialPositionPage /> },
            ],
          },
          {
            path: 'general-ledgers',
            children: [
              { index: true, element: <GeneralLedgersIndex /> },
              { path: 'permanent', element: <PermanentLedgerPage /> },
              { path: 'temporary', element: <TemporaryLedgerPage /> },
            ],
          },
          {
            path: 'journals',
            children: [
              { index: true, element: <JournalsIndex /> },
              { path: 'adjusting', element: <AdjustingJournalPage /> },
              { path: 'closing', element: <ClosingJournalPage /> },
              { path: 'general', element: <GeneralJournalPage /> },
            ],
          },
          {
            path: 'trial-balances',
            children: [
              { index: true, element: <TrialBalancesIndex /> },
              { path: 'adjusted', element: <AdjustedTrialBalancePage /> },
              { path: 'post-closing', element: <PostClosingTrialBalancePage /> },
              { path: 'unadjusted', element: <UnadjustedTrialBalancePage /> },
            ],
          },
        ],
      },
    ],
  },
];

const isFileProtocol = typeof window !== 'undefined' && window.location.protocol === 'file:';

export const router = isFileProtocol ? createHashRouter(routes) : createBrowserRouter(routes);
