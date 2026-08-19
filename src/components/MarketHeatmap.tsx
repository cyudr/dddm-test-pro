import React, { useState } from 'react';
import { MarketInstrument } from '../types/market';

interface MarketHeatmapProps {
  onSelectInstrument: (instrument: MarketInstrument) => void;
  instruments: MarketInstrument[];
  isDark?: boolean;
}

export const MarketHeatmap: React.FC<MarketHeatmapProps> = ({
  onSelectInstrument,
  instruments,
  isDark = false,
}) => {
  const [selectedSector, setSelectedSector] = useState<string>('All');

  // Filter instruments that have price movement and sector
  const stockList = instruments.filter(
    (i) => i.category === 'us-stocks' || i.category === 'world-stocks'
  );

  const sectors = ['All', 'Semiconductors', 'Software & Cloud', 'E-Commerce & Cloud', 'Consumer Electronics'];

  const displayed = stockList.filter(
    (s) => selectedSector === 'All' || s.sector === selectedSector
  );

  return (
    <div
      className={`rounded-2xl border p-6 mb-14 transition-colors ${
        isDark
          ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-xl font-bold font-sans">Stock Market Heatmap</h3>
          <p className="text-xs text-[#6A6D78]">Performance by market capitalization and 24h price change</p>
        </div>

        {/* Sector filter */}
        <div className="flex flex-wrap gap-1.5">
          {sectors.map((sec) => (
            <button
              key={sec}
              onClick={() => setSelectedSector(sec)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                selectedSector === sec
                  ? isDark
                    ? 'bg-[#2962ff] text-white font-semibold'
                    : 'bg-[#191b24] text-white font-semibold'
                  : isDark
                  ? 'bg-[#131722] text-[#787b86] hover:text-white'
                  : 'bg-[#F0F3FA] text-[#6A6D78] hover:text-[#191b24]'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>


      {/* Visual Heatmap Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {displayed.map((stock) => {
          const isGain = stock.changePercent >= 0;
          const absChange = Math.abs(stock.changePercent);

          // Calculate heat color depth based on change percentage
          let bgColor = '#089981';
          if (isGain) {
            if (absChange > 2) bgColor = '#057a67';
            else if (absChange > 1) bgColor = '#089981';
            else bgColor = '#12b89d';
          } else {
            if (absChange > 2) bgColor = '#d32f2f';
            else if (absChange > 1) bgColor = '#F23645';
            else bgColor = '#e57373';
          }

          return (
            <div
              key={stock.id}
              onClick={() => onSelectInstrument(stock)}
              style={{ backgroundColor: bgColor }}
              className="rounded-xl p-4 text-white cursor-pointer hover:scale-[1.02] active:scale-95 transition-all shadow-xs flex flex-col justify-between h-28"
            >
              <div className="flex justify-between items-start">
                <span className="font-bold text-base tracking-wide">{stock.symbol}</span>
                <span className="text-xs opacity-80 font-mono-data">
                  {typeof stock.price === 'number' ? `$${stock.price.toFixed(2)}` : stock.price}
                </span>
              </div>
              <div>
                <div className="text-lg font-bold font-mono-data">
                  {isGain ? '+' : ''}
                  {stock.changePercent.toFixed(2)}%
                </div>
                <div className="text-xs opacity-75 truncate">{stock.name}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
