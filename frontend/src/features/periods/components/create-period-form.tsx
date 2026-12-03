"use client";

import { CreatePeriodHeader } from "./CreatePeriodHeader";
import { PeriodSelectionCard } from "./PeriodSelectionCard";
import { PermanentAccountsSetupCard } from "./PermanentAccountsSetupCard";
import type { CreatePeriodFormProps } from "#/features/periods/types";
import { Button } from "@/components/ui/button";
import {
  createPeriodSchema,
  type CreatePeriodFormValues,
  type CreatePeriodOutputValues,
} from "@/lib/validations/period";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { FormProvider, useForm } from "react-hook-form";

export function CreatePeriodForm({
  openInfo,
  isLoadingOpenInfo,
  isCreating,
  isLoading,
  initialValues,
  defaultValues,
  onSubmit,
  onCancel,
}: CreatePeriodFormProps) {
  const mergedDefaults = useMemo(
    () => ({
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      setupMode: (openInfo?.hasExistingPermanentAccounts
        ? "LoadExisting"
        : "CreateNew") as CreatePeriodFormValues["setupMode"],
      cashAccountId: "",
      bankAccountId: "",
      retainedId: "",
      cashAccountCode: "",
      cashAccountName: "",
      cashBalance: "",
      bankAccountCode: "",
      bankAccountName: "",
      bankBalance: "",
      retainedCode: "",
      retainedName: "",
      ...defaultValues,
      ...initialValues,
    }),
    [openInfo, defaultValues, initialValues],
  );

  const methods = useForm<
    CreatePeriodFormValues,
    any,
    CreatePeriodOutputValues
  >({
    resolver: zodResolver(createPeriodSchema),
    defaultValues: mergedDefaults,
  });

  useEffect(() => {
    if (openInfo) {
      if (openInfo.hasExistingPermanentAccounts) {
        methods.setValue("setupMode", "LoadExisting", { shouldValidate: true });
      } else {
        methods.setValue("setupMode", "CreateNew", { shouldValidate: true });
      }
    }
  }, [openInfo, methods]);

  const submitting = isCreating || isLoading;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <CreatePeriodHeader onCancel={onCancel} />
      <FormProvider {...methods}>
        <form
          onSubmit={methods.handleSubmit(onSubmit as any)}
          className="space-y-6"
        >
          <PeriodSelectionCard />
          <PermanentAccountsSetupCard
            openInfo={openInfo}
            isLoadingOpenInfo={isLoadingOpenInfo}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="bg-transparent border-white/10 text-sm text-zinc-300 hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-white text-black text-sm font-medium hover:bg-zinc-200"
            >
              {submitting ? "Creating..." : "Submit Period"}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}
