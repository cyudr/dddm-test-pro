import React from 'react';
import { MarketInstrument } from '../types/market';

interface TechnicalGaugeProps {
  instrument: MarketInstrument;
  isDark?: boolean;
}

export const TechnicalGauge: React.FC<TechnicalGaugeProps> = ({
  instrument,
  isDark = false,
}) => {
  const rating = instrument.technicalRating || 'Neutral';

  // Map rating to angle (-80 deg to +80 deg)
  const angleMap: Record<string, number> = {
    'Strong Sell': -75,
    'Sell': -40,
    'Neutral': 0,
    'Buy': 40,
    'Strong Buy': 75,
  };

  const angle = angleMap[rating] ?? 0;

  // Rating color
  const colorMap: Record<string, string> = {
    'Strong Sell': '#F23645',
    'Sell': '#F23645',
    'Neutral': '#787b86',
    'Buy': '#089981',
    'Strong Buy': '#089981',
  };
  const activeColor = colorMap[rating] || '#089981';

  return (
    <div
      className={`rounded-2xl p-5 border ${
        isDark
          ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-bold tracking-tight">Technical Analysis</h4>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-bold uppercase"
          style={{
            backgroundColor: `${activeColor}15`,
            color: activeColor,
          }}
        >
          {rating}
        </span>
      </div>

      {/* Speedometer Arc Gauge */}
      <div className="relative flex flex-col items-center justify-center my-2">
        <svg viewBox="0 0 200 110" className="w-48 h-28 overflow-visible">
          {/* Background Arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={isDark ? '#2a2e39' : '#e0e3eb'}
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Colored Segments */}
          {/* Strong Sell / Sell */}
          <path
            d="M 20 100 A 80 80 0 0 1 65 35"
            fill="none"
            stroke="#F23645"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {/* Neutral */}
          <path
            d="M 75 28 A 80 80 0 0 1 125 28"
            fill="none"
            stroke="#9ca3af"
            strokeWidth="14"
          />
          {/* Buy / Strong Buy */}
          <path
            d="M 135 35 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#089981"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Center Pivot */}
          <circle cx="100" cy="100" r="7" fill={isDark ? '#ffffff' : '#191b24'} />

          {/* Pointer Needle */}
          <g transform={`rotate(${angle}, 100, 100)`}>
            <polygon points="98,100 102,100 100,32" fill={isDark ? '#ffffff' : '#191b24'} />
            <circle cx="100" cy="100" r="4" fill="#2962ff" />
          </g>
        </svg>

        {/* Labels below arc */}
        <div className="w-full flex justify-between text-[10px] font-semibold text-[#6A6D78] px-2 -mt-2">
          <span className="text-[#F23645]">Strong Sell</span>
          <span>Neutral</span>
          <span className="text-[#089981]">Strong Buy</span>
        </div>
      </div>

      {/* Breakdown: Oscillators & Moving Averages */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
        <div className="bg-[#FAF8FF] dark:bg-[#131722] p-2.5 rounded-xl text-center">
          <span className="text-gray-500 font-medium block text-[11px]">Oscillators</span>
          <span className="font-bold text-sm text-[#089981] mt-0.5 block">BUY (3)</span>
          <span className="text-[10px] text-gray-400">7 Neutral • 1 Sell</span>
        </div>

        <div className="bg-[#FAF8FF] dark:bg-[#131722] p-2.5 rounded-xl text-center">
          <span className="text-gray-500 font-medium block text-[11px]">Moving Averages</span>
          <span className="font-bold text-sm text-[#089981] mt-0.5 block">STRONG BUY (14)</span>
          <span className="text-[10px] text-gray-400">1 Neutral • 0 Sell</span>
        </div>
      </div>
    </div>
  );
};
