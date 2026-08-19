import React from 'react';
import { ChevronRight, TrendingUp, TrendingDown, Zap, BarChart2 } from 'lucide-react';
import { MarketInstrument } from '../types/market';
import { Sparkline } from './Sparkline';

interface IndicesSectionProps {
  indices: MarketInstrument[];
  onSelectInstrument: (instrument: MarketInstrument) => void;
  onOpenTerminal: (instrument: MarketInstrument) => void;
  onExploreAllIndices: () => void;
  isDark?: boolean;
}

export const IndicesSection: React.FC<IndicesSectionProps> = ({
  indices,
  onSelectInstrument,
  onOpenTerminal,
  onExploreAllIndices,
  isDark = false,
}) => {
  return (
    <section className="mb-14">
      {/* Section Title */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onExploreAllIndices}
          className="group text-2xl md:text-3xl font-bold mb-0 flex items-center hover:text-[#2962ff] transition-colors"
        >
          <span>Indices</span>
          <ChevronRight className="w-7 h-7 ml-1 group-hover:translate-x-1 transition-transform" />
        </button>

        <span className="text-xs text-[#6A6D78] font-mono-data hidden sm:inline">
          Live Real-Time Quotes & Index Weightings
        </span>
      </div>

      {/* Grid of 3 Index Cards matching HTML and Screenshot with PRO polish */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {indices.map((idxItem, index) => {
          const isSelectedDefault = index === 0; // S&P 500
          const isGain = idxItem.change >= 0;

          return (
            <div
              key={idxItem.id}
              onClick={() => onSelectInstrument(idxItem)}
              className={`rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all duration-200 group border relative overflow-hidden ${
                isSelectedDefault
                  ? isDark
                    ? 'bg-[#1e222d] hover:bg-[#252a37] border-[#2962ff]/40 shadow-lg'
                    : 'bg-[#F0F3FA] hover:bg-[#e7e7f4] border-[#2962ff]/30 shadow-sm'
                  : isDark
                  ? 'bg-[#1e222d] hover:bg-[#252a37] border-[#2a2e39]'
                  : 'bg-white hover:bg-[#F0F3FA] border-[#E0E3EB]'
              }`}
            >
              {/* Top Row: Badge + Name + Quick Terminal Trigger */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3.5">
                  {/* Badge Number Circle */}
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-md group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: idxItem.badgeColor || '#039BE5' }}
                  >
                    {idxItem.badgeNumber}
                  </div>

                  <div>
                    <div className="text-base font-bold group-hover:text-[#2962ff] transition-colors">
                      {idxItem.name}
                    </div>
                    <span className="text-[11px] text-[#6A6D78] font-mono-data">
                      {idxItem.sector || 'US Benchmark Index'}
                    </span>
                  </div>
                </div>

                {/* Pro Terminal Quick Launch Icon */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenTerminal(idxItem);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-2 rounded-xl bg-[#2962ff] text-white hover:bg-[#004ee8] transition-all shadow-md active:scale-95"
                  title="Launch Pro Trading Terminal"
                >
                  <Zap className="w-4 h-4" />
                </button>
              </div>

              {/* Price & Sparkline Row */}
              <div className="flex items-end justify-between pt-2 border-t border-gray-100/60 dark:border-gray-800">
                <div>
                  <div className="text-xl font-bold font-mono-data">
                    {idxItem.price.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                  <div
                    className={`text-xs font-mono-data font-semibold flex items-center gap-1 mt-0.5 ${
                      isGain ? 'text-[#089981]' : 'text-[#F23645]'
                    }`}
                  >
                    {isGain ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    <span>
                      {isGain ? '+' : ''}
                      {idxItem.change.toFixed(2)} ({isGain ? '+' : ''}
                      {idxItem.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>

                {/* SVG Sparkline */}
                <div className="pl-2">
                  <Sparkline
                    data={idxItem.sparkline}
                    width={90}
                    height={32}
                    isPositive={isGain}
                    strokeWidth={2.2}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
