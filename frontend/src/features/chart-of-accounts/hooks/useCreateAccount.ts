"use client";

import { store } from "@/lib/store";
import { useState } from "react";
import { chartOfAccountsApi } from "../api/chartOfAccountsApi";
import { AddAccountFormValues } from "./AddAccountFormFields";
import { extractRtkErrorMessage } from "./rtk-error";

export function useCreateAccount(onSuccess: (msg: string) => void) {
  const [isCreating, setIsCreating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const createAccount = async (
    values: AddAccountFormValues,
    afterSuccess: () => void,
  ) => {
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
      afterSuccess();
    } catch (err: unknown) {
      setApiError(extractRtkErrorMessage(err, "Failed to create account"));
    } finally {
      setIsCreating(false);
    }
  };

  return { isCreating, apiError, setApiError, createAccount };
}
