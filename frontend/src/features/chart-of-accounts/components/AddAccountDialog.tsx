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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { store } from "@/lib/store";
import { addAccountSchema } from "@/lib/validations/chart-of-accounts";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { chartOfAccountsApi } from "../api/chartOfAccountsApi";
import { ACCOUNT_RANGES, ACCOUNT_TYPES, ChartOfAccount } from "../types";
import { extractRtkErrorMessage } from "./rtk-error";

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
  const [isCreating, setIsCreating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const schema = useMemo(() => addAccountSchema(accounts), [accounts]);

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

  const onSubmit = async (values: z.output<AddSchemaType>) => {
    setApiError(null);
    setIsCreating(true);

    try {
      const result = await store.dispatch(
        chartOfAccountsApi.endpoints.createChartOfAccount.initiate({
          referenceNumber: Number(values.referenceNumber),
          accountName: values.accountName,
          type: values.type,
          role: values.role ?? "Default",
        }),
      );

      if ("error" in result) {
        throw new Error(
          extractRtkErrorMessage(result.error, "Failed to create account"),
        );
      }

      onSuccess(`Account '${values.accountName}' created`);
      onOpenChange(false);
      reset();
    } catch (err: unknown) {
      setApiError(extractRtkErrorMessage(err, "Failed to create account"));
    } finally {
      setIsCreating(false);
    }
  };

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
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {apiError && (
            <Alert variant="destructive" className="text-xs">
              <AlertDescription>{apiError}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label className="text-sm">Category</Label>
            <Select
              value={selectedType}
              onValueChange={(v) => {
                setValue("type", v, { shouldValidate: true });
                const startRef = ACCOUNT_RANGES[v]?.start || 0;
                setValue("referenceNumber", startRef, { shouldValidate: true });
              }}
            >
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="text-sm">
                {ACCOUNT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {ACCOUNT_RANGES[t]?.label ?? t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-xs text-red-500 font-medium">
                {errors.type.message as string}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Reference Number</Label>
            <Input
              type="number"
              {...register("referenceNumber", { valueAsNumber: true })}
              disabled={!selectedType}
              className="text-sm"
            />
            {errors.referenceNumber ? (
              <p className="text-xs text-red-500 font-medium">
                {errors.referenceNumber.message as string}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                {selectedType
                  ? `Valid: ${ACCOUNT_RANGES[selectedType]?.start}-${ACCOUNT_RANGES[selectedType]?.end}`
                  : "Select category first"}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Account Name</Label>
            <Input {...register("accountName")} className="text-sm" />
            {errors.accountName && (
              <p className="text-xs text-red-500 font-medium">
                {errors.accountName.message as string}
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
