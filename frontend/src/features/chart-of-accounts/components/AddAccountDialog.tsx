"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { addAccountSchema } from "@/lib/validations/chart-of-accounts";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ChartOfAccount } from "../types";
import { AddAccountFields } from "./AddAccountFields";
import {
  CreateAccountPayload,
  useAddAccountMutation,
} from "./useAddAccountMutation";

type AddSchemaType = ReturnType<typeof addAccountSchema>;

export function AddAccountDialog({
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
  const { isCreating, apiError, setApiError, submitAccount } =
    useAddAccountMutation(onSuccess);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<z.input<AddSchemaType>, any, z.output<AddSchemaType>>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "",
      referenceNumber: 0,
      accountName: "",
      role: "Default",
    },
  });

  const selectedType = watch("type");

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
            submitAccount(values as CreateAccountPayload, () => {
              onOpenChange(false);
              reset();
            }),
          )}
          className="space-y-4"
        >
          {apiError && (
            <Alert variant="destructive" className="text-xs">
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
          <AddAccountFields
            register={register}
            setValue={setValue}
            selectedType={selectedType}
            errors={errors}
          />
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              className="text-sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isCreating}
              className="text-sm font-medium"
            >
              {isCreating ? "Saving..." : "Save Account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
