"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetGeneralLedgerPermanentQuery } from "@/features/reports/api/reportsApi";
import { useFormContext } from "react-hook-form";

interface ExistingPermanentAccountsFieldsProps {
  openInfo: any;
}

export function ExistingPermanentAccountsFields({
  openInfo,
}: ExistingPermanentAccountsFieldsProps) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const { data: glData, isLoading: isLoadingGL } =
    useGetGeneralLedgerPermanentQuery();

  const fields = [
    {
      key: "cashAccountId",
      label: "Cash Account",
      ph: "Pilih Akun Kas",
      opts: openInfo?.availableCashAndBankAccounts,
    },
    {
      key: "bankAccountId",
      label: "Bank Account",
      ph: "Pilih Akun Bank",
      opts: openInfo?.availableCashAndBankAccounts,
    },
    {
      key: "retainedId",
      label: "Retained Earnings",
      ph: "Pilih Retained Earnings",
      opts: openInfo?.availableRetainedEarningsAccounts,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {fields.map((f) => {
        const rawValue = watch(f.key);
        const selectedIdStr =
          rawValue !== undefined && rawValue !== null && rawValue !== ""
            ? String(rawValue)
            : "";

        const glAccount = glData?.accounts?.find(
          (acc: any) => String(acc.accountId ?? acc.id) === selectedIdStr,
        );

        const fallbackAccount = f.opts?.find(
          (a: any) => String(a.id) === selectedIdStr,
        );

        const balanceValue =
          glAccount?.endingBalance ??
          glAccount?.balance ??
          glAccount?.currentBalance ??
          fallbackAccount?.balance;

        return (
          <div key={f.key} className="space-y-1.5">
            <Label className="text-sm text-zinc-300">{f.label}</Label>
            <Select
              value={selectedIdStr}
              onValueChange={(v) =>
                setValue(f.key, v, { shouldValidate: true, shouldDirty: true })
              }
            >
              <SelectTrigger className="bg-[#0e0e10] border-white/10 text-white text-sm">
                <SelectValue placeholder={f.ph} />
              </SelectTrigger>
              <SelectContent className="bg-[#1e1e22] border-white/10 text-white text-sm">
                {f.opts?.map((a: any) => {
                  const label =
                    a.displayLabel ||
                    (a.code && a.name
                      ? `${a.code} - ${a.name}`
                      : a.name || a.accountName);
                  return (
                    <SelectItem key={a.id} value={String(a.id)}>
                      {label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            {isLoadingGL && selectedIdStr && (
              <p className="text-xs text-zinc-500 mt-1">
                Memuat saldo akhir...
              </p>
            )}

            {!isLoadingGL &&
              selectedIdStr &&
              balanceValue !== undefined &&
              balanceValue !== null && (
                <p className="text-xs text-emerald-400 font-mono mt-1 font-semibold">
                  Ending Balance: Rp{" "}
                  {Number(balanceValue).toLocaleString("id-ID")}
                </p>
              )}

            {(errors as any)[f.key] && (
              <p className="text-xs text-red-500">
                {(errors as any)[f.key].message}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
