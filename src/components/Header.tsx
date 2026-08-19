import React, { useState } from 'react';
import { Search, Globe, User, Menu, X, ChevronDown, Check, Moon, Sun, Briefcase, Bell } from 'lucide-react';

interface HeaderProps {
  onOpenSearch: () => void;
  activeNavTab: string;
  setActiveNavTab: (tab: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenPortfolio: () => void;
  openPositionsCount: number;
  availableCash: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  activeNavTab,
  setActiveNavTab,
  isDark,
  onToggleTheme,
  onOpenPortfolio,
  openPositionsCount,
  availableCash,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('EN');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const languages = [
    { code: 'EN', name: 'English (US)' },
    { code: 'ES', name: 'Español' },
    { code: 'DE', name: 'Deutsch' },
    { code: 'FR', name: 'Français' },
    { code: 'JA', name: '日本語' },
    { code: 'ZH', name: '简体中文' },
  ];

  const navLinks = ['Products', 'Community', 'Markets', 'Brokers', 'More'];

  return (
    <header
      className={`sticky top-0 z-40 border-b w-full transition-colors ${
        isDark
          ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex justify-between items-center">
        {/* Left section: Logo + Search + Nav items */}
        <div className="flex items-center gap-8">
          {/* TradingView Official Vector Logo */}
          <button
            onClick={() => {
              setActiveNavTab('Markets');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 text-left shrink-0"
            aria-label="TradingView Home"
          >
            <svg fill="none" height="26" viewBox="0 0 36 26" width="36" xmlns="http://www.w3.org/2000/svg">
              <path d="M14.0041 26H9.15576L16.2974 5.34094H21.1457L14.0041 26Z" fill={isDark ? '#ffffff' : '#131722'} />
              <path
                d="M26.4716 5.34094H31.3199L27.4206 17.5255C26.5448 20.2647 25.1099 22.6105 23.116 24.563C21.122 26.5154 18.6657 27.4916 15.7469 27.4916V22.6433C17.3879 22.6433 18.7845 22.0911 19.9366 20.9868C21.0887 19.8824 21.8211 18.4714 22.1337 16.7536L26.4716 5.34094Z"
                fill={isDark ? '#ffffff' : '#131722'}
              />
              <path d="M0 5.34094H12.4497V10.1893H4.84833V26H0V5.34094Z" fill={isDark ? '#ffffff' : '#131722'} />
            </svg>
          </button>

          {/* Search Bar matching the design */}
          <div
            onClick={onOpenSearch}
            className="relative hidden lg:flex items-center cursor-pointer group"
          >
            <Search className="w-4 h-4 absolute left-3.5 text-[#6A6D78] group-hover:text-[#191b24] dark:group-hover:text-white transition-colors" />
            <input
              type="text"
              readOnly
              value=""
              placeholder="Search (Ctrl+K)"
              className={`pl-10 pr-4 py-2 border-none rounded-full text-sm font-normal w-64 cursor-pointer outline-none transition-all placeholder-[#6A6D78] ${
                isDark
                  ? 'bg-[#1e222d] hover:bg-[#2a2e39] text-white'
                  : 'bg-[#F0F3FA] hover:bg-[#e7e7f4] text-[#191b24]'
              }`}
            />
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 h-16">
            {navLinks.map((link) => {
              const isActive = activeNavTab === link;
              return (
                <button
                  key={link}
                  onClick={() => setActiveNavTab(link)}
                  className={`text-sm font-medium transition-colors relative flex items-center h-full ${
                    isActive
                      ? 'text-[#2962ff] font-bold'
                      : isDark
                      ? 'text-[#787b86] hover:text-white'
                      : 'text-[#434656] hover:text-[#191b24]'
                  }`}
                >
                  {link}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2962ff]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right section: Theme Toggle, Portfolio, Language, Profile, Get started */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Paper Trading Portfolio Trigger */}
          <button
            onClick={onOpenPortfolio}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              isDark
                ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc] hover:bg-[#2a2e39]'
                : 'bg-[#FAF8FF] border-[#E0E3EB] text-[#191b24] hover:bg-[#F0F3FA]'
            }`}
            title="Open Paper Trading Portfolio"
          >
            <Briefcase className="w-4 h-4 text-[#2962ff]" />
            <span className="hidden sm:inline font-mono-data font-bold">
              ${(availableCash / 1000).toFixed(1)}k
            </span>
            {openPositionsCount > 0 && (
              <span className="px-1.5 py-0.2 bg-[#089981] text-white text-[10px] rounded-full font-bold">
                {openPositionsCount}
              </span>
            )}
          </button>

          {/* Theme Switcher (Dark / Light) */}
          <button
            onClick={onToggleTheme}
            className={`p-2 rounded-full border transition-colors ${
              isDark
                ? 'border-[#2a2e39] text-amber-400 hover:bg-[#1e222d]'
                : 'border-[#E0E3EB] text-[#434656] hover:bg-[#F0F3FA]'
            }`}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Mobile Search Button */}
          <button
            onClick={onOpenSearch}
            className="lg:hidden p-2 text-[#434656] dark:text-gray-300 hover:bg-[#F0F3FA] dark:hover:bg-[#1e222d] rounded-full"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Language Picker Dropdown */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className={`hidden md:flex items-center gap-1 px-2 py-1 rounded-md transition-colors ${
                isDark
                  ? 'text-[#787b86] hover:text-white hover:bg-[#1e222d]'
                  : 'text-[#434656] hover:text-[#191b24] hover:bg-[#F0F3FA]'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{currentLang}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-60" />
            </button>

            {langMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-44 rounded-xl shadow-xl border py-1 z-50 ${
                  isDark
                    ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
                    : 'bg-white border-[#E0E3EB] text-[#191b24]'
                }`}
              >
                {languages.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => {
                      setCurrentLang(l.code);
                      setLangMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#2962ff]/10"
                  >
                    <span>{l.name}</span>
                    {currentLang === l.code && <Check className="w-3.5 h-3.5 text-[#2962ff]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Profile User Icon */}
          <button
            onClick={() => setAuthModalOpen(true)}
            className="p-2 text-[#434656] dark:text-gray-300 hover:bg-[#F0F3FA] dark:hover:bg-[#1e222d] rounded-full transition-colors"
            aria-label="User account"
          >
            <User className="w-5 h-5" />
          </button>

          {/* Get Started Button */}
          <button
            onClick={() => setAuthModalOpen(true)}
            className="bg-[#2962ff] text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-[#004ee8] active:scale-95 transition-all shadow-sm"
          >
            Get started
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#434656] dark:text-gray-300 rounded-lg"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className={`md:hidden border-t px-6 py-4 space-y-3 ${
            isDark ? 'bg-[#131722] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          {navLinks.map((link) => (
            <button
              key={link}
              onClick={() => {
                setActiveNavTab(link);
                setMobileMenuOpen(false);
              }}
              className={`block w-full text-left py-2 text-sm font-medium ${
                activeNavTab === link ? 'text-[#2962ff] font-bold' : 'text-[#434656] dark:text-gray-300'
              }`}
            >
              {link}
            </button>
          ))}
        </div>
      )}

      {/* Quick Sign-In / Get Started Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div
            className={`rounded-2xl shadow-2xl border p-6 max-w-sm w-full relative ${
              isDark
                ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
                : 'bg-white border-[#E0E3EB] text-[#191b24]'
            }`}
          >
            <button
              onClick={() => setAuthModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/30 text-[#2962ff] flex items-center justify-center mx-auto mb-3">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">TradingView Pro Experience</h3>
              <p className="text-xs text-[#6A6D78] mt-1">
                Access advanced multi-chart layouts, institutional Level 2 DOM, and paper trading.
              </p>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => setAuthModalOpen(false)}
                className="w-full py-2.5 px-4 bg-[#2962ff] text-white rounded-xl text-sm font-semibold hover:bg-[#004ee8] transition-all"
              >
                Sign In with Google / Email
              </button>
              <button
                onClick={() => setAuthModalOpen(false)}
                className="w-full py-2.5 px-4 border border-[#E0E3EB] dark:border-[#2a2e39] rounded-xl text-sm font-semibold hover:bg-[#F0F3FA] dark:hover:bg-[#131722] transition-all"
              >
                Continue with Paper Account
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
