import React from 'react';
import { TrendingUp, TrendingDown, Radio } from 'lucide-react';
import { MarketInstrument } from '../types/market';

interface TickerTapeProps {
  instruments: MarketInstrument[];
  onSelectInstrument: (instrument: MarketInstrument) => void;
  isDark?: boolean;
}

export const TickerTape: React.FC<TickerTapeProps> = ({
  instruments,
  onSelectInstrument,
  isDark = false,
}) => {
  // Select high-profile assets for the top tape
  const tapeItems = instruments.slice(0, 14);

  return (
    <div
      className={`border-b text-xs font-mono-data overflow-hidden whitespace-nowrap select-none ${
        isDark
          ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-[#faf8ff] border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="flex items-center">
        {/* Live Indicator Pill */}
        <div
          className={`flex items-center gap-1.5 px-3.5 py-2 shrink-0 border-r font-sans font-bold text-[11px] ${
            isDark
              ? 'bg-[#1e222d] border-[#2a2e39] text-[#2962ff]'
              : 'bg-white border-[#E0E3EB] text-[#0049db]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#089981] animate-ping inline-block mr-0.5" />
          <span>YAHOO FINANCE LIVE</span>
        </div>

        {/* Scrolling Ticker Stream */}
        <div className="flex animate-marquee hover:[animation-play-state:paused] py-1.5 gap-6">
          {tapeItems.concat(tapeItems).map((item, idx) => {
            const isGain = item.change >= 0;
            return (
              <button
                key={`${item.id}-${idx}`}
                onClick={() => onSelectInstrument(item)}
                className={`flex items-center gap-2 px-2.5 py-1 rounded-md transition-colors ${
                  isDark ? 'hover:bg-[#2a2e39]' : 'hover:bg-white shadow-xs'
                }`}
              >
                <span className="font-bold font-sans text-xs">{item.symbol}</span>
                <span className="font-semibold">
                  {typeof item.price === 'number'
                    ? item.price < 5
                      ? item.price.toFixed(4)
                      : item.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                    : item.price}
                </span>
                <span
                  className={`flex items-center font-semibold text-[11px] ${
                    isGain ? 'text-[#089981]' : 'text-[#F23645]'
                  }`}
                >
                  {isGain ? '+' : ''}
                  {item.changePercent.toFixed(2)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
