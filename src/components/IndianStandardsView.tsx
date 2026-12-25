import React from 'react';
import { AlertTriangle, Building2, CheckCircle2, Gauge } from 'lucide-react';
import { BENCHMARKS, type CampusCalculationResult } from '../data/campusFactors';
import { Co2e } from './ChemText';

interface IndianStandardsViewProps {
  result: CampusCalculationResult;
  onGoCalculator: () => void;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const IndianStandardsView: React.FC<IndianStandardsViewProps> = ({
  result,
  onGoCalculator,
}) => {
  const hasData = result.grossEmissions > 0 || result.perCapita > 0;
  const perCapita = result.perCapita;
  const pctOfScale = Math.min(100, (perCapita / 2500) * 100);

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-main)]">
            Indian Campus Benchmarks
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            Simple reference thresholds for Indian college and university campuses.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoCalculator}
          className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[8px] text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          Open Calculator
        </button>
      </div>

      {/* Current Campus Standing */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-6 flex flex-col gap-4">
        {hasData ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs text-[var(--text-muted)]">Your Current Footprint</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl font-bold text-[var(--text-main)] tabular-nums">
                    {fmt(perCapita)}
                  </span>
                  <span className="text-sm text-[var(--text-muted)]">
                    kg <Co2e />/capita/yr
                  </span>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold self-start sm:self-auto ${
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
            </div>

            <div>
              <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1.5 tabular-nums">
                <span>0 kg</span>
                <span className="text-[var(--accent-teal)] font-semibold">1,500 kg Target</span>
                <span className="text-[var(--accent-primary)] font-semibold">
                  2,000 kg National Avg
                </span>
                <span>2,500+ kg</span>
              </div>
              <div className="relative h-3.5 w-full rounded-full overflow-hidden flex bg-[var(--bg-muted)]">
                <div className="h-full bg-[var(--badge-ok-bg)]" style={{ width: '60%' }} />
                <div className="h-full bg-[var(--badge-warn-bg)]" style={{ width: '20%' }} />
                <div className="h-full bg-[var(--badge-err-bg)]" style={{ width: '20%' }} />
                <div
                  className="absolute top-0 bottom-0 w-1 bg-[var(--text-main)]"
                  style={{ left: `calc(${pctOfScale}% - 2px)` }}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                No Campus Data Entered Yet
              </h2>
              <p className="text-sm text-[var(--text-muted)] mt-0.5">
                Enter your campus figures or load a sample dataset in the Calculator to see where
                you stand.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoCalculator}
              className="px-4 py-2 bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] text-[var(--accent-primary)] border border-[var(--border-warm)] rounded-[8px] text-xs font-semibold cursor-pointer shrink-0"
            >
              Go to Calculator
            </button>
          </div>
        )}
      </div>

      {/* 3 Clear Threshold Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-xs font-semibold text-[var(--badge-ok-text)] uppercase tracking-wide">
            Low-Carbon Target
          </div>
          <div className="text-2xl font-bold text-[var(--text-main)] tabular-nums">
            &le; {fmt(BENCHMARKS.TARGET_LOW_CARBON_KG)} kg <Co2e />/yr
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            1.5 Ton/capita/yr. Campuses at or below this level meet the Indian low-carbon target.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] flex items-center justify-center">
            <Gauge className="w-4 h-4" />
          </div>
          <div className="text-xs font-semibold text-[var(--badge-warn-text)] uppercase tracking-wide">
            National Reference
          </div>
          <div className="text-2xl font-bold text-[var(--text-main)] tabular-nums">
            {fmt(BENCHMARKS.NATIONAL_PER_CAPITA_KG)} kg <Co2e />/yr
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            2.0 Ton/capita/yr. Above 1,500 is Moderate; above 2,000 exceeds the recommended limit.
          </p>
        </div>

        <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-5 flex flex-col gap-2">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--bg-subtle)] text-[var(--accent-primary)] border border-[var(--border-warm)] flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="text-xs font-semibold text-[var(--accent-primary)] uppercase tracking-wide">
            Building Energy (EUI)
          </div>
          <div className="text-lg font-bold text-[var(--text-main)] tabular-nums">
            {result.eui !== null
              ? `${result.eui.toFixed(1)} kWh/m²/yr (${result.euiStatus})`
              : '≤ 100 kWh/m²/yr'}
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Efficient: &le; 100 · Moderate: 101–140 · High: &gt; 140 kWh/m²/yr.
          </p>
        </div>
      </div>
    </div>
  );
};
