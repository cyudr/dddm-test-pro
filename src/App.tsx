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
import { MarketCategory, MarketInstrument, RegionOption, Position } from './types/market';
import { ALL_INSTRUMENTS, CATEGORIES, REGIONS, generateCandles } from './data/marketData';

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

  // Simulated Live Market Ticks for high-fidelity trading experience
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setInstruments((prev) =>
        prev.map((item) => {
          // 40% chance of price tick per interval
          if (Math.random() > 0.45) return item;

          const deltaPercent = (Math.random() - 0.49) * 0.35; // small tick percentage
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
    }, 2200);

    return () => clearInterval(interval);
  }, [isSimulating, instruments]);

  // Keep selected instrument updated with live ticks if modal is open
  useEffect(() => {
    if (selectedInstrument) {
      const updated = instruments.find((i) => i.id === selectedInstrument.id);
      if (updated) {
        setSelectedInstrument(updated);
      }
    }
    if (terminalInstrument) {
      const updated = instruments.find((i) => i.id === terminalInstrument.id);
      if (updated) {
        setTerminalInstrument(updated);
      }
    }
  }, [instruments]);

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
      {/* Top Live Marquee Ticker Tape */}
      <TickerTape
        instruments={instruments}
        onSelectInstrument={(item) => setSelectedInstrument(item)}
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
          onSelectInstrument={(instrument) => setSelectedInstrument(instrument)}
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
          onSelectInstrument={(instrument) => setSelectedInstrument(instrument)}
          onOpenTerminal={(instrument) => setTerminalInstrument(instrument)}
          isSimulating={isSimulating}
          onToggleSimulation={() => setIsSimulating(!isSimulating)}
          isDark={isDark}
        />

        {/* Stock Market Heatmap / Sector Overview */}
        {(selectedCategory === 'us-stocks' || selectedCategory === 'world-stocks') && (
          <MarketHeatmap
            instruments={instruments}
            onSelectInstrument={(instrument) => setSelectedInstrument(instrument)}
            isDark={isDark}
          />
        )}

        {/* Economic Calendar & Breaking Financial News Wire */}
        <EconomicCalendarWidget
          onSelectSymbol={(symStr) => {
            const found = instruments.find(
              (i) => i.symbol.toLowerCase() === symStr.toLowerCase()
            );
            if (found) setSelectedInstrument(found);
          }}
          isDark={isDark}
        />
      </main>

      {/* Footer */}
      <Footer isDark={isDark} />

      {/* Quick Search Modal (Ctrl+K) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectInstrument={(instrument) => setSelectedInstrument(instrument)}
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
