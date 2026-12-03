"use client";

import { MONTH_NAMES } from "#/features/periods/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreatePeriodFormValues } from "@/lib/validations/period";
import { useFormContext } from "react-hook-form";

export function PeriodSelectionCard() {
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<CreatePeriodFormValues>();

  const month = watch("month");

  return (
    <Card className="bg-[#151519] border-white/[0.07]">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-white">
          Period
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm text-zinc-300">Month</Label>
          <Select
            value={month ? String(month) : ""}
            onValueChange={(v) =>
              setValue("month", Number(v), { shouldValidate: true })
            }
          >
            <SelectTrigger className="bg-[#0e0e10] border-white/10 text-white text-sm">
              <SelectValue placeholder="Pilih Bulan" />
            </SelectTrigger>
            <SelectContent className="bg-[#1e1e22] border-white/10 text-white text-sm">
              {MONTH_NAMES.map((n, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.month && (
            <p className="text-xs text-red-500">{errors.month.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm text-zinc-300">Year</Label>
          <Input
            type="number"
            {...register("year", { valueAsNumber: true })}
            className="bg-[#0e0e10] border-white/10 text-white text-sm"
          />
          {errors.year && (
            <p className="text-xs text-red-500">{errors.year.message}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
