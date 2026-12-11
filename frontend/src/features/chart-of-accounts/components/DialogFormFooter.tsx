"use client";

import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

export function DialogFormFooter({
  onCancel,
  submitLabel,
  loadingLabel,
  isSubmitting,
}: {
  onCancel: () => void;
  submitLabel: string;
  loadingLabel: string;
  isSubmitting: boolean;
}) {
  return (
    <DialogFooter>
      <Button
        type="button"
        variant="ghost"
        className="text-sm"
        onClick={onCancel}
      >
        Cancel
      </Button>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="text-sm font-medium"
      >
        {isSubmitting ? loadingLabel : submitLabel}
      </Button>
    </DialogFooter>
  );
}
