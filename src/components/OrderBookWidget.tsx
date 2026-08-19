import React, { useState, useEffect } from 'react';
import { MarketInstrument } from '../types/market';
import { ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

interface OrderBookProps {
  instrument: MarketInstrument;
  isDark?: boolean;
}

interface OrderLevel {
  price: number;
  size: number;
  total: number;
}

interface RecentTrade {
  id: string;
  time: string;
  price: number;
  size: number;
  type: 'BUY' | 'SELL';
}

export const OrderBookWidget: React.FC<OrderBookProps> = ({
  instrument,
  isDark = false,
}) => {
  const [bids, setBids] = useState<OrderLevel[]>([]);
  const [asks, setAsks] = useState<OrderLevel[]>([]);
  const [recentTrades, setRecentTrades] = useState<RecentTrade[]>([]);
  const [activeTab, setActiveTab] = useState<'book' | 'tape'>('book');

  const basePrice = instrument.price;

  // Generate and tick Order Book
  useEffect(() => {
    const generateLevels = () => {
      let cumBid = 0;
      let cumAsk = 0;

      const newBids: OrderLevel[] = [];
      const newAsks: OrderLevel[] = [];

      for (let i = 1; i <= 7; i++) {
        const bidPrice = Number((basePrice * (1 - i * 0.0006)).toFixed(basePrice < 5 ? 4 : 2));
        const bidSize = Math.floor(Math.random() * 800 + 100);
        cumBid += bidSize;
        newBids.push({ price: bidPrice, size: bidSize, total: cumBid });

        const askPrice = Number((basePrice * (1 + i * 0.0006)).toFixed(basePrice < 5 ? 4 : 2));
        const askSize = Math.floor(Math.random() * 800 + 100);
        cumAsk += askSize;
        newAsks.push({ price: askPrice, size: askSize, total: cumAsk });
      }

      setBids(newBids);
      setAsks(newAsks);
    };

    generateLevels();

    const interval = setInterval(() => {
      // Simulate live order book updates and incoming trades
      generateLevels();

      const isBuy = Math.random() > 0.45;
      const tradePrice = Number(
        (basePrice + (Math.random() - 0.5) * basePrice * 0.001).toFixed(basePrice < 5 ? 4 : 2)
      );
      const tradeSize = Math.floor(Math.random() * 500 + 50);
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      setRecentTrades((prev) => [
        {
          id: Math.random().toString(),
          time: now,
          price: tradePrice,
          size: tradeSize,
          type: isBuy ? 'BUY' : 'SELL',
        },
        ...prev.slice(0, 15),
      ]);
    }, 2000);

    return () => clearInterval(interval);
  }, [basePrice]);

  const maxTotal = Math.max(
    bids[bids.length - 1]?.total || 1000,
    asks[asks.length - 1]?.total || 1000
  );

  const spread = asks[0] && bids[0] ? Number((asks[0].price - bids[0].price).toFixed(4)) : 0.01;
  const spreadPercent = ((spread / basePrice) * 100).toFixed(3);

  return (
    <div
      className={`rounded-2xl p-4 border flex flex-col h-full font-mono-data text-xs ${
        isDark
          ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-100 dark:border-gray-800 font-sans">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#2962ff]" />
          <span className="font-bold text-sm">Market Depth & Tape</span>
        </div>

        <div className="flex bg-[#F0F3FA] dark:bg-[#131722] p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setActiveTab('book')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              activeTab === 'book'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-gray-500'
            }`}
          >
            DOM Book
          </button>
          <button
            onClick={() => setActiveTab('tape')}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              activeTab === 'tape'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-gray-500'
            }`}
          >
            Live Trades
          </button>
        </div>
      </div>

      {activeTab === 'book' ? (
        <div className="flex-1 flex flex-col justify-between">
          {/* Table Headers */}
          <div className="grid grid-cols-3 text-[11px] font-semibold text-[#6A6D78] pb-1 border-b border-gray-100 dark:border-gray-800 font-sans">
            <span>Price ({instrument.symbol})</span>
            <span className="text-right">Size</span>
            <span className="text-right">Total</span>
          </div>

          {/* Asks (Sells - Red) */}
          <div className="space-y-0.5 my-1">
            {asks.slice(0, 5).reverse().map((ask, idx) => {
              const depthRatio = (ask.total / maxTotal) * 100;
              return (
                <div key={`ask-${idx}`} className="relative grid grid-cols-3 py-0.5 text-[11px]">
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-[#F23645]/15 rounded-sm pointer-events-none"
                    style={{ width: `${depthRatio}%` }}
                  />
                  <span className="text-[#F23645] font-semibold">{ask.price}</span>
                  <span className="text-right text-gray-500">{ask.size}</span>
                  <span className="text-right font-medium">{ask.total}</span>
                </div>
              );
            })}
          </div>

          {/* Mid-Spread Bar */}
          <div className="py-2 my-1 px-3 bg-[#FAF8FF] dark:bg-[#131722] rounded-xl flex items-center justify-between border border-[#E0E3EB] dark:border-[#2a2e39]">
            <span className="font-bold text-sm text-[#191b24] dark:text-white">
              {basePrice.toFixed(2)}
            </span>
            <span className="text-[11px] text-[#6A6D78]">
              Spread: {spread} ({spreadPercent}%)
            </span>
          </div>

          {/* Bids (Buys - Green) */}
          <div className="space-y-0.5 my-1">
            {bids.slice(0, 5).map((bid, idx) => {
              const depthRatio = (bid.total / maxTotal) * 100;
              return (
                <div key={`bid-${idx}`} className="relative grid grid-cols-3 py-0.5 text-[11px]">
                  <div
                    className="absolute right-0 top-0 bottom-0 bg-[#089981]/15 rounded-sm pointer-events-none"
                    style={{ width: `${depthRatio}%` }}
                  />
                  <span className="text-[#089981] font-semibold">{bid.price}</span>
                  <span className="text-right text-gray-500">{bid.size}</span>
                  <span className="text-right font-medium">{bid.total}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Live Trades Stream */
        <div className="flex-1 overflow-y-auto space-y-1 my-1">
          <div className="grid grid-cols-3 text-[11px] font-semibold text-[#6A6D78] pb-1 border-b border-gray-100 dark:border-gray-800 font-sans">
            <span>Time</span>
            <span className="text-right">Price</span>
            <span className="text-right">Size</span>
          </div>

          {recentTrades.map((t) => (
            <div key={t.id} className="grid grid-cols-3 py-0.5 text-[11px]">
              <span className="text-gray-400">{t.time}</span>
              <span
                className={`text-right font-semibold ${
                  t.type === 'BUY' ? 'text-[#089981]' : 'text-[#F23645]'
                }`}
              >
                {t.price}
              </span>
              <span className="text-right text-gray-500">{t.size}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
