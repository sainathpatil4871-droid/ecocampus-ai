import React, { useState } from 'react';
import type { CampusCalculationResult, CampusInputs } from '../data/campusFactors';
import { ALL_17_SDGS, type SdgItem } from '../data/sdgData';

interface SdgMappingViewProps {
  inputs: CampusInputs;
  result: CampusCalculationResult;
}

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const SdgMappingView: React.FC<SdgMappingViewProps> = ({ inputs, result }) => {
  const [tierFilter, setTierFilter] = useState<'all' | 1 | 2 | 3>('all');

  const tier1 = ALL_17_SDGS.filter((s) => s.tier === 1);
  const tier2 = ALL_17_SDGS.filter((s) => s.tier === 2);
  const tier3 = ALL_17_SDGS.filter((s) => s.tier === 3);

  const getLiveMetric = (sdgNumber: number): string | null => {
    switch (sdgNumber) {
      case 7: {
        const solarKwh = inputs.enabledSections.greenOffsets ? inputs.rooftopSolarKwh ?? 0 : 0;
        const swhKwh = inputs.enabledSections.greenOffsets ? inputs.solarWaterHeaterKwhEq ?? 0 : 0;
        return `${fmt(solarKwh + swhKwh)} kWh/yr clean solar generated`;
      }
      case 11: {
        const lowCarbonDailyKm =
          (inputs.commutePublicBusKmDay ?? 0) +
          (inputs.commuteMetroRailKmDay ?? 0) +
          (inputs.commuteWalkingCyclingKmDay ?? 0) +
          (inputs.enabledSections.additionalCommute
            ? (inputs.commuteEvTwoWheelerKmDay ?? 0) + (inputs.commuteEvFourWheelerKmDay ?? 0)
            : 0);
        return `${fmt(lowCarbonDailyKm)} km/day low-carbon & active transit`;
      }
      case 12: {
        const diverted = inputs.enabledSections.greenOffsets ? inputs.biogasCompostingKg ?? 0 : 0;
        return `${fmt(diverted)} kg/yr organic diverted · ${fmt(
          inputs.solidWasteLandfillKg ?? 0
        )} kg/yr landfilled`;
      }
      case 13:
        return `${fmt(result.perCapita)} kg CO₂e/capita/yr (${result.compliance.shortLabel})`;
      case 6:
        return `${fmt(result.waterCoBenefitLiters)} L/yr thermal cooling water saved`;
      case 15: {
        const trees = inputs.enabledSections.greenOffsets ? inputs.matureTreesCount ?? 0 : 0;
        return `${fmt(trees)} trees (${fmt(result.breakdown.treeCanopyOffset)} kg CO₂/yr)`;
      }
      default:
        return null;
    }
  };

  const renderTier1Card = (sdg: SdgItem) => {
    const liveMetric = getLiveMetric(sdg.number);
    return (
      <div
        key={sdg.number}
        className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-5 flex flex-col justify-between gap-4"
      >
        <div className="flex items-start gap-3.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] bg-[var(--accent-primary)] font-mono text-sm font-semibold text-white shrink-0 tabular-nums">
            {sdg.number}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-main)]">
              SDG {sdg.number}: {sdg.title}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
              {sdg.campusConnection}
            </p>
          </div>
        </div>

        {liveMetric && (
          <div className="px-3.5 py-2 rounded-[10px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] font-mono text-xs font-medium text-[var(--accent-teal)] tabular-nums">
            {liveMetric}
          </div>
        )}
      </div>
    );
  };

  const renderCompactCard = (sdg: SdgItem, subtle = false) => {
    const liveMetric = getLiveMetric(sdg.number);
    return (
      <div
        key={sdg.number}
        className={`border border-[var(--border-warm)] rounded-[14px] p-4 flex flex-col justify-between gap-2 ${
          subtle ? 'bg-[var(--bg-subtle)]' : 'bg-[var(--bg-card)]'
        }`}
      >
        <div>
          <div className="font-mono text-[11px] font-semibold text-[var(--accent-teal)]">
            SDG {sdg.number} · {sdg.title}
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
            {sdg.campusConnection}
          </p>
        </div>

        {liveMetric && (
          <div className="pt-2 border-t border-[var(--border-warm)] font-mono text-[11px] font-semibold text-[var(--text-main)] tabular-nums">
            {liveMetric}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)] dark:text-[var(--accent-teal)] font-semibold">
            Complete 17-Goal Alignment Matrix
          </span>
          <h1 className="font-display text-3xl sm:text-[36px] sm:leading-[42px] font-semibold text-[var(--text-main)] mt-1">
            UN Sustainable Development Goals Mapping
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
            Every campus metric maps directly to the 17 UN SDGs across three impact tiers with live
            telemetry.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-[10px] border border-[var(--border-warm)] bg-[var(--bg-card)] p-1 text-xs font-semibold self-start lg:self-auto">
          {[
            { id: 'all' as const, label: 'All 17 Goals' },
            { id: 1 as const, label: 'Tier 1 · Direct' },
            { id: 2 as const, label: 'Tier 2 · Ecological' },
            { id: 3 as const, label: 'Tier 3 · Governance' },
          ].map((btn) => (
            <button
              key={String(btn.id)}
              type="button"
              onClick={() => setTierFilter(btn.id)}
              className={`px-3 py-1.5 rounded-[8px] cursor-pointer transition-colors ${
                tierFilter === btn.id
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--text-main)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tier 1 */}
      {(tierFilter === 'all' || tierFilter === 1) && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
            <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
              Tier 1 — Direct Quantitative Impact
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] text-xs font-semibold">
              Live Campus Telemetry
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{tier1.map(renderTier1Card)}</div>
        </section>
      )}

      {/* Tier 2 */}
      {(tierFilter === 'all' || tierFilter === 2) && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
            <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
              Tier 2 — Ecological &amp; Health Co-Benefits
            </h2>
            <span className="text-xs text-[var(--text-muted)]">Air, Water, Oceans &amp; Canopy</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tier2.map((s) => renderCompactCard(s, false))}
          </div>
        </section>
      )}

      {/* Tier 3 */}
      {(tierFilter === 'all' || tierFilter === 3) && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
            <h2 className="font-display text-xl font-semibold text-[var(--text-main)]">
              Tier 3 — Systemic &amp; Institutional Governance
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Institutional ESG &amp; Equity (9 Goals)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tier3.map((s) => renderCompactCard(s, true))}
          </div>
        </section>
      )}
    </div>
  );
};
