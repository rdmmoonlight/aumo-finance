import type { PeriodItem } from "../types";

export const isPeriodClosed = (p: PeriodItem) =>
  p.isClosed ?? p.status === "Closed";

export const formatPeriodDate = (d?: string | Date | null) =>
  d ? new Date(d).toLocaleDateString() : "-";
