'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { homeApi } from '../home/api/homeApi';
import { normalizeMarketItems } from './market-indicators.utils';

function formatCurrentTimeWib(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function useMarketIndicators() {
  const [lastUpdated, setLastUpdated] = useState<string>('');

  const {
    data: rawResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = homeApi.useGetMarketIndicatorsQuery();

  useEffect(() => {
    if (rawResponse) {
      setLastUpdated(formatCurrentTimeWib());
    }
  }, [rawResponse]);

  const handleRefresh = useCallback(
    async (isManualRefresh = false) => {
      try {
        const result = await refetch();

        if (result.isError) {
          toast.error('Gagal memperbarui indikator pasar');
        } else {
          setLastUpdated(formatCurrentTimeWib());
          if (isManualRefresh) {
            toast.success('Indikator pasar berhasil diperbarui');
          }
        }
      } catch {
        toast.error('Terjadi kesalahan saat memuat indikator pasar');
      }
    },
    [refetch]
  );

  const marketData = useMemo(() => normalizeMarketItems(rawResponse), [rawResponse]);

  return {
    marketData,
    lastUpdated,
    isLoading,
    isFetching,
    isError,
    handleRefresh,
  };
}
