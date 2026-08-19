import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import YahooFinance from 'yahoo-finance2';

// Suppress notices from yahoo-finance2
const yf = new (YahooFinance as any)();
try {
  yf.suppressNotices(['yahooSurvey']);
} catch {
  // ignore
}

// In-memory cache for batch quotes and charts to ensure lightning-fast performance
const cache: {
  quotes: { data: any; timestamp: number } | null;
  history: Record<string, { data: any; timestamp: number }>;
  news: { data: any; timestamp: number } | null;
} = {
  quotes: null,
  history: {},
  news: null,
};

const CACHE_TTL_QUOTES = 10000; // 10 seconds
const CACHE_TTL_HISTORY = 60000; // 1 minute
const CACHE_TTL_NEWS = 120000; // 2 minutes

// Default core symbols list covering all TradingView market categories
const CORE_SYMBOLS = [
  // Indices
  '^GSPC', '^IXIC', '^DJI', '^RUT', '^VIX', '^FTSE', '^N225', '^GDAXI',
  // US Stocks
  'NVDA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'TSLA', 'AMD', 'INTC', 'SNDK', 'BRK-B', 'LLY', 'AVGO', 'JPM', 'V', 'WMT', 'NFLX', 'PLTR',
  // World Stocks
  'TSM', 'ASML', 'SAP', 'BABA', 'NVO', 'SHEL', 'TM', 'AZN', 'BNDX',
  // Crypto
  'BTC-USD', 'ETH-USD', 'SOL-USD', 'BNB-USD', 'XRP-USD', 'DOGE-USD', 'ADA-USD', 'AVAX-USD',
  // Futures & Commodities
  'CL=F', 'GC=F', 'SI=F', 'NG=F', 'ES=F', 'NQ=F', 'YM=F', 'ZC=F',
  // Forex
  'EURUSD=X', 'GBPUSD=X', 'USDJPY=X', 'AUDUSD=X', 'USDCAD=X', 'USDCHF=X',
  // Bonds & Rates
  '^TNX', '^TYX', '^IRX', 'TLT', 'IEF', 'SHY',
  // ETFs
  'SPY', 'QQQ', 'VOO', 'DIA', 'IWM', 'SMH', 'XLF', 'XLE', 'GLD', 'ARKK'
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API 1: Batch quotes for all core tickers from Yahoo Finance
  app.get('/api/markets/quotes', async (req, res) => {
    const now = Date.now();
    if (cache.quotes && now - cache.quotes.timestamp < CACHE_TTL_QUOTES) {
      return res.json(cache.quotes.data);
    }

    try {
      const symbolsToFetch = req.query.symbols
        ? (req.query.symbols as string).split(',').map((s) => s.trim().toUpperCase())
        : CORE_SYMBOLS;

      const results = await yf.quote(symbolsToFetch);
      const quotesArray = Array.isArray(results) ? results : [results];

      // Format clean response
      const formatted = quotesArray.map((q: any) => {
        const symbol = q.symbol || '';
        const price = q.regularMarketPrice ?? q.postMarketPrice ?? q.price ?? 0;
        const change = q.regularMarketChange ?? 0;
        const changePercent = q.regularMarketChangePercent ?? 0;
        const prevClose = q.regularMarketPreviousClose ?? (price - change);
        const high = q.regularMarketDayHigh ?? price;
        const low = q.regularMarketDayLow ?? price;
        const open = q.regularMarketOpen ?? prevClose;
        const volume = q.regularMarketVolume
          ? q.regularMarketVolume > 1e9
            ? `${(q.regularMarketVolume / 1e9).toFixed(2)}B`
            : q.regularMarketVolume > 1e6
            ? `${(q.regularMarketVolume / 1e6).toFixed(1)}M`
            : `${(q.regularMarketVolume / 1e3).toFixed(0)}K`
          : '—';

        const marketCap = q.marketCap
          ? q.marketCap > 1e12
            ? `$${(q.marketCap / 1e12).toFixed(2)}T`
            : q.marketCap > 1e9
            ? `$${(q.marketCap / 1e9).toFixed(2)}B`
            : `$${(q.marketCap / 1e6).toFixed(1)}M`
          : undefined;

        // Categorization
        let category = 'us-stocks';
        let displaySymbol = symbol;

        if (symbol.startsWith('^')) {
          category = 'us-stocks';
          if (symbol === '^GSPC') displaySymbol = 'S&P 500';
          else if (symbol === '^IXIC') displaySymbol = 'Nasdaq 100';
          else if (symbol === '^DJI') displaySymbol = 'Dow 30';
          else if (symbol === '^TNX') category = 'bonds-gov';
        } else if (symbol.includes('-USD')) {
          category = 'crypto';
          displaySymbol = symbol.replace('-USD', '');
        } else if (symbol.endsWith('=X')) {
          category = 'forex';
          displaySymbol = symbol.replace('=X', '').replace('USD', '/USD');
        } else if (symbol.endsWith('=F')) {
          category = 'futures';
        } else if (['SPY', 'QQQ', 'VOO', 'DIA', 'IWM', 'SMH', 'XLF', 'XLE', 'GLD', 'ARKK', 'TLT'].includes(symbol)) {
          category = 'etfs';
        } else if (['TSM', 'ASML', 'SAP', 'BABA', 'NVO', 'SHEL', 'TM', 'AZN'].includes(symbol)) {
          category = 'world-stocks';
        }

        return {
          id: symbol.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          rawSymbol: symbol,
          symbol: displaySymbol,
          name: q.shortName || q.longName || symbol,
          category,
          price: Number(price.toFixed(price < 5 ? 4 : 2)),
          change: Number(change.toFixed(price < 5 ? 4 : 2)),
          changePercent: Number(changePercent.toFixed(2)),
          high: Number(high.toFixed(price < 5 ? 4 : 2)),
          low: Number(low.toFixed(price < 5 ? 4 : 2)),
          open: Number(open.toFixed(price < 5 ? 4 : 2)),
          prevClose: Number(prevClose.toFixed(price < 5 ? 4 : 2)),
          volume,
          marketCap,
          peRatio: q.trailingPE ? Number(q.trailingPE.toFixed(1)) : undefined,
          week52High: q.fiftyTwoWeekHigh ?? (price * 1.2),
          week52Low: q.fiftyTwoWeekLow ?? (price * 0.8),
          currency: q.currency || 'USD',
          exchange: q.fullExchangeName || q.exchange || 'US',
          technicalRating:
            changePercent > 2 ? 'Strong Buy' : changePercent > 0.5 ? 'Buy' : changePercent < -2 ? 'Strong Sell' : changePercent < -0.5 ? 'Sell' : 'Neutral',
          updatedAt: new Date().toISOString(),
        };
      });

      cache.quotes = { data: formatted, timestamp: now };
      res.json(formatted);
    } catch (err: any) {
      console.error('Error fetching Yahoo Finance quotes:', err?.message || err);
      // If cached data exists, return it even if expired as fallback
      if (cache.quotes) {
        return res.json(cache.quotes.data);
      }
      res.status(500).json({ error: 'Failed to fetch live quotes from Yahoo Finance', details: err?.message });
    }
  });

  // API 2: Historical Candles & Chart for any ticker
  app.get('/api/markets/chart/:symbol', async (req, res) => {
    const rawSymbol = req.params.symbol.toUpperCase();
    const interval = (req.query.interval as any) || '1d';
    const range = (req.query.range as any) || '1mo';
    const cacheKey = `${rawSymbol}_${interval}_${range}`;
    const now = Date.now();

    if (cache.history[cacheKey] && now - cache.history[cacheKey].timestamp < CACHE_TTL_HISTORY) {
      return res.json(cache.history[cacheKey].data);
    }

    try {
      // Fetch historical chart from Yahoo Finance
      const queryOptions: any = {
        period1: new Date(Date.now() - (range === '1d' ? 86400000 * 2 : range === '1y' ? 86400000 * 365 : 86400000 * 30)),
        interval: interval === '1m' ? '1m' : interval === '5m' ? '5m' : interval === '1h' ? '1h' : '1d',
      };

      const chartResult = await yf.historical(rawSymbol, queryOptions).catch(() => []);

      const candles = chartResult.map((c: any) => ({
        time: new Date(c.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
        open: Number(c.open?.toFixed(2) || 0),
        high: Number(c.high?.toFixed(2) || 0),
        low: Number(c.low?.toFixed(2) || 0),
        close: Number(c.close?.toFixed(2) || 0),
        volume: c.volume || 0,
      }));

      const sparkline = candles.map((c: any) => c.close).filter((v: number) => !isNaN(v) && v > 0);

      const responsePayload = {
        symbol: rawSymbol,
        candles,
        sparkline: sparkline.length > 0 ? sparkline : [100, 102, 101, 103, 105],
      };

      cache.history[cacheKey] = { data: responsePayload, timestamp: now };
      res.json(responsePayload);
    } catch (err: any) {
      console.error(`Error fetching chart for ${rawSymbol}:`, err?.message);
      res.status(500).json({ error: `Failed to fetch chart for ${rawSymbol}` });
    }
  });

  // API 3: Yahoo Finance Global Autocomplete Search
  app.get('/api/markets/search', async (req, res) => {
    const q = (req.query.q as string || '').trim();
    if (!q) {
      return res.json([]);
    }

    try {
      const searchRes = await yf.search(q, { quotesCount: 15, newsCount: 0 });
      const quotes = (searchRes.quotes || []).map((item: any) => ({
        symbol: item.symbol,
        name: item.shortname || item.longname || item.symbol,
        exchange: item.exchDisp || item.exchange,
        type: item.quoteType || 'EQUITY',
        score: item.score,
      }));

      res.json(quotes);
    } catch (err: any) {
      console.error('Error during Yahoo Finance search:', err?.message);
      res.status(500).json({ error: 'Search failed', details: err?.message });
    }
  });

  // API 4: Yahoo Finance Market News Wire
  app.get('/api/markets/news', async (req, res) => {
    const now = Date.now();
    if (cache.news && now - cache.news.timestamp < CACHE_TTL_NEWS) {
      return res.json(cache.news.data);
    }

    try {
      const newsRes = await yf.search('markets economy Fed stocks', { newsCount: 10, quotesCount: 0 });
      const newsList = (newsRes.news || []).map((n: any) => ({
        id: n.uuid || Math.random().toString(),
        title: n.title,
        source: n.publisher || 'Yahoo Finance',
        time: n.providerPublishTime
          ? `${Math.max(1, Math.floor((Date.now() - n.providerPublishTime * 1000) / 60000))}m ago`
          : 'Recently',
        url: n.link,
        relatedSymbols: n.relatedTickers || [],
        category: 'Market Catalyst',
        sentiment: 'positive',
      }));

      cache.news = { data: newsList, timestamp: now };
      res.json(newsList);
    } catch (err: any) {
      console.error('Error fetching Yahoo Finance news:', err?.message);
      res.status(500).json({ error: 'News fetch failed' });
    }
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', provider: 'Yahoo Finance Live API' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Live Yahoo Finance Pro Server running on http://localhost:${PORT}`);
  });
}

startServer();
