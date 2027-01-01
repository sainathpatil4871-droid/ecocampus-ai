import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Calculator,
  Download,
  Globe2,
  LayoutDashboard,
  Leaf,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import type { CampusCalculationResult, CampusInputs } from '../data/campusFactors';
import { exportCampusCsv } from '../services/aiAgent';
import type { AppTab } from './Navbar';
import { ThemeToggle, type ThemeMode } from './ThemeToggle';

interface SaasLayoutProps {
  activeTab: Exclude<AppTab, 'landing'>;
  onNavigate: (tab: AppTab) => void;
  onOpenAiReport: () => void;
  inputs: CampusInputs;
  result: CampusCalculationResult;
  theme: ThemeMode;
  onToggleTheme: () => void;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{
  id: Exclude<AppTab, 'landing'>;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'standards', label: 'Indian Standards', icon: BarChart3 },
  { id: 'sdg', label: 'SDG Mapping', icon: Globe2 },
  { id: 'methodology', label: 'Methodology', icon: BookOpen },
];

export const SaasLayout: React.FC<SaasLayoutProps> = ({
  activeTab,
  onNavigate,
  onOpenAiReport,
  inputs,
  result,
  theme,
  onToggleTheme,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const hasData = result.grossEmissions > 0 || result.greenOffsets > 0;

  const currentTitle =
    SIDEBAR_ITEMS.find((item) => item.id === activeTab)?.label ?? 'Dashboard';

  const handleNav = (tab: AppTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-page)] text-[var(--text-main)]">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[var(--bg-card)] border-r border-[var(--border-warm)] sticky top-0 h-screen">
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[var(--border-warm)] flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-[var(--accent-primary)] text-white">
              <Leaf className="w-4 h-4" />
            </span>
            <div className="text-left">
              <div className="font-display text-sm font-semibold text-[var(--text-main)] leading-none">
                EcoCampus AI
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate max-w-[155px]">
                {inputs.campusName?.trim() || 'Sustainability Workspace'}
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-4 flex flex-col gap-1">
          <div className="px-3 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Workspace
          </div>
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'dashboard' && hasData && (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold tabular-nums ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)]'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {Math.round(result.perCapita).toLocaleString('en-IN')} kg
                  </span>
                )}
              </button>
            );
          })}

          <div className="mt-4 px-3 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Reports &amp; AI
          </div>
          <button
            type="button"
            onClick={onOpenAiReport}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#1E293B] dark:text-[#95D3BA] bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-600/20 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0 text-[#065F5B] dark:text-[#95D3BA]" />
            <span>AI Audit Report</span>
          </button>

          {hasData && (
            <button
              type="button"
              onClick={() => exportCampusCsv(inputs, result)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Export Data (.CSV)</span>
            </button>
          )}
        </nav>

        {/* Bottom Status + Back to Home */}
        <div className="p-3 border-t border-[var(--border-warm)] flex flex-col gap-2">
          {hasData && (
            <div className="px-3 py-2.5 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-warm)]">
              <div className="text-[11px] text-[var(--text-muted)]">Net Per-Capita</div>
              <div className="font-mono text-sm font-semibold text-[var(--text-main)] tabular-nums">
                {Math.round(result.perCapita).toLocaleString('en-IN')} kg CO₂e/yr
              </div>
              <div className="text-[11px] font-medium text-[var(--accent-teal)] mt-0.5">
                {result.compliance.shortLabel}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleNav('landing')}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-[10px] text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home Page</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[var(--bg-card)] h-full border-r border-[var(--border-warm)] flex flex-col z-10">
            <div className="h-16 px-4 border-b border-[var(--border-warm)] flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-[var(--accent-primary)] text-white">
                  <Leaf className="w-4 h-4" />
                </span>
                <span className="font-display text-sm font-semibold text-[var(--text-main)]">
                  EcoCampus AI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 flex flex-col gap-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] text-sm font-medium cursor-pointer ${
                      isActive
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'dashboard' && hasData && (
                      <span className="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 tabular-nums">
                        {Math.round(result.perCapita).toLocaleString('en-IN')} kg
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAiReport();
                }}
                className="mt-2 w-full flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[#1E293B] dark:text-[#95D3BA] bg-emerald-500/10 border border-emerald-600/20 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>AI Audit Report</span>
              </button>
            </nav>

            <div className="p-3 border-t border-[var(--border-warm)]">
              <button
                type="button"
                onClick={() => handleNav('landing')}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-[10px] text-xs font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Home Page</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Workspace Top Bar */}
        <header className="no-print h-16 bg-[var(--bg-card)]/90 backdrop-blur-sm border-b border-[var(--border-warm)] px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 rounded-[8px] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-base font-semibold text-[var(--text-main)]">
              {currentTitle}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {hasData && (
              <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-warm)] font-mono text-xs font-medium text-[var(--text-main)] tabular-nums">
                {Math.round(result.perCapita).toLocaleString('en-IN')} kg CO₂e/capita
              </span>
            )}
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onOpenAiReport}
              title={
                hasData
                  ? 'Generate AI Sustainability Audit Report'
                  : 'Enter campus data or load a sample first'
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-semibold transition-colors cursor-pointer ${
                hasData
                  ? 'bg-[#1E293B] hover:bg-[#0F172A] dark:bg-[#064E3B] dark:hover:bg-[#047857] text-white shadow-xs'
                  : 'bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] text-[var(--text-muted)] border border-[var(--border-warm)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Analyze with AI</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 no-print">{children}</main>
      </div>
    </div>
  );
};
