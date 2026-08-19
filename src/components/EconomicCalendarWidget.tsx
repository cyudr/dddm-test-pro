import React, { useState } from 'react';
import { Newspaper, Calendar, Globe, ExternalLink, Clock, Flame } from 'lucide-react';
import { BREAKING_NEWS, ECONOMIC_CALENDAR } from '../data/marketData';
import { NewsItem } from '../types/market';

interface EconomicCalendarWidgetProps {
  onSelectSymbol?: (symbolStr: string) => void;
  isDark?: boolean;
  liveNews?: NewsItem[];
}

export const EconomicCalendarWidget: React.FC<EconomicCalendarWidgetProps> = ({
  onSelectSymbol,
  isDark = false,
  liveNews,
}) => {
  const [activeTab, setActiveTab] = useState<'news' | 'calendar'>('news');

  const newsData = liveNews && liveNews.length > 0 ? liveNews : BREAKING_NEWS;

  return (
    <div
      className={`rounded-2xl border p-6 mb-14 ${
        isDark
          ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-[#2962ff] flex items-center justify-center">
            {activeTab === 'news' ? <Newspaper className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">
                {activeTab === 'news' ? 'Financial Wire & News' : 'Global Economic Calendar'}
              </h3>
              {activeTab === 'news' && liveNews && liveNews.length > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 text-green-500 font-bold border border-green-500/20">
                  LIVE FEED
                </span>
              )}
            </div>
            <p className="text-xs text-[#6A6D78]">
              {activeTab === 'news'
                ? 'Real-time market catalysts and macroeconomic updates from Yahoo Finance'
                : 'High-impact sovereign releases, central bank decisions & inflation metrics'}
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex bg-[#FAF8FF] dark:bg-[#131722] p-1 rounded-xl border border-[#E0E3EB] dark:border-[#2a2e39] text-xs font-semibold">
          <button
            onClick={() => setActiveTab('news')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'news'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-[#6A6D78] hover:text-[#191b24]'
            }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>Breaking News</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all ${
              activeTab === 'calendar'
                ? 'bg-white dark:bg-[#2a2e39] text-[#2962ff] shadow-xs'
                : 'text-[#6A6D78] hover:text-[#191b24]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Economic Calendar</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'news' ? (
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {newsData.map((news) => (
            <div
              key={news.id}
              onClick={() => {
                if (news.url) {
                  window.open(news.url, '_blank', 'noopener,noreferrer');
                }
              }}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8FF] dark:hover:bg-[#131722] px-2 rounded-xl transition-colors group cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#2962ff]">{news.source}</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-[#6A6D78] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {news.time}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 dark:bg-gray-800 text-gray-600">
                    {news.category}
                  </span>
                </div>
                <h4 className="font-semibold text-sm group-hover:text-[#0049db] transition-colors leading-snug">
                  {news.title}
                </h4>
              </div>

              {/* Related Symbol Badges */}
              <div className="flex items-center gap-1.5 shrink-0">
                {news.relatedSymbols && news.relatedSymbols.map((sym) => (
                  <span
                    key={sym}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSymbol?.(sym);
                    }}
                    className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-[#0049db] hover:bg-blue-100 rounded-md font-mono-data font-bold cursor-pointer transition-colors"
                  >
                    ${sym}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono-data border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-[#6A6D78] font-sans pb-2">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3">Event</th>
                <th className="py-2.5 px-3 text-center">Impact</th>
                <th className="py-2.5 px-3 text-right">Actual</th>
                <th className="py-2.5 px-3 text-right">Forecast</th>
                <th className="py-2.5 px-3 text-right">Previous</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {ECONOMIC_CALENDAR.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF8FF] dark:hover:bg-[#131722] transition-colors">
                  <td className="py-3 px-3 text-gray-500 font-semibold">{item.time}</td>
                  <td className="py-3 px-3 font-sans">
                    <span className="mr-1.5">{item.countryCode}</span>
                    <span className="font-medium">{item.country}</span>
                  </td>
                  <td className="py-3 px-3 font-sans font-bold text-[#191b24] dark:text-white">
                    {item.event}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full font-sans">
                      <Flame className="w-3 h-3 fill-current" />
                      {item.impact}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-[#089981]">
                    {item.actual || '—'}
                  </td>
                  <td className="py-3 px-3 text-right text-gray-500">{item.forecast}</td>
                  <td className="py-3 px-3 text-right text-gray-400">{item.previous}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
