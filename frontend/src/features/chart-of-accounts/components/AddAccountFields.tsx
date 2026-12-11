"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldErrors, UseFormRegister, UseFormSetValue } from "react-hook-form";
import { ACCOUNT_RANGES, ACCOUNT_TYPES } from "../types";
import { CreateAccountPayload } from "./useAddAccountMutation";

export function AddAccountFields({
  register,
  setValue,
  selectedType,
  errors,
}: {
  register: UseFormRegister<CreateAccountPayload>;
  setValue: UseFormSetValue<CreateAccountPayload>;
  selectedType: string;
  errors: FieldErrors<CreateAccountPayload>;
}) {
  const activeRange = selectedType ? ACCOUNT_RANGES[selectedType] : undefined;

  return (
    <>
      <div className="space-y-2">
        <Label className="text-sm">Category</Label>
        <Select
          value={selectedType}
          onValueChange={(v) => {
            setValue("type", v, { shouldValidate: true });
            setValue("referenceNumber", ACCOUNT_RANGES[v]?.start || 0, {
              shouldValidate: true,
            });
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
            {errors.type.message}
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
            {errors.referenceNumber.message}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {activeRange
              ? `Valid: ${activeRange.start}-${activeRange.end}`
              : "Select category first"}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-sm">Account Name</Label>
        <Input {...register("accountName")} className="text-sm" />
        {errors.accountName && (
          <p className="text-xs text-red-500 font-medium">
            {errors.accountName.message}
          </p>
        )}
      </div>
    </>
  );
}
