import React from 'react';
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
        return `${fmt(diverted)} kg/yr organic waste diverted · ${fmt(
          inputs.solidWasteLandfillKg ?? 0
        )} kg/yr landfilled`;
      }
      case 13:
        return `${fmt(result.perCapita)} kg CO₂e/capita/yr (${result.compliance.shortLabel})`;
      case 6:
        return `${fmt(result.waterCoBenefitLiters)} L/yr cooling water saved`;
      case 15: {
        const trees = inputs.enabledSections.greenOffsets ? inputs.matureTreesCount ?? 0 : 0;
        return `${fmt(trees)} trees (${fmt(result.breakdown.treeCanopyOffset)} kg CO₂/yr)`;
      }
      default:
        return null;
    }
  };

  const renderSdgCard = (sdg: SdgItem) => {
    const liveMetric = getLiveMetric(sdg.number);
    return (
      <div
        key={sdg.number}
        className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[10px] p-4 flex flex-col justify-between gap-3"
      >
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-xs font-bold text-white shrink-0 tabular-nums"
              style={{ backgroundColor: sdg.color }}
            >
              {sdg.number}
            </span>
            <h3 className="text-sm font-semibold text-[var(--text-main)] leading-snug">
              SDG {sdg.number}: {sdg.title}
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">{sdg.campusConnection}</p>
        </div>

        {liveMetric && (
          <div className="pt-2.5 border-t border-[var(--border-warm)] text-[11px] font-semibold text-[var(--accent-teal)] tabular-nums">
            {liveMetric}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-teal)]">
          Complete 17-Goal Alignment Matrix
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
          UN Sustainable Development Goals (SDGs) Mapping
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
          Every campus metric maps directly to the 17 UN SDGs across three impact tiers—with live
          quantitative telemetry from your current calculation.
        </p>
      </div>

      {/* Tier 1 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            Tier 1 — Direct Quantitative Impact (SDGs 7, 11, 12, 13)
          </h2>
          <span className="text-xs font-semibold text-[var(--accent-teal)]">
            Live Campus Telemetry
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tier1.map(renderSdgCard)}
        </div>
      </section>

      {/* Tier 2 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            Tier 2 — Ecological &amp; Health Co-Benefits (SDGs 3, 6, 14, 15)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Air, Water, Oceans &amp; Canopy</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tier2.map(renderSdgCard)}
        </div>
      </section>

      {/* Tier 3 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-2">
          <h2 className="text-lg font-semibold text-[var(--text-main)]">
            Tier 3 — Systemic &amp; Institutional Governance (SDGs 1, 2, 4, 5, 8, 9, 10, 16, 17)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Institutional ESG &amp; Equity</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tier3.map(renderSdgCard)}
        </div>
      </section>
    </div>
  );
};
