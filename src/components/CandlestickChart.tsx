import React, { useState, useRef } from 'react';
import { CandleData } from '../types/market';
import {
  CandlestickChart as CandleIcon,
  LineChart as LineIcon,
  Activity,
  Layers,
  Maximize2,
  Minimize2,
  TrendingUp,
  TrendingDown,
  Eye,
  Sliders,
  Crosshair
} from 'lucide-react';

interface CandlestickChartProps {
  candles: CandleData[];
  symbol: string;
  isPositive: boolean;
  height?: number;
  showIndicators?: boolean;
  isDark?: boolean;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  candles = [],
  symbol,
  isPositive,
  height = 360,
  showIndicators = true,
  isDark = false,
}) => {
  const [chartType, setChartType] = useState<'candles' | 'area' | 'line'>('candles');
  const [timeframe, setTimeframe] = useState<'1m' | '5m' | '15m' | '1h' | '1D' | '1W'>('1D');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [showEMA, setShowEMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  if (!candles || candles.length === 0) {
    return <div className="p-8 text-center text-gray-400">No chart data available.</div>;
  }

  // Calculate High/Low across visible candles
  const allHighs = candles.map((c) => c.high);
  const allLows = candles.map((c) => c.low);
  const maxPrice = Math.max(...allHighs);
  const minPrice = Math.min(...allLows);
  const priceRange = maxPrice - minPrice || 1;

  const maxVolume = Math.max(...candles.map((c) => c.volume));

  const chartWidth = 700;
  const paddingLeft = 10;
  const paddingRight = 65; // space for price Y-axis
  const usableWidth = chartWidth - paddingLeft - paddingRight;

  const mainChartHeight = showRSI ? height * 0.7 : height * 0.82;
  const volumeHeight = height * 0.16;
  const rsiHeight = showRSI ? height * 0.2 : 0;

  const candleCount = candles.length;
  const candleSlotWidth = usableWidth / candleCount;
  const candleBodyWidth = Math.max(3, candleSlotWidth * 0.65);

  // Coordinate math for price to Y
  const priceToY = (price: number) => {
    const ratio = (price - minPrice) / priceRange;
    return mainChartHeight - 15 - ratio * (mainChartHeight - 35);
  };

  // Calculate EMA 20 & EMA 50
  const ema20: number[] = [];
  const ema50: number[] = [];
  let k20 = 2 / (20 + 1);
  let k50 = 2 / (50 + 1);
  candles.forEach((c, idx) => {
    if (idx === 0) {
      ema20.push(c.close);
      ema50.push(c.close);
    } else {
      ema20.push(c.close * k20 + ema20[idx - 1] * (1 - k20));
      ema50.push(c.close * k50 + ema50[idx - 1] * (1 - k50));
    }
  });

  // Calculate basic RSI (14)
  const rsiPoints: number[] = [];
  let avgGain = 0;
  let avgLoss = 0;
  candles.forEach((c, idx) => {
    if (idx === 0) {
      rsiPoints.push(50);
    } else {
      const change = c.close - candles[idx - 1].close;
      const gain = change > 0 ? change : 0;
      const loss = change < 0 ? -change : 0;
      avgGain = (avgGain * 13 + gain) / 14;
      avgLoss = (avgLoss * 13 + loss) / 14;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsi = 100 - 100 / (1 + rs);
      rsiPoints.push(Math.min(95, Math.max(5, rsi)));
    }
  });

  // Active hover candle info
  const activeCandle = hoverIndex !== null && candles[hoverIndex] ? candles[hoverIndex] : candles[candles.length - 1];
  const activeIndex = hoverIndex !== null ? hoverIndex : candles.length - 1;
  const isUp = activeCandle.close >= activeCandle.open;
  const candleChange = activeCandle.close - activeCandle.open;
  const candleChangePercent = (candleChange / activeCandle.open) * 100;

  // Grid steps (5 horizontal price divisions)
  const priceGridSteps = [0.1, 0.3, 0.5, 0.7, 0.9].map((ratio) => {
    const p = minPrice + ratio * priceRange;
    return {
      price: p,
      y: priceToY(p),
    };
  });

  // Area Path for line/area chart mode
  const linePoints = candles.map((c, idx) => ({
    x: paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2,
    y: priceToY(c.close),
  }));

  const linePathD = linePoints.reduce(
    (acc, pt, idx) => (idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`),
    ''
  );
  const areaPathD = `${linePathD} L ${linePoints[linePoints.length - 1].x} ${mainChartHeight} L ${linePoints[0].x} ${mainChartHeight} Z`;

  // EMA paths
  const ema20PathD = ema20.reduce((acc, val, idx) => {
    const x = paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2;
    const y = priceToY(val);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  const ema50PathD = ema50.reduce((acc, val, idx) => {
    const x = paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2;
    const y = priceToY(val);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border transition-all ${
        isDark
          ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      } ${isFullscreen ? 'fixed inset-4 z-50 p-6 shadow-2xl flex flex-col' : 'p-4'}`}
    >
      {/* Top Chart Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-gray-800 text-xs">
        {/* Left: Timeframe pills */}
        <div className="flex items-center gap-1 bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl">
          {(['1m', '5m', '15m', '1h', '1D', '1W'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                timeframe === tf
                  ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                  : 'text-[#6A6D78] hover:text-[#191b24] dark:hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Center: Chart Type (Candle, Area, Line) */}
        <div className="flex items-center gap-1 bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl">
          <button
            onClick={() => setChartType('candles')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              chartType === 'candles'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-[#6A6D78] hover:text-[#191b24]'
            }`}
          >
            <CandleIcon className="w-3.5 h-3.5" />
            <span>Candles</span>
          </button>
          <button
            onClick={() => setChartType('area')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              chartType === 'area'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-[#6A6D78] hover:text-[#191b24]'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Area</span>
          </button>
          <button
            onClick={() => setChartType('line')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              chartType === 'line'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-[#6A6D78] hover:text-[#191b24]'
            }`}
          >
            <LineIcon className="w-3.5 h-3.5" />
            <span>Line</span>
          </button>
        </div>

        {/* Right: Technical Overlays & Fullscreen */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEMA(!showEMA)}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
              showEMA
                ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 text-[#2962ff]'
                : 'border-[#E0E3EB] dark:border-[#2a2e39] text-[#6A6D78]'
            }`}
          >
            EMA (20/50)
          </button>
          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
              showRSI
                ? 'bg-purple-50 dark:bg-purple-900/30 border-purple-200 text-purple-600'
                : 'border-[#E0E3EB] dark:border-[#2a2e39] text-[#6A6D78]'
            }`}
          >
            RSI (14)
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg border border-[#E0E3EB] dark:border-[#2a2e39] text-[#6A6D78] hover:text-[#191b24]"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Real-time Crosshair HUD Bar */}
      <div className="flex flex-wrap items-center gap-4 py-2 text-xs font-mono-data border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-1 font-bold text-sm font-sans text-[#191b24] dark:text-white">
          <span>{symbol}</span>
          <span className="text-xs px-1.5 py-0.2 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 font-mono-data">
            {timeframe}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span>
            <strong className="text-gray-400 font-sans">O:</strong> {activeCandle.open.toFixed(2)}
          </span>
          <span>
            <strong className="text-gray-400 font-sans">H:</strong> {activeCandle.high.toFixed(2)}
          </span>
          <span>
            <strong className="text-gray-400 font-sans">L:</strong> {activeCandle.low.toFixed(2)}
          </span>
          <span>
            <strong className="text-gray-400 font-sans">C:</strong> {activeCandle.close.toFixed(2)}
          </span>
          <span className={`font-semibold ${isUp ? 'text-[#089981]' : 'text-[#F23645]'}`}>
            {isUp ? '+' : ''}
            {candleChange.toFixed(2)} ({isUp ? '+' : ''}
            {candleChangePercent.toFixed(2)}%)
          </span>
          {showVolume && (
            <span className="text-gray-400">
              <strong className="font-sans">Vol:</strong> {(activeCandle.volume / 1000).toFixed(1)}k
            </span>
          )}
        </div>

        {showEMA && (
          <div className="hidden md:flex items-center gap-2 text-[11px]">
            <span className="text-amber-500 font-semibold">EMA(20): {ema20[activeIndex]?.toFixed(2)}</span>
            <span className="text-purple-500 font-semibold">EMA(50): {ema50[activeIndex]?.toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* SVG Canvas Area */}
      <div className="relative flex-1 w-full overflow-hidden mt-2">
        <svg
          viewBox={`0 0 ${chartWidth} ${height}`}
          className="w-full h-full select-none overflow-visible"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="pro-area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2962ff" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#2962ff" stopOpacity={0.0} />
            </linearGradient>
          </defs>

          {/* Background Horizontal Grid & Price Y-Axis Labels */}
          {priceGridSteps.map((step, idx) => (
            <g key={idx}>
              <line
                x1={paddingLeft}
                y1={step.y}
                x2={usableWidth + paddingLeft}
                y2={step.y}
                stroke={isDark ? '#2a2e39' : '#f0f3fa'}
                strokeDasharray="4 4"
              />
              <text
                x={usableWidth + paddingLeft + 8}
                y={step.y + 3}
                fill={isDark ? '#787b86' : '#6A6D78'}
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {step.price < 5 ? step.price.toFixed(4) : step.price.toFixed(2)}
              </text>
            </g>
          ))}

          {/* Area or Line Render */}
          {chartType === 'area' && (
            <>
              <path d={areaPathD} fill="url(#pro-area-grad)" />
              <path
                d={linePathD}
                fill="none"
                stroke="#2962ff"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}

          {chartType === 'line' && (
            <path
              d={linePathD}
              fill="none"
              stroke="#2962ff"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Candlestick Render */}
          {chartType === 'candles' &&
            candles.map((candle, idx) => {
              const xCenter = paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2;
              const openY = priceToY(candle.open);
              const closeY = priceToY(candle.close);
              const highY = priceToY(candle.high);
              const lowY = priceToY(candle.low);

              const candleUp = candle.close >= candle.open;
              const candleColor = candleUp ? '#089981' : '#F23645';

              const topBodyY = Math.min(openY, closeY);
              const bodyHeight = Math.max(2, Math.abs(closeY - openY));

              return (
                <g key={idx}>
                  {/* Upper & Lower Wick Line */}
                  <line
                    x1={xCenter}
                    y1={highY}
                    x2={xCenter}
                    y2={lowY}
                    stroke={candleColor}
                    strokeWidth={1.5}
                  />
                  {/* Candle Body */}
                  <rect
                    x={xCenter - candleBodyWidth / 2}
                    y={topBodyY}
                    width={candleBodyWidth}
                    height={bodyHeight}
                    fill={candleColor}
                    rx={1}
                  />
                </g>
              );
            })}

          {/* Moving Averages (EMA 20 & EMA 50) */}
          {showEMA && (
            <>
              <path d={ema20PathD} fill="none" stroke="#f59e0b" strokeWidth={1.5} strokeLinecap="round" />
              <path d={ema50PathD} fill="none" stroke="#a855f7" strokeWidth={1.5} strokeLinecap="round" />
            </>
          )}

          {/* Volume Bars */}
          {showVolume &&
            candles.map((c, idx) => {
              const xCenter = paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2;
              const volRatio = c.volume / maxVolume;
              const barH = volRatio * volumeHeight;
              const y = mainChartHeight - barH;
              const color = c.close >= c.open ? '#089981' : '#F23645';

              return (
                <rect
                  key={`vol-${idx}`}
                  x={xCenter - candleBodyWidth / 2}
                  y={y}
                  width={candleBodyWidth}
                  height={barH}
                  fill={color}
                  opacity={0.3}
                />
              );
            })}

          {/* RSI Sub-Panel */}
          {showRSI && (
            <g transform={`translate(0, ${mainChartHeight + 10})`}>
              <line x1={paddingLeft} y1={0} x2={usableWidth + paddingLeft} y2={0} stroke="#E0E3EB" />
              <line x1={paddingLeft} y1={rsiHeight * 0.3} x2={usableWidth + paddingLeft} y2={rsiHeight * 0.3} stroke="#F23645" strokeDasharray="2 2" opacity={0.6} />
              <line x1={paddingLeft} y1={rsiHeight * 0.7} x2={usableWidth + paddingLeft} y2={rsiHeight * 0.7} stroke="#089981" strokeDasharray="2 2" opacity={0.6} />
              <text x={usableWidth + paddingLeft + 8} y={rsiHeight * 0.3 + 3} fill="#787b86" fontSize="9">70</text>
              <text x={usableWidth + paddingLeft + 8} y={rsiHeight * 0.7 + 3} fill="#787b86" fontSize="9">30</text>
              <path
                d={rsiPoints.reduce((acc, val, idx) => {
                  const x = paddingLeft + idx * candleSlotWidth + candleSlotWidth / 2;
                  const y = rsiHeight - (val / 100) * rsiHeight;
                  return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
                }, '')}
                fill="none"
                stroke="#a855f7"
                strokeWidth={1.8}
              />
            </g>
          )}

          {/* Crosshair Cursor & Price Axis Pill */}
          {hoverIndex !== null && candles[hoverIndex] && (
            <g>
              {/* Vertical Time Line */}
              <line
                x1={paddingLeft + hoverIndex * candleSlotWidth + candleSlotWidth / 2}
                y1={0}
                x2={paddingLeft + hoverIndex * candleSlotWidth + candleSlotWidth / 2}
                y2={height}
                stroke={isDark ? '#787b86' : '#191b24'}
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              {/* Horizontal Price Line */}
              <line
                x1={paddingLeft}
                y1={priceToY(candles[hoverIndex].close)}
                x2={usableWidth + paddingLeft}
                y2={priceToY(candles[hoverIndex].close)}
                stroke={isDark ? '#787b86' : '#191b24'}
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              {/* Price Tag Bubble on Y-Axis */}
              <g transform={`translate(${usableWidth + paddingLeft + 4}, ${priceToY(candles[hoverIndex].close) - 8})`}>
                <rect width={55} height={16} rx={3} fill="#2962ff" />
                <text x={28} y={11} fill="#ffffff" fontSize="10" textAnchor="middle" fontFamily="JetBrains Mono" fontWeight="bold">
                  {candles[hoverIndex].close.toFixed(2)}
                </text>
              </g>
            </g>
          )}

          {/* Invisible interactive column trigger rects */}
          {candles.map((_, idx) => (
            <rect
              key={`trigger-${idx}`}
              x={paddingLeft + idx * candleSlotWidth}
              y={0}
              width={candleSlotWidth}
              height={height}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIndex(idx)}
            />
          ))}
        </svg>
      </div>

      {/* Chart Footer: Indicator legend & timestamp */}
      <div className="flex items-center justify-between pt-2 text-[11px] text-[#6A6D78] font-mono-data">
        <span>TradingView Engine v4.2 • Real-Time Stream</span>
        <span>{candles[0]?.time} — {candles[candles.length - 1]?.time}</span>
      </div>
    </div>
  );
};
