"use client";

import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import type {
  GetPeriodColumnsProps,
  PeriodItem,
  PeriodListProps,
  PeriodsTableProps,
} from "../types";
import { PeriodsListCard } from "./periods-list-card";

export function PeriodList({
  selectedPeriod,
  isClearing,
  onClearSelection,
  onOpenCreateView,
  periods,
  ...rest
}: PeriodListProps & Partial<PeriodsTableProps> & { periods?: PeriodItem[] }) {
  if (!periods) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-white">Periods</h2>
          <div className="flex gap-2">
            {selectedPeriod && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearSelection}
                disabled={isClearing}
              >
                Clear Selection
              </Button>
            )}
            <Button size="sm" onClick={onOpenCreateView}>
              <PlusCircle size={16} className="mr-1.5" /> New Period
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PeriodsListCard
      periods={periods}
      selectedPeriod={selectedPeriod}
      isClearing={isClearing}
      onClearSelection={onClearSelection}
      onOpenCreateView={onOpenCreateView}
      {...rest}
    />
  );
}

export const getPeriodColumns = (_props: GetPeriodColumnsProps) => [] as const;
