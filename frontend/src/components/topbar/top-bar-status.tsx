'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Database, RefreshCw } from 'lucide-react';
import { PeriodItem, useGetPeriodsQuery } from '@/features/periods/api/periodsApi';
import { useGetHealthQuery } from '@/lib/commonApi';

interface TopBarStatusProps {
  isAuthenticated: boolean;
}

export function TopBarStatus({ isAuthenticated }: TopBarStatusProps) {
  const { data: rawPeriodsData, isLoading: isPeriodLoading } = useGetPeriodsQuery(undefined, {
    skip: !isAuthenticated,
  });

  const {
    data: healthData,
    isLoading: isHealthLoading,
    isFetching: isHealthFetching,
    isError: isHealthError,
    refetch: refetchHealth,
  } = useGetHealthQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 30000,
  });

  const dbStatus = isHealthError
    ? 'offline'
    : isHealthLoading
      ? 'connecting'
      : healthData
        ? 'online'
        : 'offline';

  const periods: PeriodItem[] = Array.isArray(rawPeriodsData)
    ? rawPeriodsData
    : (rawPeriodsData as any)?.items || (rawPeriodsData as any)?.periods || [];

  const selectedPeriod = periods.find((p) => p.isSelected);

  return (
    <div className="flex items-center gap-4 text-muted-foreground">
      {selectedPeriod ? (
        <Badge
          variant="outline"
          className={`gap-1.5 font-medium text-xs ${
            selectedPeriod.isClosed
              ? 'border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10'
              : 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              selectedPeriod.isClosed ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
            }`}
          />
          Periode: {selectedPeriod.periodName}
          {selectedPeriod.isClosed ? ' (Closed)' : ' (Aktif)'}
        </Badge>
      ) : (
        <Badge variant="outline" className="gap-1.5 font-medium text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          {isPeriodLoading ? 'Memuat periode...' : 'Belum Ada Periode Dipilih'}
        </Badge>
      )}

      <Separator orientation="vertical" className="h-3" />

      <div className="flex items-center gap-2 text-xs">
        <Database className="h-3.5 w-3.5 text-muted-foreground" />

        {dbStatus === 'online' && (
          <Badge
            variant="outline"
            className="gap-1.5 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 font-medium text-xs"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            DB: Connected
          </Badge>
        )}

        {dbStatus === 'connecting' && (
          <Badge
            variant="outline"
            className="gap-1.5 border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10 font-medium text-xs"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping" />
            DB: Connecting...
          </Badge>
        )}

        {dbStatus === 'offline' && (
          <div className="flex items-center gap-1.5">
            <Badge variant="destructive" className="gap-1.5 font-medium text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-destructive-foreground" />
              DB: Disconnected
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => refetchHealth()}
              disabled={isHealthFetching}
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              title="Coba hubungkan ulang"
            >
              <RefreshCw className={`h-3 w-3 ${isHealthFetching ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
