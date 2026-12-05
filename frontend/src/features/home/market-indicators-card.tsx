'use client';

import { Clock, LineChart, RotateCw, TrendingDown, TrendingUp } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMarketIndicators } from './use-market-indicators';

export function MarketIndicatorsCard() {
  const {
    marketData,
    lastUpdated,
    isLoading,
    isFetching,
    isError,
    handleRefresh,
  } = useMarketIndicators();

  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/80 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-xl font-bold text-amber-400">
          <LineChart size={18} /> Market Indicators
        </h3>

        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-emerald-500/20 bg-emerald-500/10 text-[11px] text-emerald-400"
          >
            LIVE
          </Badge>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleRefresh(true)}
            disabled={isFetching}
            className="h-7 w-7 rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            title="Refresh Indikator Pasar"
          >
            <RotateCw size={14} className={isFetching ? 'animate-spin text-amber-400' : ''} />
          </Button>
        </div>
      </div>

      {lastUpdated && (
        <div className="mb-3 flex items-center justify-end gap-1.5 text-[11px] text-white/50">
          <Clock size={12} />
          <span>Diperbarui: {lastUpdated} WIB</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {isLoading ? (
          <div className="col-span-2 py-4 text-center text-xs text-white/40">
            Memuat indikator pasar...
          </div>
        ) : isError ? (
          <div className="col-span-2 py-4 text-center text-xs text-rose-400">
            Gagal memuat indikator pasar dari server.
          </div>
        ) : marketData.length > 0 ? (
          marketData.map((item) => (
            <div
              key={item.symbol}
              className="flex min-h-[80px] flex-col justify-between rounded-lg border border-white/10 bg-black/40 p-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{item.symbol}</span>
                <Badge
                  className={`flex items-center border-0 px-1.5 py-0.5 text-[11px] ${
                    item.isUp
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-red-500/15 text-red-400'
                  }`}
                >
                  {item.isUp ? (
                    <TrendingUp size={12} className="mr-0.5" />
                  ) : (
                    <TrendingDown size={12} className="mr-0.5" />
                  )}
                  {item.change}
                </Badge>
              </div>
              <div className="mt-1 text-sm font-semibold text-white">{item.price}</div>
              <div className="text-xs text-white/50">{item.name}</div>
            </div>
          ))
        ) : (
          <div className="col-span-2 py-4 text-center text-xs text-white/40">
            Tidak ada data pasar tersedia.
          </div>
        )}
      </div>
    </div>
  );
}
