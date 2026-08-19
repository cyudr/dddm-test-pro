import React, { useState } from 'react';
import { MarketInstrument, Position } from '../types/market';
import { X, TrendingUp, TrendingDown, DollarSign, Shield, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { CandlestickChart } from './CandlestickChart';
import { OrderBookWidget } from './OrderBookWidget';
import { TechnicalGauge } from './TechnicalGauge';
import { generateCandles } from '../data/marketData';

interface TradingTerminalModalProps {
  instrument: MarketInstrument | null;
  onClose: () => void;
  onExecuteTrade: (position: Position) => void;
  availableCash: number;
  isDark?: boolean;
}

export const TradingTerminalModal: React.FC<TradingTerminalModalProps> = ({
  instrument,
  onClose,
  onExecuteTrade,
  availableCash,
  isDark = false,
}) => {
  const [orderSide, setOrderSide] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT' | 'STOP'>('MARKET');
  const [quantity, setQuantity] = useState<number>(10);
  const [limitPrice, setLimitPrice] = useState<number>(instrument?.price || 100);
  const [takeProfit, setTakeProfit] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [leverage, setLeverage] = useState<number>(1);
  const [showConfirmation, setShowConfirmation] = useState(false);

  if (!instrument) return null;

  const currentPrice = instrument.price;
  const executionPrice = orderType === 'MARKET' ? currentPrice : limitPrice;
  const totalCost = (executionPrice * quantity) / leverage;
  const canAfford = availableCash >= totalCost;

  // Ensure candles exist
  const candles = instrument.candles || generateCandles(instrument.price);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAfford || quantity <= 0) return;

    const newPosition: Position = {
      id: `pos-${Date.now()}`,
      symbol: instrument.symbol,
      name: instrument.name,
      type: orderSide,
      shares: quantity,
      entryPrice: executionPrice,
      currentPrice: currentPrice,
      totalCost: totalCost,
      unrealizedPnL: 0,
      unrealizedPnLPercent: 0,
      timestamp: new Date().toLocaleTimeString(),
    };

    onExecuteTrade(newPosition);
    setShowConfirmation(true);
    setTimeout(() => {
      setShowConfirmation(false);
      onClose();
    }, 1200);
  };

  const handlePercentage = (pct: number) => {
    const maxAffordableShares = Math.floor((availableCash * (pct / 100) * leverage) / currentPrice);
    setQuantity(Math.max(1, maxAffordableShares));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div
        className={`w-full max-w-6xl rounded-3xl shadow-2xl border overflow-hidden flex flex-col max-h-[95vh] ${
          isDark
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-[#FAF8FF] border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Terminal Title Bar */}
        <div className="px-6 py-4 border-b border-[#E0E3EB] dark:border-[#2a2e39] flex items-center justify-between bg-white dark:bg-[#1e222d]">
          <div className="flex items-center gap-3">
            {instrument.badgeNumber ? (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                style={{ backgroundColor: instrument.badgeColor || '#039BE5' }}
              >
                {instrument.badgeNumber}
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#dfe2f2] text-[#001550] flex items-center justify-center font-bold text-xs shrink-0">
                {instrument.symbol.substring(0, 3)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-sans">{instrument.symbol}</h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-[#2962ff] font-bold">
                  PRO TERMINAL
                </span>
              </div>
              <p className="text-xs text-[#6A6D78]">{instrument.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <span className="text-[11px] text-[#6A6D78] block">Simulated Cash Balance</span>
              <span className="text-sm font-bold font-mono-data text-[#089981]">
                ${availableCash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-[#F0F3FA] dark:hover:bg-[#2a2e39] text-[#6A6D78] transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Terminal Workspace Split */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-4 p-4">
          {/* Left Column: Interactive Chart + Gauges (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <CandlestickChart
              candles={candles}
              symbol={instrument.symbol}
              isPositive={instrument.change >= 0}
              height={380}
              isDark={isDark}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TechnicalGauge instrument={instrument} isDark={isDark} />
              <OrderBookWidget instrument={instrument} isDark={isDark} />
            </div>
          </div>

          {/* Right Column: Trade Execution Slip (4 cols) */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="bg-white dark:bg-[#1e222d] rounded-2xl border border-[#E0E3EB] dark:border-[#2a2e39] p-5 shadow-xs flex-1 flex flex-col justify-between">
              <div>
                {/* Buy / Sell Tabs */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button
                    type="button"
                    onClick={() => setOrderSide('BUY')}
                    className={`py-3 rounded-xl font-bold text-sm transition-all ${
                      orderSide === 'BUY'
                        ? 'bg-[#089981] text-white shadow-md'
                        : 'bg-[#F0F3FA] dark:bg-[#131722] text-[#6A6D78] hover:text-[#191b24]'
                    }`}
                  >
                    BUY / LONG
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderSide('SELL')}
                    className={`py-3 rounded-xl font-bold text-sm transition-all ${
                      orderSide === 'SELL'
                        ? 'bg-[#F23645] text-white shadow-md'
                        : 'bg-[#F0F3FA] dark:bg-[#131722] text-[#6A6D78] hover:text-[#191b24]'
                    }`}
                  >
                    SELL / SHORT
                  </button>
                </div>

                {/* Order Type Tabs */}
                <div className="flex bg-[#F0F3FA] dark:bg-[#131722] p-1 rounded-xl mb-4 text-xs font-semibold">
                  {(['MARKET', 'LIMIT', 'STOP'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-1.5 rounded-lg transition-all ${
                        orderType === type
                          ? 'bg-white dark:bg-[#2a2e39] text-[#191b24] dark:text-white shadow-xs'
                          : 'text-[#6A6D78]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-3.5 text-xs">
                  {/* Limit Price Input if Limit/Stop */}
                  {orderType !== 'MARKET' && (
                    <div>
                      <label className="text-[#6A6D78] font-medium block mb-1">Limit Price ($)</label>
                      <input
                        type="number"
                        step="any"
                        value={limitPrice}
                        onChange={(e) => setLimitPrice(parseFloat(e.target.value) || 0)}
                        className="w-full p-2.5 bg-[#FAF8FF] dark:bg-[#131722] border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl font-mono-data text-sm font-semibold outline-none focus:border-[#2962ff]"
                      />
                    </div>
                  )}

                  {/* Quantity Input */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[#6A6D78] font-medium">Quantity / Units</label>
                      <span className="text-[11px] text-gray-400">
                        Max: {Math.floor((availableCash * leverage) / currentPrice)}
                      </span>
                    </div>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full p-2.5 bg-[#FAF8FF] dark:bg-[#131722] border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl font-mono-data text-sm font-semibold outline-none focus:border-[#2962ff]"
                    />
                  </div>

                  {/* Percentage buttons */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {[25, 50, 75, 100].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handlePercentage(pct)}
                        className="py-1 bg-[#F0F3FA] dark:bg-[#131722] hover:bg-[#e7e7f4] rounded-lg text-[11px] font-semibold text-[#6A6D78]"
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>

                  {/* Leverage Selector */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[#6A6D78] font-medium">Margin Leverage</span>
                      <span className="font-bold text-[#2962ff] font-mono-data">{leverage}x</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      step="1"
                      value={leverage}
                      onChange={(e) => setLeverage(parseInt(e.target.value))}
                      className="w-full accent-[#2962ff]"
                    />
                  </div>

                  {/* Risk Management: TP & SL */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className="text-[#6A6D78] block mb-1 text-[11px]">Take Profit ($)</label>
                      <input
                        type="number"
                        placeholder={(currentPrice * 1.05).toFixed(2)}
                        value={takeProfit}
                        onChange={(e) => setTakeProfit(e.target.value)}
                        className="w-full p-2 bg-[#FAF8FF] dark:bg-[#131722] border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl text-xs font-mono-data outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[#6A6D78] block mb-1 text-[11px]">Stop Loss ($)</label>
                      <input
                        type="number"
                        placeholder={(currentPrice * 0.95).toFixed(2)}
                        value={stopLoss}
                        onChange={(e) => setStopLoss(e.target.value)}
                        className="w-full p-2 bg-[#FAF8FF] dark:bg-[#131722] border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl text-xs font-mono-data outline-none"
                      />
                    </div>
                  </div>
                </form>
              </div>

              {/* Order Summary & Submit */}
              <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800 space-y-2">
                <div className="flex justify-between text-xs text-[#6A6D78]">
                  <span>Total Position Value:</span>
                  <span className="font-bold font-mono-data text-[#191b24] dark:text-white">
                    ${(executionPrice * quantity).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#6A6D78]">
                  <span>Required Margin:</span>
                  <span className="font-bold font-mono-data text-[#2962ff]">
                    ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                {!canAfford && (
                  <div className="flex items-center gap-1.5 text-xs text-red-500 font-semibold bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Insufficient funds in simulator account</span>
                  </div>
                )}

                {showConfirmation ? (
                  <div className="w-full py-3 bg-[#089981] text-white rounded-xl font-bold flex items-center justify-center gap-2 animate-bounce">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Order Executed Successfully!</span>
                  </div>
                ) : (
                  <button
                    onClick={handleSubmitOrder}
                    disabled={!canAfford}
                    className={`w-full py-3.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all active:scale-98 ${
                      orderSide === 'BUY'
                        ? 'bg-[#089981] hover:bg-[#078873]'
                        : 'bg-[#F23645] hover:bg-[#d82a38]'
                    } ${!canAfford ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    Place {orderSide} Order ({quantity} {instrument.symbol})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
