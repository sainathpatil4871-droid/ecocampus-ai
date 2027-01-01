import React from 'react';
import { AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import {
  BENCHMARKS,
  CAMPUS_PRESETS,
  type CampusCalculationResult,
  type CampusInputs,
} from '../data/campusFactors';
import { Co2e } from './ChemText';

interface IndianStandardsViewProps {
  campusName?: string;
  result: CampusCalculationResult;
  onGoCalculator: () => void;
  onLoadPreset: (presetInputs: CampusInputs) => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

interface ThresholdBarProps {
  greenPct: number;
  amberPct: number;
  redPct: number;
  markerPct: number | null;
  markerLabel?: string;
}

const ThresholdBar: React.FC<ThresholdBarProps> = ({
  greenPct,
  amberPct,
  redPct,
  markerPct,
  markerLabel,
}) => {
  return (
    <div className="pt-1 pb-1">
      <div className="relative h-2 w-full rounded-full overflow-visible flex bg-[var(--bg-muted)]">
        <div
          className="h-full bg-emerald-600/80 rounded-l-full"
          style={{ width: `${greenPct}%` }}
        />
        <div className="h-full bg-amber-500/80" style={{ width: `${amberPct}%` }} />
        <div
          className="h-full bg-red-600/80 rounded-r-full"
          style={{ width: `${redPct}%` }}
        />
        {markerPct !== null && (
          <div
            className="absolute -top-1.5 -bottom-1.5 w-1 rounded-full bg-[var(--text-main)] ring-2 ring-[var(--bg-card)] shadow-xs"
            style={{ left: `calc(${markerPct}% - 2px)` }}
            title={markerLabel}
          />
        )}
      </div>
    </div>
  );
};

export const IndianStandardsView: React.FC<IndianStandardsViewProps> = ({
  campusName,
  result,
  onGoCalculator,
  onLoadPreset,
}) => {
  const hasData = result.grossEmissions > 0 || result.perCapita > 0;
  const perCapita = result.perCapita;
  const gap1500 = perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG;

  const perCapitaMarkerPct = hasData
    ? Math.min(98, Math.max(2, (perCapita / 2500) * 100))
    : null;
  const euiMarkerPct =
    hasData && result.eui !== null ? Math.min(98, Math.max(2, (result.eui / 200) * 100)) : null;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl sm:text-[36px] sm:leading-[42px] font-semibold text-[var(--text-main)]">
          Indian Campus Benchmarks
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          Reference thresholds calibrated for Indian college and university campuses.
        </p>
      </div>

      {/* Dynamic Standing Card vs Empty State */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {hasData ? (
          <>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                Your Campus Standing
                {campusName?.trim() ? ` · ${campusName.trim().toUpperCase()}` : ''}
              </div>
              <div className="flex flex-wrap items-baseline gap-2.5 mt-1">
                <span className="font-mono text-4xl font-semibold text-[var(--text-main)] tabular-nums">
                  {fmt(perCapita)}
                </span>
                <span className="text-sm text-[var(--text-muted)]">
                  kg <Co2e />/capita/yr (
                  {gap1500 <= 0
                    ? `${fmt(Math.abs(gap1500))} kg below target`
                    : `+${fmt(gap1500)} kg above target`}
                  )
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold ${
                  result.compliance.level === 'compliant'
                    ? 'bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] border-[var(--badge-ok-border)]'
                    : result.compliance.level === 'moderate'
                    ? 'bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] border-[var(--badge-warn-border)]'
                    : 'bg-[var(--badge-err-bg)] text-[var(--badge-err-text)] border-[var(--badge-err-border)]'
                }`}
              >
                {result.compliance.level === 'compliant' ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5" />
                )}
                <span>{result.compliance.label}</span>
              </span>

              <button
                type="button"
                onClick={onGoCalculator}
                className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                Edit Inputs
              </button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                No Campus Data Entered Yet
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">
                Enter your campus figures or load a sample preset to see your standing against
                these thresholds.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onLoadPreset(CAMPUS_PRESETS[0].inputs)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[var(--accent-teal)]" />
                <span>Load Sample Campus</span>
              </button>
              <button
                type="button"
                onClick={onGoCalculator}
                className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                Open Calculator
              </button>
            </div>
          </>
        )}
      </div>

      {/* 3 Benchmark Cards with 3-Zone Threshold Bars & Source Footers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Low-Carbon Target */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="self-start px-2.5 py-1 rounded-full bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] font-mono text-[11px] font-semibold uppercase tracking-wide">
              Low-Carbon Target
            </span>
            <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
              &le; {fmt(BENCHMARKS.TARGET_LOW_CARBON_KG)}
            </div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              kg <Co2e /> / capita / yr
            </div>

            <ThresholdBar
              greenPct={60}
              amberPct={20}
              redPct={20}
              markerPct={perCapitaMarkerPct}
              markerLabel={`Your Campus: ${fmt(perCapita)} kg CO₂e/capita/yr`}
            />

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              1.5 Ton/capita/yr. Campuses at or below this threshold meet the Indian low-carbon
              university target.
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border-warm)] text-[11px] text-[var(--text-muted)]">
            Source: CEA India / University Low-Carbon Benchmark
          </div>
        </div>

        {/* Card 2: National Reference */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="self-start px-2.5 py-1 rounded-full bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] font-mono text-[11px] font-semibold uppercase tracking-wide">
              National Reference
            </span>
            <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
              {fmt(BENCHMARKS.NATIONAL_PER_CAPITA_KG)}
            </div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              kg <Co2e /> / capita / yr
            </div>

            <ThresholdBar
              greenPct={60}
              amberPct={20}
              redPct={20}
              markerPct={perCapitaMarkerPct}
              markerLabel={`Your Campus: ${fmt(perCapita)} kg CO₂e/capita/yr`}
            />

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              2.0 Ton/capita/yr. Above 1,500 kg is Moderate; above 2,000 kg exceeds the recommended
              institutional limit.
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border-warm)] text-[11px] text-[var(--text-muted)]">
            Source: CEA India National Per-Capita Reference
          </div>
        </div>

        {/* Card 3: Building Energy (EUI) */}
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <span className="self-start px-2.5 py-1 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[var(--accent-teal)] font-mono text-[11px] font-semibold uppercase tracking-wide">
              Building Energy (EUI)
            </span>
            <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
              {hasData && result.eui !== null ? result.eui.toFixed(1) : '≤ 100'}
            </div>
            <div className="text-xs font-semibold text-[var(--text-muted)]">
              kWh / m² / yr {hasData && result.euiStatus ? `(${result.euiStatus})` : ''}
            </div>

            <ThresholdBar
              greenPct={50}
              amberPct={20}
              redPct={30}
              markerPct={euiMarkerPct}
              markerLabel={
                result.eui !== null
                  ? `Your Campus EUI: ${result.eui.toFixed(1)} kWh/m²/yr`
                  : undefined
              }
            />

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Efficient: &le; 100 · Moderate: 101–140 · High: &gt; 140 kWh/m²/yr across academic
              and hostel buildings.
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border-warm)] text-[11px] text-[var(--text-muted)]">
            Source: BEE India ECBC Educational Benchmark
          </div>
        </div>
      </div>
    </div>
  );
};
