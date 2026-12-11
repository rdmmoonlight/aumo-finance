'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { addAccountSchema } from '@/lib/validations/chart-of-accounts';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useMemo, type ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateAccount } from '../hooks/useCreateAccount';
import { ChartOfAccount } from '../types';
import { AddAccountFormFields } from './AddAccountFormFields';
import { DialogFormFooter } from './DialogFormFooter';

type AddSchemaType = ReturnType<typeof addAccountSchema>;

export function AddAccountModal({
  open,
  onOpenChange,
  accounts,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: ChartOfAccount[];
  onSuccess: (msg: string) => void;
}) {
  const schema = useMemo(() => addAccountSchema(accounts), [accounts]);
  const { isCreating, apiError, setApiError, createAccount } = useCreateAccount(onSuccess);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.input<AddSchemaType>, any, z.output<AddSchemaType>>({
    resolver: zodResolver(schema),
    defaultValues: { type: '', referenceNumber: 0, accountName: '', role: 'Default' },
  });

  const selectedType = watch('type');
  const handleClose = () => onOpenChange(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          setApiError(null);
          reset();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <Plus size={18} className="text-primary" /> Add New Account
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((values) =>
            createAccount(values, () => {
              handleClose();
              reset();
            })
          )}
          className="space-y-4"
        >
          {apiError && (
            <Alert variant="destructive" className="text-xs">
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
          <AddAccountFormFields
            register={register as ComponentProps<typeof AddAccountFormFields>['register']}
            setValue={setValue as ComponentProps<typeof AddAccountFormFields>['setValue']}
            selectedType={selectedType}
            errors={errors as ComponentProps<typeof AddAccountFormFields>['errors']}
          />
          <DialogFormFooter
            onCancel={handleClose}
            submitLabel="Save Account"
            loadingLabel="Saving..."
            isSubmitting={isCreating}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
