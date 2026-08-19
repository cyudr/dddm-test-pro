export type MarketCategory =
  | 'us-stocks'
  | 'world-stocks'
  | 'crypto'
  | 'futures'
  | 'forex'
  | 'bonds-gov'
  | 'bonds-corp'
  | 'etfs'
  | 'economy';

export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketInstrument {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  volume: string;
  marketCap?: string;
  peRatio?: number;
  yield?: string;
  week52High: number;
  week52Low: number;
  technicalRating: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
  technicalScores?: {
    summary: 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';
    oscillators: { buy: number; neutral: number; sell: number; rating: string };
    movingAverages: { buy: number; neutral: number; sell: number; rating: string };
  };
  badgeNumber?: string;
  badgeColor?: string;
  sparkline: number[];
  historicalData: {
    '1D': number[];
    '5D': number[];
    '1M': number[];
    '1Y': number[];
    'ALL': number[];
  };
  candles?: CandleData[];
  sector?: string;
  country?: string;
  description?: string;
}

export interface RegionOption {
  id: string;
  name: string;
  flag: string;
  indicesCount: number;
}

export interface Position {
  id: string;
  symbol: string;
  name: string;
  type: 'BUY' | 'SELL';
  shares: number;
  entryPrice: number;
  currentPrice: number;
  totalCost: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  timestamp: string;
}

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  condition: 'ABOVE' | 'BELOW';
  createdAt: string;
  triggered: boolean;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  time: string;
  category: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  url?: string;
  relatedSymbols: string[];
}

export interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  countryCode: string;
  event: string;
  impact: 'High' | 'Medium' | 'Low';
  actual?: string;
  forecast: string;
  previous: string;
}

