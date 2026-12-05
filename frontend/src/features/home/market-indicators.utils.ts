export interface MarketItem {
  symbol: string;
  name: string;
  price: string;
  change: string;
  isUp: boolean;
}

export function extractRawMarketItems(res: unknown): Record<string, unknown>[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (typeof res === 'object') {
    const obj = res as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data;
    if (Array.isArray(obj.items)) return obj.items;
    if (Array.isArray(obj.result)) return obj.result;
    if (Array.isArray(obj.rates)) return obj.rates;
    return [obj];
  }
  return [];
}

export function normalizeMarketItems(rawResponse: unknown): MarketItem[] {
  const rawList = extractRawMarketItems(rawResponse);

  return rawList.map((item) => {
    const symbol = String(item.symbol ?? item.Symbol ?? item.code ?? item.currency ?? 'N/A');
    const name = String(item.name ?? item.Name ?? item.description ?? item.pair ?? '');
    const rawPrice = item.price ?? item.Price ?? item.value ?? item.rate ?? 0;
    const rawChange = item.change ?? item.Change ?? item.changePercent ?? 0;
    const isUp = Boolean(item.isUp ?? item.IsUp ?? Number(rawChange) >= 0);

    const numericPrice = Number(rawPrice);
    const isCurrency = symbol.includes('/IDR');
    const formattedPrice = Number.isFinite(numericPrice)
      ? isCurrency
        ? `Rp ${Math.round(numericPrice).toLocaleString('id-ID')}`
        : numericPrice.toLocaleString('id-ID', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
      : String(rawPrice);

    const numericChange = Number(rawChange);
    const formattedChange = Number.isFinite(numericChange)
      ? `${numericChange >= 0 ? '+' : ''}${numericChange.toFixed(2)}%`
      : String(rawChange);

    return {
      symbol,
      name,
      price: formattedPrice,
      change: formattedChange,
      isUp,
    };
  });
}
