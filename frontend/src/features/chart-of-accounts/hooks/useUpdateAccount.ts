"use client";

import { store } from "@/lib/store";
import { useState } from "react";
import { chartOfAccountsApi } from "../api/chartOfAccountsApi";
import { EditAccountFormValues } from "./EditAccountFormFields";
import { extractRtkErrorMessage } from "./rtk-error";

export function useUpdateAccount(onSuccess: (msg: string) => void) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const updateAccount = async (
    values: EditAccountFormValues,
    afterSuccess: () => void,
  ) => {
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
            role: values.role ?? "Default",
            isActive: values.isActive ?? true,
          },
        }),
      );
      if ("error" in result) {
        throw new Error(
          extractRtkErrorMessage(result.error, "Failed to update account"),
        );
      }
      onSuccess(`Account '${values.accountName}' updated`);
      afterSuccess();
    } catch (err: unknown) {
      setApiError(extractRtkErrorMessage(err, "Failed to update account"));
    } finally {
      setIsUpdating(false);
    }
  };

  return { isUpdating, apiError, updateAccount };
}
