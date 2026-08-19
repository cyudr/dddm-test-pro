import React, { useState } from 'react';
import { MarketCategory, MarketInstrument } from '../types/market';
import { Sparkline } from './Sparkline';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Search,
  Zap,
  SlidersHorizontal,
  Flame,
  Layers,
  Download,
  CheckCircle,
  Radio
} from 'lucide-react';

interface CategoryDetailViewProps {
  category: MarketCategory;
  categoryLabel: string;
  instruments: MarketInstrument[];
  onSelectInstrument: (instrument: MarketInstrument) => void;
  onOpenTerminal: (instrument: MarketInstrument) => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  isDark?: boolean;
}

type FilterMode = 'all' | 'gainers' | 'losers' | 'active';

export const CategoryDetailView: React.FC<CategoryDetailViewProps> = ({
  category,
  categoryLabel,
  instruments,
  onSelectInstrument,
  onOpenTerminal,
  isSimulating,
  onToggleSimulation,
  isDark = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [sortField, setSortField] = useState<'symbol' | 'price' | 'changePercent' | 'volume'>('changePercent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Filter by category
  let filtered = instruments.filter((i) => i.category === category);

  // Filter by search
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (i) => i.symbol.toLowerCase().includes(q) || i.name.toLowerCase().includes(q)
    );
  }

  // Filter mode (Gainers, Losers, Most Active)
  if (filterMode === 'gainers') {
    filtered = filtered.filter((i) => i.changePercent > 0);
  } else if (filterMode === 'losers') {
    filtered = filtered.filter((i) => i.changePercent < 0);
  } else if (filterMode === 'active') {
    filtered = [...filtered].sort((a, b) => parseFloat(b.volume) - parseFloat(a.volume));
  }

  // Sort
  filtered.sort((a, b) => {
    let factor = sortOrder === 'asc' ? 1 : -1;
    if (sortField === 'symbol') return a.symbol.localeCompare(b.symbol) * factor;
    if (sortField === 'price') return (a.price - b.price) * factor;
    if (sortField === 'changePercent') return (a.changePercent - b.changePercent) * factor;
    if (sortField === 'volume') return (parseFloat(a.volume) - parseFloat(b.volume)) * factor;
    return 0;
  });

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleExportCSV = () => {
    const headers = 'Symbol,Name,Price,Change,Change%,High,Low,Volume\n';
    const rows = filtered
      .map(
        (i) =>
          `"${i.symbol}","${i.name}",${i.price},${i.change},${i.changePercent}%,${i.high},${i.low},"${i.volume}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${category}-market-data.csv`;
    a.click();
  };

  return (
    <div
      className={`rounded-2xl border p-6 mb-14 transition-colors ${
        isDark
          ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      {/* Header Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-gray-100 dark:border-gray-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-xl font-bold font-sans">{categoryLabel} Screener</h3>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-blue-100 dark:bg-blue-900/40 text-[#2962ff]">
              {filtered.length} Instruments
            </span>
          </div>
          <p className="text-xs text-[#6A6D78] mt-1">
            Real-time streaming institutional feeds with instant paper trading execution.
          </p>
        </div>

        {/* Screener Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Quick Screener Pills */}
          <div className="flex bg-[#FAF8FF] dark:bg-[#131722] p-1 rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39] text-xs font-semibold">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'gainers', label: 'Gainers' },
                { id: 'losers', label: 'Losers' },
                { id: 'active', label: 'Most Active' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                onClick={() => setFilterMode(mode.id)}
                className={`px-3 py-1 rounded-lg transition-all ${
                  filterMode === mode.id
                    ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                    : 'text-[#6A6D78] hover:text-[#191b24]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#6A6D78]" />
            <input
              type="text"
              placeholder="Filter symbol..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 bg-[#FAF8FF] dark:bg-[#131722] border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl text-xs outline-none focus:border-[#2962ff] w-36 sm:w-44 font-mono-data"
            />
          </div>

          {/* Live Sim Toggle */}
          <button
            onClick={onToggleSimulation}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              isSimulating
                ? 'bg-green-50 dark:bg-green-900/30 border-green-200 text-[#089981]'
                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 text-gray-400'
            }`}
            title="Toggle Live Ticks"
          >
            <Radio className={`w-3 h-3 ${isSimulating ? 'animate-pulse text-[#089981]' : ''}`} />
            <span>{isSimulating ? 'Live Feed' : 'Paused'}</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="p-2 rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39] text-[#6A6D78] hover:text-[#191b24] hover:bg-[#FAF8FF] dark:hover:bg-[#131722] transition-colors"
            title="Export Screener to CSV"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Table Data View */}
      <div className="overflow-x-auto mt-2">
        <table className="w-full text-left text-xs font-mono-data border-collapse">
          <thead>
            <tr className="border-b border-gray-100 dark:border-gray-800 text-[#6A6D78] font-sans">
              <th className="py-3 px-3 cursor-pointer select-none" onClick={() => handleSort('symbol')}>
                <div className="flex items-center gap-1">
                  <span>Symbol & Name</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th className="py-3 px-3 text-right cursor-pointer select-none" onClick={() => handleSort('price')}>
                <div className="flex items-center justify-end gap-1">
                  <span>Last Price</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th
                className="py-3 px-3 text-right cursor-pointer select-none"
                onClick={() => handleSort('changePercent')}
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Chg %</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th className="py-3 px-3 text-right hidden sm:table-cell">24h High/Low</th>
              <th className="py-3 px-3 text-right cursor-pointer select-none hidden md:table-cell" onClick={() => handleSort('volume')}>
                <div className="flex items-center justify-end gap-1">
                  <span>Volume</span>
                  <ArrowUpDown className="w-3 h-3 opacity-60" />
                </div>
              </th>
              <th className="py-3 px-3 text-center hidden lg:table-cell">Rating</th>
              <th className="py-3 px-3 text-right">Trend (24h)</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map((item) => {
              const isGain = item.change >= 0;
              const formattedPrice =
                item.price < 5
                  ? item.price.toFixed(4)
                  : item.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    });

              return (
                <tr
                  key={item.id}
                  onClick={() => onSelectInstrument(item)}
                  className="hover:bg-[#FAF8FF] dark:hover:bg-[#131722] cursor-pointer transition-colors group"
                >
                  {/* Symbol & Name */}
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-[#dfe2f2] dark:bg-[#2a2e39] text-[#001550] dark:text-blue-300 font-bold flex items-center justify-center text-[10px] shrink-0 font-sans">
                        {item.symbol.substring(0, 3)}
                      </div>
                      <div>
                        <div className="font-bold text-sm font-sans group-hover:text-[#2962ff] transition-colors flex items-center gap-1.5">
                          <span>{item.symbol}</span>
                          {item.country && (
                            <span className="text-[10px] text-gray-400 font-normal">
                              ({item.country})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#6A6D78] font-sans line-clamp-1 max-w-[180px]">
                          {item.name}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Last Price */}
                  <td className="py-3.5 px-3 text-right font-bold text-sm">
                    ${formattedPrice}
                  </td>

                  {/* Change & Change % */}
                  <td className="py-3.5 px-3 text-right">
                    <span
                      className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-bold text-xs ${
                        isGain
                          ? 'text-[#089981] bg-green-50 dark:bg-green-900/20'
                          : 'text-[#F23645] bg-red-50 dark:bg-red-900/20'
                      }`}
                    >
                      {isGain ? '+' : ''}
                      {item.changePercent.toFixed(2)}%
                    </span>
                  </td>

                  {/* High / Low */}
                  <td className="py-3.5 px-3 text-right text-gray-500 hidden sm:table-cell text-[11px]">
                    <span className="text-[#089981]">{item.high.toFixed(2)}</span> /{' '}
                    <span className="text-[#F23645]">{item.low.toFixed(2)}</span>
                  </td>

                  {/* Volume */}
                  <td className="py-3.5 px-3 text-right font-semibold text-gray-600 dark:text-gray-400 hidden md:table-cell">
                    {item.volume}
                  </td>

                  {/* Technical Rating */}
                  <td className="py-3.5 px-3 text-center hidden lg:table-cell">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-sans uppercase ${
                        item.technicalRating.includes('Buy')
                          ? 'bg-green-100 dark:bg-green-900/30 text-[#089981]'
                          : item.technicalRating.includes('Sell')
                          ? 'bg-red-100 dark:bg-red-900/30 text-[#F23645]'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                      }`}
                    >
                      {item.technicalRating}
                    </span>
                  </td>

                  {/* Sparkline */}
                  <td className="py-3.5 px-3 text-right">
                    <div className="flex justify-end">
                      <Sparkline
                        data={item.sparkline}
                        width={75}
                        height={24}
                        isPositive={isGain}
                        strokeWidth={1.8}
                      />
                    </div>
                  </td>

                  {/* Pro Terminal Action Button */}
                  <td className="py-3.5 px-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTerminal(item);
                      }}
                      className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-[#2962ff] hover:bg-[#2962ff] hover:text-white rounded-lg font-sans font-bold text-xs transition-all shadow-xs inline-flex items-center gap-1 active:scale-95"
                    >
                      <Zap className="w-3 h-3" />
                      <span>Trade</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
