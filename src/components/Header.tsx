import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onNavigate: (section: string) => void;
  onWriteClick: () => void;
}

const NAV_ITEMS = [
  { label: 'Stories', target: 'featured' },
  { label: 'Essays', target: 'essays' },
  { label: 'Archive', target: 'archive' },
  { label: 'About', target: 'about' },
];

export function Header({ onNavigate, onWriteClick }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/95 dark:bg-[#141311]/95 backdrop-blur-sm border-b border-[#e5dfd5] dark:border-[#2c2925]">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('top')}
          className="font-serif text-[22px] font-medium tracking-tight text-[#1c1917] dark:text-[#f5f2ec] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d] focus-visible:ring-offset-2"
        >
          Sukhi Journal
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534e] dark:text-[#b5afa5]"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNav(item.target)}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#1c1917] dark:hover:text-[#f5f2ec] transition-colors cursor-pointer after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 hover:after:w-full after:bg-[#14532d] dark:after:bg-[#86efac] after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onWriteClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d] focus-visible:ring-offset-2"
          >
            Write a Post
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1c1917] dark:text-[#f5f2ec] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532d]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#e5dfd5] dark:border-[#2c2925] bg-[#fbf9f5] dark:bg-[#141311] px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.target}
              type="button"
              onClick={() => handleNav(item.target)}
              className="block w-full text-left py-2.5 text-sm font-medium text-[#1c1917] dark:text-[#f5f2ec] border-b border-[#e5dfd5]/60 dark:border-[#2c2925] last:border-b-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onWriteClick();
              }}
              className="w-full py-2.5 px-4 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer"
            >
              Write a Post
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
