import React, { useState } from 'react';
import { MarketInstrument } from '../types/market';
import {
  X,
  TrendingUp,
  TrendingDown,
  Globe,
  Share2,
  Bookmark,
  Zap,
  Layers,
  Activity,
  BarChart2,
  Clock,
  ArrowUpRight
} from 'lucide-react';
import { CandlestickChart } from './CandlestickChart';
import { TechnicalGauge } from './TechnicalGauge';
import { OrderBookWidget } from './OrderBookWidget';
import { generateCandles } from '../data/marketData';

interface SymbolDetailModalProps {
  instrument: MarketInstrument | null;
  onClose: () => void;
  onOpenTerminal: (instrument: MarketInstrument) => void;
  isDark?: boolean;
}

export const SymbolDetailModal: React.FC<SymbolDetailModalProps> = ({
  instrument,
  onClose,
  onOpenTerminal,
  isDark = false,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'depth' | 'technicals'>('overview');
  const [isBookmarked, setIsBookmarked] = useState(false);

  if (!instrument) return null;

  const isGain = instrument.change >= 0;
  const candles = instrument.candles || generateCandles(instrument.price);

  // 52-week range progress calculation
  const weekRange = instrument.week52High - instrument.week52Low || 1;
  const currentProgress = Math.min(
    100,
    Math.max(0, ((instrument.price - instrument.week52Low) / weekRange) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div
        className={`w-full max-w-4xl rounded-3xl shadow-2xl border overflow-hidden flex flex-col max-h-[92vh] ${
          isDark
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            {instrument.badgeNumber ? (
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm"
                style={{ backgroundColor: instrument.badgeColor || '#039BE5' }}
              >
                {instrument.badgeNumber}
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#dfe2f2] dark:bg-[#2a2e39] text-[#001550] dark:text-blue-300 flex items-center justify-center font-bold text-sm shrink-0">
                {instrument.symbol.substring(0, 3)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold font-sans">{instrument.symbol}</h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 font-semibold">
                  {instrument.category.toUpperCase()}
                </span>
                {instrument.country && (
                  <span className="text-xs text-gray-400 font-medium">({instrument.country})</span>
                )}
              </div>
              <p className="text-xs text-[#6A6D78]">{instrument.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Launch Pro Terminal Button */}
            <button
              onClick={() => {
                onClose();
                onOpenTerminal(instrument);
              }}
              className="bg-[#2962ff] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#004ee8] active:scale-95 transition-all shadow-md flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4" />
              <span>Launch Pro Terminal</span>
            </button>

            {/* Bookmark button */}
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-2 rounded-xl border transition-colors ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 text-amber-500'
                  : 'border-[#E0E3EB] dark:border-[#2a2e39] text-[#6A6D78] hover:text-[#191b24]'
              }`}
              title="Add to Watchlist"
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39] hover:bg-[#F0F3FA] dark:hover:bg-[#1e222d] text-[#6A6D78] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Price Snapshot + Navigation Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-bold font-mono-data">
                $
                {instrument.price < 5
                  ? instrument.price.toFixed(4)
                  : instrument.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
              </div>
              <div
                className={`text-sm font-mono-data font-semibold flex items-center gap-1 mt-1 ${
                  isGain ? 'text-[#089981]' : 'text-[#F23645]'
                }`}
              >
                {isGain ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span>
                  {isGain ? '+' : ''}
                  {instrument.change.toFixed(2)} ({isGain ? '+' : ''}
                  {instrument.changePercent.toFixed(2)}%)
                </span>
                <span className="text-xs text-gray-400 ml-2 font-normal">Today</span>
              </div>
            </div>

            {/* Sub-view Tabs */}
            <div className="flex bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-1.5 rounded-lg transition-all ${
                  activeTab === 'overview'
                    ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                    : 'text-[#6A6D78]'
                }`}
              >
                Interactive Chart
              </button>
              <button
                onClick={() => setActiveTab('depth')}
                className={`px-4 py-1.5 rounded-lg transition-all ${
                  activeTab === 'depth'
                    ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                    : 'text-[#6A6D78]'
                }`}
              >
                Level 2 Order Book
              </button>
              <button
                onClick={() => setActiveTab('technicals')}
                className={`px-4 py-1.5 rounded-lg transition-all ${
                  activeTab === 'technicals'
                    ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                    : 'text-[#6A6D78]'
                }`}
              >
                Technical Speedometer
              </button>
            </div>
          </div>

          {/* Tab 1: Interactive Chart */}
          {activeTab === 'overview' && (
            <CandlestickChart
              candles={candles}
              symbol={instrument.symbol}
              isPositive={isGain}
              height={340}
              isDark={isDark}
            />
          )}

          {/* Tab 2: Order Book */}
          {activeTab === 'depth' && (
            <div className="h-80">
              <OrderBookWidget instrument={instrument} isDark={isDark} />
            </div>
          )}

          {/* Tab 3: Technical Gauge */}
          {activeTab === 'technicals' && (
            <TechnicalGauge instrument={instrument} isDark={isDark} />
          )}

          {/* 52-Week Range Bar */}
          <div className="bg-[#FAF8FF] dark:bg-[#1e222d] p-4 rounded-2xl border border-[#E0E3EB] dark:border-[#2a2e39]">
            <div className="flex justify-between text-xs font-semibold text-[#6A6D78] mb-2 font-mono-data">
              <span>52W Low: ${instrument.week52Low.toFixed(2)}</span>
              <span className="font-bold text-[#191b24] dark:text-white">52-Week Range</span>
              <span>52W High: ${instrument.week52High.toFixed(2)}</span>
            </div>
            <div className="relative h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-red-400 via-amber-400 to-green-500 rounded-full"
                style={{ width: `${currentProgress}%` }}
              />
            </div>
          </div>

          {/* Fundamentals & Stats Grid */}
          <div>
            <h4 className="text-sm font-bold mb-3 font-sans">Key Statistics & Fundamentals</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-data">
              <div className="p-3 bg-[#FAF8FF] dark:bg-[#1e222d] rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39]">
                <span className="text-[#6A6D78] block text-[11px]">Prev Close</span>
                <span className="font-bold text-sm text-[#191b24] dark:text-white mt-0.5 block">
                  ${instrument.prevClose.toFixed(2)}
                </span>
              </div>
              <div className="p-3 bg-[#FAF8FF] dark:bg-[#1e222d] rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39]">
                <span className="text-[#6A6D78] block text-[11px]">Day's Range</span>
                <span className="font-bold text-sm text-[#191b24] dark:text-white mt-0.5 block">
                  ${instrument.low.toFixed(2)} - ${instrument.high.toFixed(2)}
                </span>
              </div>
              <div className="p-3 bg-[#FAF8FF] dark:bg-[#1e222d] rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39]">
                <span className="text-[#6A6D78] block text-[11px]">Volume</span>
                <span className="font-bold text-sm text-[#191b24] dark:text-white mt-0.5 block">
                  {instrument.volume}
                </span>
              </div>
              <div className="p-3 bg-[#FAF8FF] dark:bg-[#1e222d] rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39]">
                <span className="text-[#6A6D78] block text-[11px]">
                  {instrument.marketCap ? 'Market Cap' : 'Category Yield'}
                </span>
                <span className="font-bold text-sm text-[#191b24] dark:text-white mt-0.5 block">
                  {instrument.marketCap || instrument.yield || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          {instrument.description && (
            <div className="pt-2 text-xs text-[#6A6D78] leading-relaxed border-t border-gray-100 dark:border-gray-800">
              <span className="font-bold text-[#191b24] dark:text-white block mb-1">
                About {instrument.name}
              </span>
              {instrument.description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
