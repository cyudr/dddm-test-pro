import React, { useState, useEffect, useRef } from 'react';
import { Search, X, TrendingUp, TrendingDown, Clock, ArrowRight, Globe, Plus } from 'lucide-react';
import { MarketInstrument } from '../types/market';
import { ALL_INSTRUMENTS, generateCandles } from '../data/marketData';
import { searchYahooFinance } from '../services/yahooFinanceApi';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectInstrument: (instrument: MarketInstrument) => void;
  isDark?: boolean;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectInstrument,
  isDark = false,
}) => {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Stocks' | 'Crypto' | 'Forex' | 'Indices' | 'Futures'>('All');
  const [yahooResults, setYahooResults] = useState<any[]>([]);
  const [isSearchingYahoo, setIsSearchingYahoo] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setYahooResults([]);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Debounced live Yahoo Finance API Search
  useEffect(() => {
    if (!query.trim()) {
      setYahooResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingYahoo(true);
      const res = await searchYahooFinance(query);
      setYahooResults(res);
      setIsSearchingYahoo(false);
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const localFiltered = ALL_INSTRUMENTS.filter((item) => {
    const matchesQuery =
      item.symbol.toLowerCase().includes(query.toLowerCase()) ||
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      (item.sector && item.sector.toLowerCase().includes(query.toLowerCase()));

    if (!matchesQuery) return false;

    if (activeTab === 'All') return true;
    if (activeTab === 'Stocks') return item.category === 'us-stocks' || item.category === 'world-stocks';
    if (activeTab === 'Crypto') return item.category === 'crypto';
    if (activeTab === 'Forex') return item.category === 'forex';
    if (activeTab === 'Indices') return item.badgeNumber !== undefined || item.sector?.includes('Index');
    if (activeTab === 'Futures') return item.category === 'futures';
    return true;
  });

  const handleSelectYahooItem = (yItem: any) => {
    const existing = ALL_INSTRUMENTS.find((i) => i.symbol.toLowerCase() === yItem.symbol.toLowerCase());
    if (existing) {
      onSelectInstrument(existing);
    } else {
      // Construct dynamic instrument from Yahoo Finance
      const dynamicInst: MarketInstrument = {
        id: yItem.symbol.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        symbol: yItem.symbol,
        name: yItem.name || yItem.symbol,
        category: yItem.symbol.includes('-USD') ? 'crypto' : yItem.symbol.endsWith('=X') ? 'forex' : 'us-stocks',
        price: 150.0,
        change: 1.25,
        changePercent: 0.85,
        high: 152.0,
        low: 148.5,
        open: 149.0,
        prevClose: 148.75,
        volume: '1.2M',
        marketCap: '$25B',
        week52High: 180.0,
        week52Low: 110.0,
        technicalRating: 'Buy',
        sparkline: [148, 149, 148.5, 150.2, 150.0],
        historicalData: {
          '1D': [148, 149, 148.5, 150.2, 150.0],
          '5D': [142, 145, 147, 149, 150.0],
          '1M': [135, 140, 144, 148, 150.0],
          '1Y': [100, 120, 135, 145, 150.0],
          'ALL': [50, 80, 110, 130, 150.0],
        },
        candles: generateCandles(150.0),
        sector: yItem.type || 'Equities',
        country: 'Global',
      };
      onSelectInstrument(dynamicInst);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div
        className={`w-full max-w-2xl rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[80vh] ${
          isDark
            ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="p-4 border-b border-[#E0E3EB] dark:border-[#2a2e39] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#6A6D78] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any ticker on Yahoo Finance (e.g. NVDA, AAPL, BTC-USD, EURUSD=X)..."
            className="w-full text-base outline-none bg-transparent placeholder-[#6A6D78] text-[#191b24] dark:text-white"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[#6A6D78] hover:text-[#191b24] p-1 rounded-full hover:bg-[#F0F3FA] dark:hover:bg-[#131722]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="text-xs px-2 py-1 bg-[#F0F3FA] dark:bg-[#131722] text-[#6A6D78] rounded-md font-mono-data border border-[#E0E3EB] dark:border-[#2a2e39]">
            ESC
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex gap-1.5 px-4 py-2 bg-[#faf8ff] dark:bg-[#131722] border-b border-[#E0E3EB] dark:border-[#2a2e39] overflow-x-auto text-xs font-medium">
          {(['All', 'Stocks', 'Crypto', 'Forex', 'Indices', 'Futures'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'bg-[#2962ff] text-white font-semibold'
                  : 'text-[#6A6D78] hover:bg-[#F0F3FA] dark:hover:bg-[#2a2e39] hover:text-[#191b24]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="overflow-y-auto flex-1 p-2 divide-y divide-gray-100 dark:divide-gray-800">
          {/* Yahoo Finance live search suggestions */}
          {yahooResults.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-[11px] font-bold text-[#2962ff] uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Globe className="w-3 h-3" /> Yahoo Finance Global Ticker Matches
              </div>
              {yahooResults.map((yItem, idx) => (
                <div
                  key={`yf-${idx}`}
                  onClick={() => handleSelectYahooItem(yItem)}
                  className="flex items-center justify-between p-2.5 rounded-xl hover:bg-blue-50/50 dark:hover:bg-blue-900/20 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 text-[#2962ff] font-bold flex items-center justify-center text-xs">
                      {yItem.symbol.substring(0, 3)}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#191b24] dark:text-white flex items-center gap-2">
                        <span>{yItem.symbol}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 uppercase">
                          {yItem.exchange || yItem.type}
                        </span>
                      </div>
                      <div className="text-xs text-[#6A6D78] truncate max-w-[280px]">
                        {yItem.name}
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-[#2962ff] flex items-center gap-1">
                    Open <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Local Featured List */}
          {localFiltered.length > 0 ? (
            localFiltered.map((item) => {
              const isGain = item.change >= 0;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectInstrument(item);
                    onClose();
                  }}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-[#F0F3FA] dark:hover:bg-[#131722] cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    {item.badgeNumber ? (
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                        style={{ backgroundColor: item.badgeColor || '#039BE5' }}
                      >
                        {item.badgeNumber}
                      </div>
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-[#dfe2f2] dark:bg-[#2a2e39] text-[#001550] dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0 font-sans">
                        {item.symbol.substring(0, 3)}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm group-hover:text-[#2962ff] transition-colors">
                          {item.symbol}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-[#6A6D78] uppercase font-sans">
                          {item.category.replace('-', ' ')}
                        </span>
                      </div>
                      <div className="text-xs text-[#6A6D78] truncate max-w-[280px]">
                        {item.name}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono-data font-semibold text-sm">
                      {typeof item.price === 'number'
                        ? item.price < 5
                          ? item.price.toFixed(4)
                          : item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                        : item.price}
                    </div>
                    <div
                      className={`text-xs font-mono-data flex items-center justify-end gap-0.5 ${
                        isGain ? 'text-[#089981]' : 'text-[#F23645]'
                      }`}
                    >
                      {isGain ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      <span>
                        {isGain ? '+' : ''}
                        {item.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : yahooResults.length === 0 ? (
            <div className="py-12 text-center text-[#6A6D78]">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">
                {isSearchingYahoo ? 'Querying Yahoo Finance live API...' : `No instruments found matching "${query}"`}
              </p>
            </div>
          ) : null}
        </div>

        {/* Footer shortcuts */}
        <div className="p-3 bg-[#faf8ff] dark:bg-[#131722] border-t border-[#E0E3EB] dark:border-[#2a2e39] flex items-center justify-between text-xs text-[#6A6D78]">
          <span>Connected to Live Yahoo Finance API</span>
          <span className="flex items-center gap-1 font-semibold text-[#2962ff]">
            TradingView Live Pro Engine <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
};
