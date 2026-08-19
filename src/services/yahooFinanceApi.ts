import { MarketInstrument, CandleData, NewsItem } from '../types/market';
import { ALL_INSTRUMENTS, generateCandles } from '../data/marketData';

export async function fetchLiveQuotes(): Promise<MarketInstrument[]> {
  try {
    const res = await fetch('/api/markets/quotes');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      return ALL_INSTRUMENTS;
    }

    // Merge live quotes with rich default properties (sparklines, badge numbers, descriptions)
    return ALL_INSTRUMENTS.map((defaultItem) => {
      const liveMatch = data.find(
        (d: any) =>
          d.rawSymbol === defaultItem.symbol ||
          d.symbol.toLowerCase() === defaultItem.symbol.toLowerCase() ||
          (defaultItem.id === 'sp500' && d.rawSymbol === '^GSPC') ||
          (defaultItem.id === 'nasdaq' && d.rawSymbol === '^IXIC') ||
          (defaultItem.id === 'dow' && d.rawSymbol === '^DJI')
      );

      if (!liveMatch) return defaultItem;

      return {
        ...defaultItem,
        price: liveMatch.price ?? defaultItem.price,
        change: liveMatch.change ?? defaultItem.change,
        changePercent: liveMatch.changePercent ?? defaultItem.changePercent,
        high: liveMatch.high ?? defaultItem.high,
        low: liveMatch.low ?? defaultItem.low,
        open: liveMatch.open ?? defaultItem.open,
        prevClose: liveMatch.prevClose ?? defaultItem.prevClose,
        volume: liveMatch.volume && liveMatch.volume !== '—' ? liveMatch.volume : defaultItem.volume,
        marketCap: liveMatch.marketCap ?? defaultItem.marketCap,
        peRatio: liveMatch.peRatio ?? defaultItem.peRatio,
        week52High: liveMatch.week52High ?? defaultItem.week52High,
        week52Low: liveMatch.week52Low ?? defaultItem.week52Low,
        technicalRating: liveMatch.technicalRating ?? defaultItem.technicalRating,
      };
    });
  } catch (err) {
    console.warn('Using baseline data (Yahoo Finance live stream offline):', err);
    return ALL_INSTRUMENTS;
  }
}

export async function fetchLiveChart(symbol: string): Promise<{ candles: CandleData[]; sparkline: number[] } | null> {
  try {
    const res = await fetch(`/api/markets/chart/${encodeURIComponent(symbol)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn(`Chart fetch failed for ${symbol}:`, err);
    return null;
  }
}

export async function searchYahooFinance(query: string): Promise<any[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(`/api/markets/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('Yahoo Finance search failed:', err);
    return [];
  }
}

export async function fetchLiveNews(): Promise<NewsItem[]> {
  try {
    const res = await fetch('/api/markets/news');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) return data;
    return [];
  } catch (err) {
    console.warn('Live news fetch failed:', err);
    return [];
  }
}
