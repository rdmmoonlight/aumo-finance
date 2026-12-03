"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarPlus } from "lucide-react";

interface CreatePeriodHeaderProps {
  onCancel?: () => void;
}

export function CreatePeriodHeader({ onCancel }: CreatePeriodHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2 text-white">
          <CalendarPlus size={22} /> Open New Period
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Start monthly cycle. Opening balance posted on day 1.
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onCancel}
        className="gap-1.5 bg-transparent border-white/10 text-xs text-zinc-300 hover:bg-white/10"
      >
        <ArrowLeft size={14} /> Back
      </Button>
    </div>
  );
}
