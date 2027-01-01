import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Bus,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Snowflake,
  Trees,
  Zap,
} from 'lucide-react';
import { Co2e } from './ChemText';
import type { AppTab } from './Navbar';

interface LandingViewProps {
  onNavigate: (tab: AppTab) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-12 pb-16 flex flex-col gap-12">
      {/* Centered Hero */}
      <div className="max-w-[700px] mx-auto text-center flex flex-col items-center gap-5">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[var(--accent-teal)] text-xs font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>CEA India &amp; IPCC AR6 Scope 1–3 Standard</span>
        </span>

        <h1 className="font-display text-3xl sm:text-[48px] sm:leading-[54px] font-semibold tracking-tight text-[var(--text-main)]">
          Measure, Analyze &amp; Decarbonize Your College Campus
        </h1>

        <p className="text-base text-[var(--text-muted)] max-w-[58ch] leading-relaxed">
          Built on Indian CEA &amp; IPCC standards across Scope 1, 2 &amp; 3—paired with an AI
          Sustainability Agent and complete 17 UN SDG alignment.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-sm font-semibold transition-colors cursor-pointer"
          >
            <span>Start Calculating</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('standards')}
            className="px-6 py-2.5 bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[10px] text-sm font-semibold transition-colors cursor-pointer"
          >
            View Indian Benchmarks
          </button>
        </div>
      </div>

      {/* Sample Campus Carbon Scorecard */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 sm:p-8 shadow-[0_8px_24px_-6px_rgba(6,78,59,0.06)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--border-warm)]">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Sample Campus Carbon Scorecard · Balanced Indian Campus
            </div>
            <div className="flex items-baseline gap-2.5 mt-1.5">
              <span className="font-mono text-3xl sm:text-4xl font-semibold text-[var(--text-main)] tabular-nums">
                1,420
              </span>
              <span className="text-sm text-[var(--text-muted)]">
                kg <Co2e /> / capita / yr
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] border border-[var(--badge-ok-border)] rounded-full text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Within Low-Carbon Target (&le; 1,500 kg)</span>
            </span>

            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <span>Inspect Full Breakdown</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Benchmark Progress Bar (0 to 2,000 kg scale: 1,420 = 71%, 1,500 target = 75%) */}
        <div className="py-6 border-b border-[var(--border-warm)]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <span className="font-medium text-[var(--text-main)]">
              Net Per-Capita vs. Indian University Standard
            </span>
            <span className="font-mono text-[var(--text-muted)] tabular-nums">
              1,420 / 1,500 kg <Co2e /> target · 2,000 kg national ref
            </span>
          </div>
          <div className="relative w-full h-2.5 bg-[var(--bg-muted)] rounded-full overflow-visible">
            <div
              className="h-full bg-[var(--accent-primary)] dark:bg-[var(--accent-teal)] rounded-full"
              style={{ width: '71%' }}
            />
            {/* 1,500 kg Target Tick Mark at exact 75% (1500 / 2000) */}
            <div
              className="absolute -top-1 -bottom-1 w-0.5 bg-[var(--text-main)]/60"
              style={{ left: '75%' }}
              title="1,500 kg Low-Carbon Target (75% of 2,000 kg national ref)"
            />
          </div>
          <div className="relative h-5 mt-2 text-[11px] text-[var(--text-muted)] tabular-nums">
            <span className="absolute left-0">0 kg (Net-Zero)</span>
            <span
              className="absolute -translate-x-1/2 font-semibold text-[var(--text-main)] whitespace-nowrap"
              style={{ left: '75%' }}
            >
              1,500 kg Target
            </span>
            <span className="absolute right-0">2,000 kg Ref</span>
          </div>
        </div>

        {/* 4 Micro-metric Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="bg-[var(--bg-subtle)] rounded-[12px] p-4 border border-[var(--border-warm)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                Grid &amp; Direct Energy
              </span>
              <Zap className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-teal)]" />
            </div>
            <div className="font-mono text-2xl font-semibold text-[var(--text-main)] tabular-nums">
              680 kg
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              <Co2e />/capita · Scope 1 &amp; 2
            </span>
          </div>

          <div className="bg-[var(--bg-subtle)] rounded-[12px] p-4 border border-[var(--border-warm)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                HVAC Refrigerants
              </span>
              <Snowflake className="w-4 h-4 text-[var(--accent-terracotta)]" />
            </div>
            <div className="font-mono text-2xl font-semibold text-[var(--text-main)] tabular-nums">
              310 kg
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              <Co2e />/capita · IPCC AR6 GWP
            </span>
          </div>

          <div className="bg-[var(--bg-subtle)] rounded-[12px] p-4 border border-[var(--border-warm)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">Daily Commute</span>
              <Bus className="w-4 h-4 text-[var(--text-muted)]" />
            </div>
            <div className="font-mono text-2xl font-semibold text-[var(--text-main)] tabular-nums">
              540 kg
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              <Co2e />/capita · 220 active days
            </span>
          </div>

          <div className="bg-[var(--badge-ok-bg)]/55 rounded-[12px] p-4 border border-[var(--badge-ok-border)] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--badge-ok-text)]">
                Green Offsets
              </span>
              <Trees className="w-4 h-4 text-[var(--accent-teal)]" />
            </div>
            <div className="font-mono text-2xl font-semibold text-[var(--badge-ok-text)] tabular-nums">
              -110 kg
            </div>
            <span className="text-[11px] text-[var(--badge-ok-text)]">
              <Co2e />/capita · Solar &amp; Canopy
            </span>
          </div>
        </div>
      </div>

      {/* Asymmetric 1+2 Feature Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Feature Card (Large) */}
        <div className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 sm:p-8 flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-4">
            <div className="w-10 h-10 rounded-[10px] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[var(--accent-teal)] flex items-center justify-center">
              <FlaskConical className="w-5 h-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-main)]">
              Comprehensive Scope 1, 2 &amp; 3 Inventory
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-[54ch]">
              Audit 28 India-specific emission and offset factors—from CEA thermal grid electricity
              (0.675 kg CO₂/kWh) and hostel LPG to split-AC refrigerants, student commuting, and
              rooftop solar displacement.
            </p>
          </div>

          <div className="pt-4 border-t border-[var(--border-warm)] flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-main)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <span>Open Carbon Calculator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('methodology')}
              className="text-sm text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            >
              Browse 28 Emission Factors
            </button>
          </div>
        </div>

        {/* Right Column (2 Stacked Cards) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex-1 bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Indian Campus Benchmarking
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                  Compare per-capita emissions against the 1,500 kg target, 2,000 kg national
                  reference, and &le; 100 kWh/m²/yr Building EUI.
                </p>
              </div>
              <BarChart3 className="w-5 h-5 text-[var(--accent-primary)] dark:text-[var(--accent-teal)] shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('standards')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-teal)] hover:underline cursor-pointer self-start"
            >
              <span>Explore Standards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 bg-emerald-500/8 border border-emerald-600/25 rounded-[16px] p-6 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  AI Sustainability Agent
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                  Pinpoint top emission hotspots and receive practical decarbonization steps mapped
                  to all 17 UN SDGs.
                </p>
              </div>
              <Bot className="w-5 h-5 text-[var(--accent-primary)] dark:text-[var(--accent-teal)] shrink-0" />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-teal)] hover:underline cursor-pointer self-start"
            >
              <span>View AI Recommendations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
