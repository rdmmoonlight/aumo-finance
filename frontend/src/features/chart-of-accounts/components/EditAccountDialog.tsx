'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { store } from '@/lib/store';
import { editAccountSchema } from '@/lib/validations/chart-of-accounts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { chartOfAccountsApi } from '../chartOfAccountsApi';
import { extractRtkErrorMessage } from '../rtk-error';
import { ChartOfAccount } from '../types';

type EditSchemaType = typeof editAccountSchema;

export function EditAccountDialog({
  open,
  onOpenChange,
  account,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  account: ChartOfAccount;
  onSuccess: (msg: string) => void;
}) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<EditSchemaType>, any, z.output<EditSchemaType>>({
    resolver: zodResolver(editAccountSchema),
    defaultValues: {
      id: Number(account.id),
      accountName: account.accountName,
      referenceNumber: Number(account.referenceNumber),
      type: account.type,
      role: account.role ?? 'Default',
      isActive: account.isActive ?? true,
    },
  });

  useEffect(() => {
    reset({
      id: Number(account.id),
      accountName: account.accountName,
      referenceNumber: Number(account.referenceNumber),
      type: account.type,
      role: account.role ?? 'Default',
      isActive: account.isActive ?? true,
    });
  }, [account, reset]);

  const onSubmit = async (values: z.output<EditSchemaType>) => {
    setApiError(null);
    setIsUpdating(true);
    try {
      const result = await store.dispatch(
        chartOfAccountsApi.endpoints.updateChartOfAccount.initiate({
          id: values.id,
          updateAccountRequest: {
            referenceNumber: Number(values.referenceNumber),
            accountName: values.accountName,
            type: values.type,
            role: values.role ?? 'Default',
            isActive: values.isActive ?? true,
          },
        })
      );
      if ('error' in result) {
        throw new Error(extractRtkErrorMessage(result.error, 'Failed to update account'));
      }
      onSuccess(`Account '${values.accountName}' updated`);
      onOpenChange(false);
    } catch (err: unknown) {
      setApiError(extractRtkErrorMessage(err, 'Failed to update account'));
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Edit Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {apiError && (
            <Alert variant="destructive" className="text-xs">
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label className="text-sm">Name</Label>
            <Input {...register('accountName')} className="text-sm" />
            {errors.accountName && (
              <p className="text-xs text-red-500 font-medium">
                {errors.accountName.message as string}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label className="text-sm">Ref Number</Label>
            <Input
              type="number"
              {...register('referenceNumber', { valueAsNumber: true })}
              className="text-sm"
            />
            {errors.referenceNumber && (
              <p className="text-xs text-red-500 font-medium">
                {errors.referenceNumber.message as string}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="text-sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isUpdating} className="text-sm font-medium">
              {isUpdating ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
