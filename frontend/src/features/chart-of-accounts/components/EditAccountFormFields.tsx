"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldErrors, UseFormRegister } from "react-hook-form";

export interface EditAccountFormValues {
  id: number;
  accountName: string;
  referenceNumber: number;
  type: string;
  role?: string;
  isActive?: boolean;
}

export function EditAccountFormFields({
  register,
  errors,
}: {
  register: UseFormRegister<EditAccountFormValues>;
  errors: FieldErrors<EditAccountFormValues>;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label className="text-sm">Name</Label>
        <Input {...register("accountName")} className="text-sm" />
        {errors.accountName && (
          <p className="text-xs text-red-500 font-medium">
            {errors.accountName.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Ref Number</Label>
        <Input
          type="number"
          {...register("referenceNumber", { valueAsNumber: true })}
          className="text-sm"
        />
        {errors.referenceNumber && (
          <p className="text-xs text-red-500 font-medium">
            {errors.referenceNumber.message}
          </p>
        )}
      </div>
    </>
  );
}
