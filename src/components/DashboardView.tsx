import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  Download,
  Globe2,
  Sparkles,
} from 'lucide-react';
import {
  CAMPUS_PRESETS,
  type CampusCalculationResult,
  type CampusInputs,
} from '../data/campusFactors';
import { exportCampusCsv } from '../services/aiAgent';
import { Co2e } from './ChemText';
import type { AppTab } from './Navbar';

interface DashboardViewProps {
  inputs: CampusInputs;
  result: CampusCalculationResult;
  onNavigate: (tab: AppTab) => void;
  onLoadPreset: (presetInputs: CampusInputs) => void;
  onOpenAiReport: () => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  inputs,
  result,
  onNavigate,
  onLoadPreset,
  onOpenAiReport,
}) => {
  const hasData = result.grossEmissions > 0 || result.greenOffsets > 0;

  const badgeStyle =
    result.compliance.level === 'compliant'
      ? 'bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] border-[var(--badge-ok-border)]'
      : result.compliance.level === 'moderate'
      ? 'bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] border-[var(--badge-warn-border)]'
      : 'bg-[var(--badge-err-bg)] text-[var(--badge-err-text)] border-[var(--badge-err-border)]';

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[var(--accent-teal)]">
            Campus Workspace
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] sm:leading-[42px] font-semibold text-[var(--text-main)] mt-1">
            {inputs.campusName?.trim()
              ? `${inputs.campusName.trim()} — Dashboard`
              : 'Sustainability Dashboard'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Overview of your campus carbon inventory, benchmarks, and decarbonization tools.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Calculator className="w-4 h-4" />
            <span>{hasData ? 'Edit Campus Inputs' : 'Enter Campus Data'}</span>
          </button>

          {hasData && (
            <button
              type="button"
              onClick={onOpenAiReport}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E293B] hover:bg-[#0F172A] dark:bg-[#064E3B] dark:hover:bg-[#047857] text-white rounded-[10px] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>AI Audit Report</span>
            </button>
          )}
        </div>
      </div>

      {/* Campus Status Card */}
      {hasData ? (
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 shadow-[0_8px_24px_-6px_rgba(6,78,59,0.06)] flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-warm)]">
            <div>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {inputs.campusName?.trim() ? `${inputs.campusName.trim()} · ` : ''}
                Net Per-Capita Carbon Footprint ({fmt(inputs.headcount ?? 0)} members)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-mono text-4xl font-semibold text-[var(--text-main)] tabular-nums">
                  {fmt(result.perCapita)}
                </span>
                <span className="text-sm text-[var(--text-muted)]">
                  kg <Co2e />/capita/yr
                </span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold self-start sm:self-auto ${badgeStyle}`}
            >
              {result.compliance.level === 'compliant' ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5" />
              )}
              <span>{result.compliance.label}</span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[12px] p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Scope 1 (Direct)</div>
              <div className="font-mono text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
                {fmt(result.scope1)} kg
              </div>
            </div>
            <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[12px] p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Scope 2 (Grid)</div>
              <div className="font-mono text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
                {fmt(result.scope2)} kg
              </div>
            </div>
            <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[12px] p-3.5">
              <div className="text-xs text-[var(--text-muted)]">Scope 3 (Commute &amp; Waste)</div>
              <div className="font-mono text-base font-semibold text-[var(--text-main)] mt-1 tabular-nums">
                {fmt(result.scope3)} kg
              </div>
            </div>
            <div className="bg-[var(--badge-ok-bg)]/50 border border-[var(--badge-ok-border)] rounded-[12px] p-3.5">
              <div className="text-xs text-[var(--badge-ok-text)]">Green Offsets</div>
              <div className="font-mono text-base font-semibold text-[var(--badge-ok-text)] mt-1 tabular-nums">
                -{fmt(result.greenOffsets)} kg
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-warm)]">
            <span className="text-xs text-[var(--text-muted)]">
              Water co-benefit from solar:{' '}
              <strong className="font-mono text-[var(--accent-teal)] tabular-nums">
                {fmt(result.waterCoBenefitLiters)} L/yr
              </strong>
              {result.eui !== null && (
                <>
                  {' · '}EUI:{' '}
                  <strong className="font-mono text-[var(--text-main)] tabular-nums">
                    {result.eui.toFixed(1)} kWh/m²/yr ({result.euiStatus})
                  </strong>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={() => exportCampusCsv(inputs, result)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[8px] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export (.CSV)</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-main)]">
              Get Started with Your Campus Inventory
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Your calculator is currently blank. Start entering your own campus figures, or load a
              sample dataset below to preview the full analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-xs font-semibold cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Start with Blank Calculator</span>
            </button>

            {CAMPUS_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.inputs)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-terracotta)]" />
                <span>Load {preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Feature Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="text-left bg-[var(--bg-card)] border border-[var(--border-warm)] hover:border-[var(--accent-primary)] rounded-[16px] p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-[var(--accent-primary-soft)] flex items-center justify-center text-[var(--accent-primary)] dark:text-[var(--accent-teal)]">
              <Calculator className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--text-main)]">
              Carbon Calculator &amp; Mathematical Analysis
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Enter compulsory &amp; optional Scope 1–3 inputs, then view Scope stacked charts,
              sector share, and benchmark comparisons.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenAiReport}
          className="text-left bg-[var(--bg-card)] border border-[var(--border-warm)] hover:border-[var(--accent-primary)] rounded-[16px] p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-emerald-500/10 border border-emerald-600/20 flex items-center justify-center text-[#065F5B] dark:text-[#95D3BA]">
              <Bot className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--text-main)]">
              AI Sustainability Agent &amp; Audit Report
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Generate an executive verdict, top 3 hotspots, quantified reduction steps with ₹
              savings, and printable PDF report.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('standards')}
          className="text-left bg-[var(--bg-card)] border border-[var(--border-warm)] hover:border-[var(--accent-primary)] rounded-[16px] p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] flex items-center justify-center text-[var(--accent-primary)] dark:text-[var(--accent-teal)]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[var(--text-main)]">
              Indian Campus Benchmarks
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              Check your standing against the 1,500 kg low-carbon target, 2,000 kg national
              reference, and building EUI thresholds.
            </p>
          </div>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('sdg')}
            className="text-left bg-[var(--bg-card)] border border-[var(--border-warm)] hover:border-[var(--accent-teal)] rounded-[16px] p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[var(--badge-ok-bg)] flex items-center justify-center text-[var(--badge-ok-text)]">
                <Globe2 className="w-4 h-4" />
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-teal)]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">17 UN SDGs</h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Live impact matrix across all 3 tiers.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('methodology')}
            className="text-left bg-[var(--bg-card)] border border-[var(--border-warm)] hover:border-[var(--accent-primary)] rounded-[16px] p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] flex items-center justify-center text-[var(--accent-primary)] dark:text-[var(--accent-teal)]">
                <BookOpen className="w-4 h-4" />
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">Methodology</h3>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                CEA India &amp; IPCC AR6 factor table.
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
