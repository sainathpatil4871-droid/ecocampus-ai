import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { BENCHMARKS, type CampusCalculationResult } from '../data/campusFactors';
import { Co2e } from './ChemText';

interface IndianStandardsViewProps {
  campusName?: string;
  result: CampusCalculationResult;
  onGoCalculator: () => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const IndianStandardsView: React.FC<IndianStandardsViewProps> = ({
  campusName,
  result,
  onGoCalculator,
}) => {
  const hasData = result.grossEmissions > 0 || result.perCapita > 0;
  const perCapita = result.perCapita;
  const gap1500 = perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG;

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

      {/* Current Standing Card */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {hasData ? (
          <>
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                Current Standing{campusName?.trim() ? ` · ${campusName.trim().toUpperCase()}` : ''}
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
                Enter your campus figures or load a sample preset in the Calculator to see your
                standing against these thresholds.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoCalculator}
              className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[10px] text-xs font-semibold cursor-pointer shrink-0 self-start sm:self-auto"
            >
              Open Calculator
            </button>
          </>
        )}
      </div>

      {/* 3 Threshold Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col gap-3">
          <span className="self-start px-2.5 py-1 rounded-full bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] font-mono text-[11px] font-semibold uppercase tracking-wide">
            Low-Carbon Target
          </span>
          <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
            &le; {fmt(BENCHMARKS.TARGET_LOW_CARBON_KG)}
          </div>
          <div className="text-xs font-semibold text-[var(--text-muted)] pb-3 border-b border-[var(--border-warm)]">
            kg <Co2e /> / capita / yr
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            1.5 Ton/capita/yr. Campuses at or below this threshold meet the Indian low-carbon
            university target.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col gap-3">
          <span className="self-start px-2.5 py-1 rounded-full bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] font-mono text-[11px] font-semibold uppercase tracking-wide">
            National Reference
          </span>
          <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
            {fmt(BENCHMARKS.NATIONAL_PER_CAPITA_KG)}
          </div>
          <div className="text-xs font-semibold text-[var(--text-muted)] pb-3 border-b border-[var(--border-warm)]">
            kg <Co2e /> / capita / yr
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            2.0 Ton/capita/yr. Above 1,500 kg is Moderate; above 2,000 kg exceeds the recommended
            institutional limit.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6 flex flex-col gap-3">
          <span className="self-start px-2.5 py-1 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[var(--accent-teal)] font-mono text-[11px] font-semibold uppercase tracking-wide">
            Building Energy (EUI)
          </span>
          <div className="font-mono text-3xl font-semibold text-[var(--text-main)] tabular-nums">
            {result.eui !== null ? result.eui.toFixed(1) : '≤ 100'}
          </div>
          <div className="text-xs font-semibold text-[var(--text-muted)] pb-3 border-b border-[var(--border-warm)]">
            kWh / m² / yr {result.euiStatus ? `(${result.euiStatus})` : ''}
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Efficient: &le; 100 · Moderate: 101–140 · High: &gt; 140 kWh/m²/yr across academic and
            hostel buildings.
          </p>
        </div>
      </div>
    </div>
  );
};
