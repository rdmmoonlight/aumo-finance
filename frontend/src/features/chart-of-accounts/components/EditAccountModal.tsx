'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { editAccountSchema } from '@/lib/validations/chart-of-accounts';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useUpdateAccount } from '../hooks/useUpdateAccount';
import { ChartOfAccount } from '../types';
import { DialogFormFooter } from './DialogFormFooter';
import { EditAccountFormFields } from './EditAccountFormFields';

type EditSchemaType = typeof editAccountSchema;

export function EditAccountModal({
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
  const { isUpdating, apiError, updateAccount } = useUpdateAccount(onSuccess);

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

  const handleClose = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Edit Account</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((values) => updateAccount(values, handleClose))}
          className="space-y-4"
        >
          {apiError && (
            <Alert variant="destructive" className="text-xs">
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
          <EditAccountFormFields
            register={register as Parameters<typeof EditAccountFormFields>[0]['register']}
            errors={errors as Parameters<typeof EditAccountFormFields>[0]['errors']}
          />
          <DialogFormFooter
            onCancel={handleClose}
            submitLabel="Update"
            loadingLabel="Updating..."
            isSubmitting={isUpdating}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
