import React, { useState } from 'react';
import { ChevronDown, Check, Globe } from 'lucide-react';
import { MarketCategory, RegionOption } from '../types/market';
import { CATEGORIES, REGIONS } from '../data/marketData';

interface HeroMarketsProps {
  selectedCategory: MarketCategory;
  onSelectCategory: (category: MarketCategory) => void;
  selectedRegion: RegionOption;
  onSelectRegion: (region: RegionOption) => void;
  isDark?: boolean;
}

export const HeroMarkets: React.FC<HeroMarketsProps> = ({
  selectedCategory,
  onSelectCategory,
  selectedRegion,
  onSelectRegion,
  isDark = false,
}) => {
  const [regionDropdownOpen, setRegionDropdownOpen] = useState(false);

  return (
    <div className="text-center mb-12 relative">
      {/* Title with Dropdown Trigger matching screenshot */}
      <div className="relative inline-block mb-8">
        <button
          onClick={() => setRegionDropdownOpen(!regionDropdownOpen)}
          className={`text-4xl md:text-5xl lg:text-[56px] font-bold tracking-tight hover:text-[#2962ff] transition-colors flex items-center justify-center gap-2 mx-auto select-none ${
            isDark ? 'text-white' : 'text-[#191b24]'
          }`}
        >
          <span>Markets, everywhere</span>
          <ChevronDown
            className={`w-9 h-9 md:w-11 md:h-11 transition-transform duration-200 ${
              regionDropdownOpen ? 'rotate-180 text-[#2962ff]' : isDark ? 'text-white' : 'text-[#191b24]'
            }`}
          />
        </button>

        {/* Region / Geographic Filter Dropdown */}
        {regionDropdownOpen && (
          <div
            className={`absolute left-1/2 -translate-x-1/2 mt-3 w-80 rounded-2xl shadow-xl border p-2 z-30 text-left animate-fadeIn ${
              isDark
                ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
                : 'bg-white border-[#E0E3EB] text-[#191b24]'
            }`}
          >
            <div className="px-3 py-2 text-xs font-semibold text-[#6A6D78] uppercase tracking-wider border-b border-gray-100 dark:border-gray-800 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> Select Region / Exchange Group
            </div>
            <div className="py-1 space-y-0.5 max-h-64 overflow-y-auto">
              {REGIONS.map((region) => {
                const isSelected = selectedRegion.id === region.id;
                return (
                  <button
                    key={region.id}
                    onClick={() => {
                      onSelectRegion(region);
                      setRegionDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-sm flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-[#2962ff]/15 text-[#2962ff] font-semibold'
                        : isDark
                        ? 'text-[#d1d4dc] hover:bg-[#2a2e39]'
                        : 'text-[#191b24] hover:bg-[#F0F3FA]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-lg">{region.flag}</span>
                      <span>{region.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#6A6D78]">{region.indicesCount} markets</span>
                      {isSelected && <Check className="w-4 h-4 text-[#2962ff]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Pill category container matching HTML & Screenshot */}
      <div
        className={`flex flex-wrap justify-center gap-1.5 p-1.5 border rounded-full max-w-4xl mx-auto overflow-x-auto shadow-sm ${
          isDark
            ? 'bg-[#1e222d] border-[#2a2e39]'
            : 'bg-white border-[#E0E3EB]'
        }`}
      >
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-150 ${
                isActive
                  ? isDark
                    ? 'bg-[#2a2e39] text-white font-semibold shadow-xs'
                    : 'bg-[#e1e1ee] text-[#191b24] font-semibold shadow-xs'
                  : isDark
                  ? 'text-[#787b86] hover:bg-[#2a2e39] hover:text-white'
                  : 'text-[#434656] hover:bg-[#F0F3FA] hover:text-[#191b24]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

