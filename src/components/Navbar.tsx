import React from 'react';
import { LayoutGrid, Leaf } from 'lucide-react';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

export type AppTab =
  | 'landing'
  | 'dashboard'
  | 'calculator'
  | 'standards'
  | 'sdg'
  | 'methodology';

interface NavbarProps {
  activeTab: AppTab;
  onNavigate: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const NAV_LINKS: Array<{ id: Exclude<AppTab, 'landing' | 'dashboard'>; label: string }> = [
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
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Left Logo */}
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2.5 text-left rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-[var(--accent-primary)] text-white shadow-xs">
            <Leaf className="w-5 h-5" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-[var(--text-main)]">
            EcoCampus AI
          </span>
        </button>

        {/* Center Links (no active pill on landing page) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1.5">
          {NAV_LINKS.map((link) => {
            const isActive = activeTab !== 'landing' && activeTab === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className={`px-3.5 py-2 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--text-main)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Outlined "Open Workspace" so Hero CTA remains primary */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-strong)] rounded-[10px] text-sm font-semibold transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-teal)]" />
            <span>Open Workspace</span>
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="md:hidden border-t border-[var(--border-warm)] px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {NAV_LINKS.map((link) => {
          const isActive = activeTab !== 'landing' && activeTab === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onNavigate(link.id)}
              className={`text-xs font-semibold whitespace-nowrap px-3 py-1.5 rounded-[8px] transition-colors cursor-pointer ${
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
