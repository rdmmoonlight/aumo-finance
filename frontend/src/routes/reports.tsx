import type { RouteObject } from 'react-router';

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

export const reportsRoutes: RouteObject = {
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
};
