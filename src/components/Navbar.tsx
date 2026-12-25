import React from 'react';
import { Calculator, Leaf } from 'lucide-react';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

export type AppTab = 'landing' | 'dashboard' | 'calculator' | 'standards' | 'sdg' | 'methodology';

interface NavbarProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_LINKS: Array<{ id: AppTab; label: string }> = [
  { id: 'calculator', label: 'Calculator' },
  { id: 'standards', label: 'Indian Standards' },
  { id: 'sdg', label: 'SDG Mapping' },
  { id: 'methodology', label: 'Methodology' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigate,
  theme,
  onToggleTheme,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 bg-[var(--bg-page)]/95 backdrop-blur-sm border-b border-[var(--border-warm)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Left Logo */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2.5 text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[var(--accent-primary)] text-white shadow-xs">
            <Leaf className="w-5 h-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-[var(--text-main)]">
            EcoCampus AI
          </span>
        </button>

        {/* Center Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`text-sm font-semibold transition-colors cursor-pointer py-1 border-b-2 ${
                  isActive
                    ? 'text-[var(--accent-primary)] border-[var(--accent-primary)]'
                    : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[6px] text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>Launch Calculator</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-[var(--border-warm)] px-4 py-2 flex items-center gap-4 overflow-x-auto">
        {NAV_LINKS.map((link) => {
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`text-xs font-semibold whitespace-nowrap px-2.5 py-1 rounded-[6px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
