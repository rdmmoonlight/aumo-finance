'use client';

import { store } from '@/lib/store';
import { useState } from 'react';
import { chartOfAccountsApi } from '../chartOfAccountsApi';
import { extractRtkErrorMessage } from '../rtk-error';
import { ChartOfAccount } from '../types';

export function useDeleteAccount({
  onSuccess,
  onError,
}: {
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const deleteAccount = async (account: ChartOfAccount | null, onSettled: () => void) => {
    if (!account) return;
    setIsDeleting(true);
    try {
      const result = await store.dispatch(
        chartOfAccountsApi.endpoints.deleteChartOfAccount.initiate({
          id: Number(account.id),
        })
      );
      if ('error' in result) {
        throw new Error(extractRtkErrorMessage(result.error, 'Failed to delete account'));
      }
      onSuccess(`Deleted '${account.accountName}'`);
      onSettled();
    } catch (err: unknown) {
      onError(extractRtkErrorMessage(err, 'Failed to delete account'));
      onSettled();
    } finally {
      setIsDeleting(false);
    }
  };

  return { isDeleting, deleteAccount };
}
