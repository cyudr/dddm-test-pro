import React from 'react';
import { Position } from '../types/market';
import { X, TrendingUp, TrendingDown, Trash2, RotateCcw, Wallet, Briefcase } from 'lucide-react';

interface PortfolioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  positions: Position[];
  availableCash: number;
  onClosePosition: (id: string) => void;
  onResetPortfolio: () => void;
  isDark?: boolean;
}

export const PortfolioDrawer: React.FC<PortfolioDrawerProps> = ({
  isOpen,
  onClose,
  positions,
  availableCash,
  onClosePosition,
  onResetPortfolio,
  isDark = false,
}) => {
  if (!isOpen) return null;

  const totalPositionsValue = positions.reduce((acc, p) => acc + p.currentPrice * p.shares, 0);
  const totalUnrealizedPnL = positions.reduce((acc, p) => acc + p.unrealizedPnL, 0);
  const totalAccountEquity = availableCash + totalPositionsValue;
  const isOverallGain = totalUnrealizedPnL >= 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-fadeIn">
      <div
        className={`w-full max-w-md h-full shadow-2xl border-l flex flex-col ${
          isDark
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#E0E3EB] dark:border-[#2a2e39] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-[#2962ff] flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Paper Trading Account</h3>
              <span className="text-xs text-[#6A6D78]">Real-time Portfolio Tracker</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Equity Overview Card */}
        <div className="p-5 border-b border-[#E0E3EB] dark:border-[#2a2e39] bg-[#FAF8FF] dark:bg-[#1e222d]">
          <div className="text-xs text-[#6A6D78] font-medium">Net Account Equity</div>
          <div className="text-2xl font-bold font-mono-data mt-0.5">
            ${totalAccountEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#E0E3EB] dark:border-[#2a2e39] text-xs font-mono-data">
            <div>
              <span className="text-[#6A6D78] block">Available Cash:</span>
              <span className="font-bold text-sm">
                ${availableCash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div>
              <span className="text-[#6A6D78] block">Unrealized P&L:</span>
              <span
                className={`font-bold text-sm flex items-center gap-1 ${
                  isOverallGain ? 'text-[#089981]' : 'text-[#F23645]'
                }`}
              >
                {isOverallGain ? '+' : ''}${totalUnrealizedPnL.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Positions List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6A6D78] px-1">
            <span>Open Positions ({positions.length})</span>
            {positions.length > 0 && (
              <button
                onClick={onResetPortfolio}
                className="flex items-center gap-1 text-red-500 hover:underline"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            )}
          </div>

          {positions.length === 0 ? (
            <div className="py-16 text-center text-[#6A6D78]">
              <Wallet className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">No open positions</p>
              <p className="text-xs mt-1">Open the Pro Terminal on any symbol to place simulated trades.</p>
            </div>
          ) : (
            positions.map((pos) => {
              const isProfit = pos.unrealizedPnL >= 0;
              return (
                <div
                  key={pos.id}
                  className="bg-white dark:bg-[#1e222d] p-3.5 rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39] shadow-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm font-sans">{pos.symbol}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            pos.type === 'BUY'
                              ? 'bg-green-100 dark:bg-green-900/30 text-[#089981]'
                              : 'bg-red-100 dark:bg-red-900/30 text-[#F23645]'
                          }`}
                        >
                          {pos.type}
                        </span>
                        <span className="text-xs font-mono-data text-gray-400">
                          {pos.shares} units
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mt-1 font-mono-data">
                        Entry: ${pos.entryPrice.toFixed(2)} → Current: ${pos.currentPrice.toFixed(2)}
                      </div>
                    </div>

                    <button
                      onClick={() => onClosePosition(pos.id)}
                      className="text-xs px-2 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 rounded-lg font-semibold transition-colors"
                      title="Close position"
                    >
                      Close
                    </button>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs font-mono-data">
                    <span className="text-gray-400">P&L:</span>
                    <span
                      className={`font-bold flex items-center gap-0.5 ${
                        isProfit ? 'text-[#089981]' : 'text-[#F23645]'
                      }`}
                    >
                      {isProfit ? '+' : ''}${pos.unrealizedPnL.toFixed(2)} ({isProfit ? '+' : ''}
                      {pos.unrealizedPnLPercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
