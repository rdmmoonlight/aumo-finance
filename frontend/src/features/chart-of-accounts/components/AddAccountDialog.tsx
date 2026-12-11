"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { ChartOfAccount } from "../types";
import { AddAccountFormFields } from "./AddAccountFormFields";
import { useAddAccountForm } from "./useAddAccountForm";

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
  const {
    register,
    errors,
    selectedType,
    isCreating,
    apiError,
    handleTypeChange,
    onSubmit,
    resetFormState,
  } = useAddAccountForm({
    accounts,
    onSuccess,
    onClose: () => onOpenChange(false),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          resetFormState();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold">
            <Plus size={18} className="text-primary" /> Add New Account
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <AddAccountFormFields
            register={register}
            errors={errors}
            selectedType={selectedType}
            apiError={apiError}
            onTypeChange={handleTypeChange}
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
