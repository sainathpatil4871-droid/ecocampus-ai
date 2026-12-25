import React from 'react';
import { BarChart3, Bot, CheckCircle2, FlaskConical } from 'lucide-react';
import type { AppTab } from './Navbar';
import { Co2e } from './ChemText';

interface LandingViewProps {
  onNavigate: (tab: AppTab) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-8 pt-12 sm:pt-16 pb-16 flex flex-col gap-12">
      {/* Clean Hero Section */}
      <div className="max-w-[680px] mx-auto text-center flex flex-col items-center gap-5">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text-main)] leading-tight">
          Measure, Analyze &amp; Decarbonize Your College Campus
        </h1>

        <p className="text-base sm:text-lg text-[var(--text-muted)] leading-relaxed">
          Built on Indian CEA &amp; IPCC standards across Scope 1, 2 &amp; 3—with an AI
          Sustainability Agent and 17 UN SDG mapping.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="px-6 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[8px] text-sm font-semibold transition-colors cursor-pointer"
          >
            Start Calculating
          </button>

          <button
            type="button"
            onClick={() => onNavigate('standards')}
            className="px-6 py-2.5 bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[8px] text-sm font-semibold transition-colors cursor-pointer"
          >
            View Indian Benchmarks
          </button>
        </div>
      </div>

      {/* Simple Sample Campus Carbon Scorecard */}
      <div className="max-w-[820px] w-full mx-auto bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-6 sm:p-7 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[var(--border-warm)]">
          <div>
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Sample Campus Carbon Scorecard
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl sm:text-4xl font-bold text-[var(--text-main)] tabular-nums">
                1,420
              </span>
              <span className="text-sm text-[var(--text-muted)]">
                kg <Co2e />/capita/yr
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] border border-[var(--badge-ok-border)] rounded-full text-xs font-semibold self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Within Low-Carbon Target (&le; 1,500 kg)</span>
          </span>
        </div>

        {/* Benchmark Bar */}
        <div className="py-5 border-b border-[var(--border-warm)]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-[var(--text-muted)]">
              Net Per-Capita vs. Indian University Standard
            </span>
            <span className="font-semibold text-[var(--text-main)] tabular-nums">
              1,420 / 1,500 kg <Co2e />
            </span>
          </div>
          <div className="w-full h-2.5 bg-[var(--bg-muted)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent-teal)] rounded-full"
              style={{ width: '94.6%' }}
            />
          </div>
        </div>

        {/* Simple 4-item Equation Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5">
          <div className="bg-[var(--bg-subtle)] rounded-[8px] p-3.5 border border-[var(--border-warm)]">
            <div className="text-xs text-[var(--text-muted)]">Energy</div>
            <div className="text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
              680 kg <Co2e />
            </div>
          </div>
          <div className="bg-[var(--bg-subtle)] rounded-[8px] p-3.5 border border-[var(--border-warm)]">
            <div className="text-xs text-[var(--text-muted)]">Refrigerants</div>
            <div className="text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
              310 kg <Co2e />
            </div>
          </div>
          <div className="bg-[var(--bg-subtle)] rounded-[8px] p-3.5 border border-[var(--border-warm)]">
            <div className="text-xs text-[var(--text-muted)]">Commute</div>
            <div className="text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
              540 kg <Co2e />
            </div>
          </div>
          <div className="bg-[var(--bg-subtle)] rounded-[8px] p-3.5 border border-[var(--border-warm)]">
            <div className="text-xs text-[var(--text-muted)]">Green Offsets</div>
            <div className="text-base font-semibold text-[var(--accent-teal)] mt-1 tabular-nums">
              -110 kg <Co2e />
            </div>
          </div>
        </div>
      </div>

      {/* Simple 3-Card Feature Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2.5">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] flex items-center justify-center text-[var(--accent-primary)]">
            <FlaskConical className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            Comprehensive Scope 1, 2 &amp; 3
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Covers grid power, fuels, AC refrigerants, commuting, waste, and green offsets.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2.5">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] flex items-center justify-center text-[var(--accent-teal)]">
            <BarChart3 className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            Indian Campus Benchmarking
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Compares your campus against the 1,500 kg target and 2,000 kg national reference.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2.5">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] flex items-center justify-center text-[var(--accent-primary)]">
            <Bot className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            AI Sustainability Agent
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Finds your top emission hotspots and gives practical steps to cut carbon and costs.
          </p>
        </div>
      </div>
    </div>
  );
};
