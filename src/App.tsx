import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { TickerTape } from './components/TickerTape';
import { HeroMarkets } from './components/HeroMarkets';
import { IndicesSection } from './components/IndicesSection';
import { CategoryDetailView } from './components/CategoryDetailView';
import { MarketHeatmap } from './components/MarketHeatmap';
import { EconomicCalendarWidget } from './components/EconomicCalendarWidget';
import { PortfolioDrawer } from './components/PortfolioDrawer';
import { TradingTerminalModal } from './components/TradingTerminalModal';
import { SearchModal } from './components/SearchModal';
import { SymbolDetailModal } from './components/SymbolDetailModal';
import { Footer } from './components/Footer';
import { MarketCategory, MarketInstrument, RegionOption, Position, NewsItem } from './types/market';
import { ALL_INSTRUMENTS, CATEGORIES, REGIONS } from './data/marketData';
import { fetchLiveQuotes, fetchLiveNews } from './services/yahooFinanceApi';

export default function App() {
  const [instruments, setInstruments] = useState<MarketInstrument[]>(ALL_INSTRUMENTS);
  const [selectedCategory, setSelectedCategory] = useState<MarketCategory>('us-stocks');
  const [selectedRegion, setSelectedRegion] = useState<RegionOption>(REGIONS[0]);
  const [selectedInstrument, setSelectedInstrument] = useState<MarketInstrument | null>(null);
  const [terminalInstrument, setTerminalInstrument] = useState<MarketInstrument | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isPortfolioOpen, setIsPortfolioOpen] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState('Markets');
  const [isSimulating, setIsSimulating] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [liveNews, setLiveNews] = useState<NewsItem[]>([]);
  const [isYahooLive, setIsYahooLive] = useState<boolean>(true);

  // Paper Trading State
  const [availableCash, setAvailableCash] = useState<number>(100000);
  const [positions, setPositions] = useState<Position[]>([]);

  // Keyboard shortcut for Search (Ctrl+K / Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Sync HTML root class for dark mode
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Initial fetch from Live Yahoo Finance API
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [liveQuotes, news] = await Promise.all([
          fetchLiveQuotes(),
          fetchLiveNews(),
        ]);
        if (liveQuotes && liveQuotes.length > 0) {
          setInstruments(liveQuotes);
          setIsYahooLive(true);
        }
        if (news && news.length > 0) {
          setLiveNews(news);
        }
      } catch (err) {
        console.warn('Initial Yahoo Finance fetch warning:', err);
      }
    }
    loadInitialData();

    // Refresh live quotes from Yahoo Finance every 12 seconds
    const interval = setInterval(async () => {
      try {
        const liveQuotes = await fetchLiveQuotes();
        if (liveQuotes && liveQuotes.length > 0) {
          setInstruments((prev) => {
            // Keep any dynamically added custom tickers from user search
            const customAdded = prev.filter((p) => !liveQuotes.some((l) => l.symbol === p.symbol));
            return [...liveQuotes, ...customAdded];
          });
          setIsYahooLive(true);
        }
      } catch (err) {
        console.warn('Live quote polling warning:', err);
      }
    }, 12000);

    return () => clearInterval(interval);
  }, []);

  // Secondary sub-second live market jitter simulation for high-frequency trading feel
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setInstruments((prev) =>
        prev.map((item) => {
          if (Math.random() > 0.4) return item;

          const deltaPercent = (Math.random() - 0.49) * 0.25;
          const newPrice = Number(
            (item.price * (1 + deltaPercent / 100)).toFixed(item.price < 5 ? 4 : 2)
          );
          const newChange = Number((newPrice - item.prevClose).toFixed(item.price < 5 ? 4 : 2));
          const newChangePercent = Number(((newChange / item.prevClose) * 100).toFixed(2));
          const newSparkline = [...item.sparkline.slice(1), newPrice];

          return {
            ...item,
            price: newPrice,
            change: newChange,
            changePercent: newChangePercent,
            high: Math.max(item.high, newPrice),
            low: Math.min(item.low, newPrice),
            sparkline: newSparkline,
          };
        })
      );

      // Update positions unrealized PnL based on latest prices
      setPositions((prevPositions) =>
        prevPositions.map((pos) => {
          const match = instruments.find((i) => i.symbol === pos.symbol);
          if (!match) return pos;

          const currentPrice = match.price;
          const priceDiff =
            pos.type === 'BUY'
              ? currentPrice - pos.entryPrice
              : pos.entryPrice - currentPrice;
          const pnl = priceDiff * pos.shares;
          const pnlPercent = (priceDiff / pos.entryPrice) * 100;

          return {
            ...pos,
            currentPrice: currentPrice,
            unrealizedPnL: Number(pnl.toFixed(2)),
            unrealizedPnLPercent: Number(pnlPercent.toFixed(2)),
          };
        })
      );
    }, 2500);

    return () => clearInterval(interval);
  }, [isSimulating, instruments]);

  // Keep selected instrument updated with live ticks if modal is open
  useEffect(() => {
    if (selectedInstrument) {
      const updated = instruments.find((i) => i.id === selectedInstrument.id || i.symbol === selectedInstrument.symbol);
      if (updated) {
        setSelectedInstrument(updated);
      }
    }
    if (terminalInstrument) {
      const updated = instruments.find((i) => i.id === terminalInstrument.id || i.symbol === terminalInstrument.symbol);
      if (updated) {
        setTerminalInstrument(updated);
      }
    }
  }, [instruments]);

  // Handle selecting or adding any searched instrument from Yahoo Finance
  const handleSelectInstrument = (inst: MarketInstrument) => {
    setInstruments((prev) => {
      if (!prev.some((p) => p.symbol.toLowerCase() === inst.symbol.toLowerCase())) {
        return [inst, ...prev];
      }
      return prev;
    });
    setSelectedInstrument(inst);
  };

  // Trade Execution Handlers
  const handleExecuteTrade = (newPosition: Position) => {
    setPositions((prev) => [newPosition, ...prev]);
    setAvailableCash((prev) => Math.max(0, prev - newPosition.totalCost));
  };

  const handleClosePosition = (positionId: string) => {
    const target = positions.find((p) => p.id === positionId);
    if (!target) return;

    // Return margin + realized PnL to available cash
    const recoveredCash = target.totalCost + target.unrealizedPnL;
    setAvailableCash((prev) => prev + recoveredCash);
    setPositions((prev) => prev.filter((p) => p.id !== positionId));
  };

  const handleResetPortfolio = () => {
    setPositions([]);
    setAvailableCash(100000);
  };

  const currentCategoryLabel =
    CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'US stocks';

  const indicesList = instruments.filter((i) => i.badgeNumber !== undefined);

  return (
    <div
      className={`min-h-screen flex flex-col selection:bg-[#2962ff] selection:text-white transition-colors ${
        isDark ? 'bg-[#131722] text-[#d1d4dc]' : 'bg-[#faf8ff] text-[#191b24]'
      }`}
    >
      {/* Top Live Marquee Ticker Tape with Yahoo Finance Live Badge */}
      <TickerTape
        instruments={instruments}
        onSelectInstrument={(item) => handleSelectInstrument(item)}
        isDark={isDark}
      />

      {/* Top Navigation Bar with Pro Controls */}
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        activeNavTab={activeNavTab}
        setActiveNavTab={setActiveNavTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenPortfolio={() => setIsPortfolioOpen(true)}
        openPositionsCount={positions.length}
        availableCash={availableCash}
      />

      {/* Main Container */}
      <main className="flex-grow w-full max-w-[1200px] mx-auto px-6 py-12">
        {/* Hero Section: Markets, everywhere */}
        <HeroMarkets
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
          isDark={isDark}
        />

        {/* Indices Section: S&P 500, Nasdaq 100, Dow 30 */}
        <IndicesSection
          indices={indicesList}
          onSelectInstrument={(instrument) => handleSelectInstrument(instrument)}
          onOpenTerminal={(instrument) => setTerminalInstrument(instrument)}
          onExploreAllIndices={() => {
            setSelectedCategory('us-stocks');
            window.scrollTo({ top: 400, behavior: 'smooth' });
          }}
          isDark={isDark}
        />

        {/* Dynamic Category Data Explorer / Screener */}
        <CategoryDetailView
          category={selectedCategory}
          categoryLabel={currentCategoryLabel}
          instruments={instruments}
          onSelectInstrument={(instrument) => handleSelectInstrument(instrument)}
          onOpenTerminal={(instrument) => setTerminalInstrument(instrument)}
          isSimulating={isSimulating}
          onToggleSimulation={() => setIsSimulating(!isSimulating)}
          isDark={isDark}
        />

        {/* Stock Market Heatmap / Sector Overview */}
        {(selectedCategory === 'us-stocks' || selectedCategory === 'world-stocks') && (
          <MarketHeatmap
            instruments={instruments}
            onSelectInstrument={(instrument) => handleSelectInstrument(instrument)}
            isDark={isDark}
          />
        )}

        {/* Economic Calendar & Live Yahoo Finance Financial News Wire */}
        <EconomicCalendarWidget
          liveNews={liveNews}
          onSelectSymbol={(symStr) => {
            const found = instruments.find(
              (i) => i.symbol.toLowerCase() === symStr.toLowerCase()
            );
            if (found) handleSelectInstrument(found);
          }}
          isDark={isDark}
        />
      </main>

      {/* Footer */}
      <Footer isDark={isDark} />

      {/* Quick Search Modal (Ctrl+K) with Live Yahoo Finance API Autocomplete */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectInstrument={(instrument) => handleSelectInstrument(instrument)}
        isDark={isDark}
      />

      {/* Symbol Detail Inspector Modal */}
      <SymbolDetailModal
        instrument={selectedInstrument}
        onClose={() => setSelectedInstrument(null)}
        onOpenTerminal={(instrument) => setTerminalInstrument(instrument)}
        isDark={isDark}
      />

      {/* Institutional Pro Trading Execution Terminal */}
      <TradingTerminalModal
        instrument={terminalInstrument}
        onClose={() => setTerminalInstrument(null)}
        onExecuteTrade={handleExecuteTrade}
        availableCash={availableCash}
        isDark={isDark}
      />

      {/* Paper Trading Portfolio Drawer */}
      <PortfolioDrawer
        isOpen={isPortfolioOpen}
        onClose={() => setIsPortfolioOpen(false)}
        positions={positions}
        availableCash={availableCash}
        onClosePosition={handleClosePosition}
        onResetPortfolio={handleResetPortfolio}
        isDark={isDark}
      />
    </div>
  );
}
