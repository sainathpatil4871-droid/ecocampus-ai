import React from 'react';
import { METHODOLOGY_TABLE } from '../data/campusFactors';
import { Co2e } from './ChemText';

export const MethodologyView: React.FC = () => {
  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-8 py-10 flex flex-col gap-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Auditable Calculation Reference
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-main)] mt-1">
          Methodology &amp; Emission Factors
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
          All calculations execute in full floating-point precision with zero intermediate rounding,
          built on CEA India CO<sub>2</sub> Baseline and IPCC AR6 GWP-100 factors.
        </p>
      </div>

      {/* Core Equations */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-6">
        <h2 className="text-base font-semibold text-[var(--text-main)] mb-3">
          Core Campus Equations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs tabular-nums">
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3 text-[var(--text-main)]">
            Gross Emissions = Scope 1 + Scope 2 + Scope 3
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3 text-[var(--text-main)]">
            Net Emissions = max(0, Gross Emissions − Green Offsets)
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3 text-[var(--text-main)]">
            Per-Capita Footprint = Net Emissions ÷ Campus Headcount
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3 text-[var(--text-main)]">
            EUI = Grid Electricity (kWh/yr) ÷ Built-up Area (m²)
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3 text-[var(--text-main)] md:col-span-2">
            Water Co-Benefit = Rooftop Solar Generation (kWh/yr) × 2.2 L/kWh
          </div>
        </div>
      </div>

      {/* Auditable Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-warm)] flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            Complete Factor Registry ({METHODOLOGY_TABLE.length} Factors)
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Units in kg <Co2e />
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-warm)] text-[var(--text-muted)] font-semibold">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Scope</th>
                <th className="py-3 px-4">Emission / Offset Source</th>
                <th className="py-3 px-4">Input Unit</th>
                <th className="py-3 px-4">Emission Factor</th>
                <th className="py-3 px-4">Source Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-warm)]">
              {METHODOLOGY_TABLE.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-subtle)]/60">
                  <td className="py-2.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        row.category === 'Compulsory'
                          ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
                      }`}
                    >
                      {row.category}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">{row.scope}</td>
                  <td className="py-2.5 px-4 font-medium text-[var(--text-main)]">{row.name}</td>
                  <td className="py-2.5 px-4 text-[var(--text-muted)] tabular-nums">{row.unit}</td>
                  <td className="py-2.5 px-4 font-semibold text-[var(--accent-teal)] tabular-nums">
                    {row.factor}
                  </td>
                  <td className="py-2.5 px-4 text-[var(--text-muted)]">{row.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
