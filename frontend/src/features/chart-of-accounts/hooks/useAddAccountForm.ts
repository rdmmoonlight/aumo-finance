"use client";

import { store } from "@/lib/store";
import { addAccountSchema } from "@/lib/validations/chart-of-accounts";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { chartOfAccountsApi } from "../api/chartOfAccountsApi";
import { ACCOUNT_RANGES, ChartOfAccount } from "../types";
import { extractRtkErrorMessage } from "./rtk-error";

type AddSchemaType = ReturnType<typeof addAccountSchema>;

export function useAddAccountForm({
  accounts,
  onSuccess,
  onClose,
}: {
  accounts: ChartOfAccount[];
  onSuccess: (msg: string) => void;
  onClose: () => void;
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const schema = useMemo(() => addAccountSchema(accounts), [accounts]);

  const form = useForm<z.input<AddSchemaType>, any, z.output<AddSchemaType>>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: "",
      referenceNumber: 0,
      accountName: "",
      role: "Default",
    },
  });

  const selectedType = form.watch("type");

  const handleTypeChange = (value: string) => {
    form.setValue("type", value, { shouldValidate: true });
    const startRef = ACCOUNT_RANGES[value]?.start || 0;
    form.setValue("referenceNumber", startRef, { shouldValidate: true });
  };

  const resetFormState = () => {
    setApiError(null);
    form.reset();
  };

  const onSubmit = form.handleSubmit(async (values) => {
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
      onClose();
      form.reset();
    } catch (err: unknown) {
      setApiError(extractRtkErrorMessage(err, "Failed to create account"));
    } finally {
      setIsCreating(false);
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    selectedType,
    isCreating,
    apiError,
    handleTypeChange,
    onSubmit,
    resetFormState,
  };
}
