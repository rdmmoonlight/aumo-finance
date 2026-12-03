"use client";

import { ExistingPermanentAccountsFields } from "./ExistingPermanentAccountsFields";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, PlusCircle, RefreshCw } from "lucide-react";
import { useFormContext } from "react-hook-form";

function NewPermanentAccountsFields() {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const Field = ({ name, label }: { name: string; label: string }) => (
    <div className="space-y-1.5">
      <Label className="text-sm text-zinc-300">{label}</Label>
      <Input
        {...register(name)}
        className="bg-[#0e0e10] border-white/10 text-white text-sm"
      />
      {(errors as any)[name] && (
        <p className="text-xs text-red-500">{(errors as any)[name].message}</p>
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field name="cashAccountCode" label="Cash Code" />
        <Field name="cashAccountName" label="Cash Name" />
        <div className="space-y-1.5">
          <Label className="text-sm text-zinc-300">Cash Balance</Label>
          <Input
            type="number"
            {...register("cashBalance", {
              setValueAs: (v) => (v === "" ? "" : Number(v)),
            })}
            className="bg-[#0e0e10] border-white/10 text-white text-sm"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field name="bankAccountCode" label="Bank Code" />
        <Field name="bankAccountName" label="Bank Name" />
        <div className="space-y-1.5">
          <Label className="text-sm text-zinc-300">Bank Balance</Label>
          <Input
            type="number"
            {...register("bankBalance", {
              setValueAs: (v) => (v === "" ? "" : Number(v)),
            })}
            className="bg-[#0e0e10] border-white/10 text-white text-sm"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field name="retainedCode" label="Retained Code" />
        <Field name="retainedName" label="Retained Name" />
      </div>
    </div>
  );
}

interface PermanentAccountsSetupCardProps {
  openInfo: any;
  isLoadingOpenInfo?: boolean;
}

export function PermanentAccountsSetupCard({
  openInfo,
  isLoadingOpenInfo,
}: PermanentAccountsSetupCardProps) {
  const { watch, setValue } = useFormContext();
  const setupMode = watch("setupMode") || "CreateNew";
  const hasExisting = Boolean(openInfo?.hasExistingPermanentAccounts);

  return (
    <Card className="bg-[#151519] border-white/[0.07]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-white">
          Permanent Accounts Setup
        </CardTitle>
        <CardDescription className="text-xs text-zinc-500">
          Choose existing or create new
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoadingOpenInfo ? (
          <div className="text-center py-4 text-xs text-zinc-500">
            <Loader2 className="animate-spin inline mr-1" size={14} /> Memuat
            informasi akun...
          </div>
        ) : (
          <>
            <RadioGroup
              value={String(setupMode)}
              onValueChange={(v) =>
                setValue("setupMode", v, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              className="flex gap-4"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value="LoadExisting"
                  id="load"
                  disabled={!hasExisting}
                  className="border-white/20 text-white data-[state=checked]:border-white"
                />
                <Label
                  htmlFor="load"
                  className={`flex items-center gap-1 text-xs ${
                    !hasExisting
                      ? "text-zinc-600 cursor-not-allowed"
                      : "text-zinc-300 cursor-pointer"
                  }`}
                >
                  <RefreshCw size={12} /> Use Existing
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem
                  value="CreateNew"
                  id="create"
                  className="border-white/20 text-white data-[state=checked]:border-white"
                />
                <Label
                  htmlFor="create"
                  className="flex items-center gap-1 text-xs text-zinc-300 cursor-pointer"
                >
                  <PlusCircle size={12} /> Register New
                </Label>
              </div>
            </RadioGroup>
            {setupMode === "LoadExisting" ? (
              <ExistingPermanentAccountsFields openInfo={openInfo} />
            ) : (
              <NewPermanentAccountsFields />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
