import React from 'react';

interface FooterProps {
  isDark?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ isDark = false }) => {
  const footerLinks = [
    'Products',
    'Community',
    'Markets',
    'Brokers',
    'News',
    'Features',
    'About',
    'Terms of use',
    'Privacy policy',
    'Cookie policy',
  ];

  return (
    <footer
      className={`border-t py-16 px-6 mt-auto transition-colors ${
        isDark
          ? 'bg-[#131722] border-[#2a2e39] text-[#787b86]'
          : 'bg-[#faf8ff] border-[#E0E3EB] text-[#434656]'
      }`}
    >
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="text-sm">
          © 2024 TradingView, Inc. • Professional Workstation
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {footerLinks.map((item) => (
            <a
              key={item}
              href="#"
              onClick={(e) => e.preventDefault()}
              className={`text-sm transition-colors duration-150 hover:underline ${
                isDark ? 'hover:text-white' : 'hover:text-[#191b24]'
              }`}
            >
              {item}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

