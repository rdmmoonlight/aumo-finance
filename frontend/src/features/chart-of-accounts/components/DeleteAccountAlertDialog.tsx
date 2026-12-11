'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { store } from '@/lib/store';
import { useState } from 'react';
import { chartOfAccountsApi } from '../chartOfAccountsApi';
import { extractRtkErrorMessage } from '../rtk-error';
import { ChartOfAccount } from '../types';

export function DeleteAccountAlertDialog({
  account,
  onOpenChange,
  onSuccess,
  onError,
}: {
  account: ChartOfAccount | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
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
      onOpenChange(false);
    } catch (err: unknown) {
      onError(extractRtkErrorMessage(err, 'Failed to delete account'));
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={!!account} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-bold">Delete Account</AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-muted-foreground">
            Are you sure you want to delete &quot;{account?.accountName}&quot;? This action cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting} className="text-sm">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-sm font-medium"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
