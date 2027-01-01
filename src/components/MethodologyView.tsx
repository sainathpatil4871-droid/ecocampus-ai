import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { METHODOLOGY_TABLE } from '../data/campusFactors';
import { Co2e } from './ChemText';

type ScopeFilter = 'all' | 'Scope 1' | 'Scope 2' | 'Scope 3' | 'Green Offset';

export const MethodologyView: React.FC = () => {
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRows = METHODOLOGY_TABLE.filter((row) => {
    const matchesScope = scopeFilter === 'all' || row.scope === scopeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      row.name.toLowerCase().includes(q) ||
      row.source.toLowerCase().includes(q) ||
      row.factor.toLowerCase().includes(q);
    return matchesScope && matchesQuery;
  });

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex flex-col gap-7">
      <div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)] dark:text-[var(--accent-teal)] font-semibold">
          Auditable Calculation Reference
        </span>
        <h1 className="font-display text-3xl sm:text-[36px] sm:leading-[42px] font-semibold text-[var(--text-main)] mt-1">
          Methodology &amp; Emission Factors
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1 max-w-2xl">
          All calculations execute in full floating-point precision with zero intermediate rounding,
          built on CEA India CO<sub>2</sub> Baseline and IPCC AR6 GWP-100 factors.
        </p>
      </div>

      {/* Core Campus Equations */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--text-main)] mb-3">
          Core Campus Equations
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-xs tabular-nums">
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[10px] p-3 text-[var(--text-main)]">
            Gross = Scope 1 + Scope 2 + Scope 3
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[10px] p-3 text-[var(--text-main)]">
            Net = max(0, Gross - Green Offsets)
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[10px] p-3 text-[var(--text-main)]">
            Per-Capita = Net ÷ Headcount
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[10px] p-3 text-[var(--text-main)]">
            EUI = Grid (kWh/yr) ÷ Area (m²)
          </div>
          <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[10px] p-3 text-[var(--text-main)] md:col-span-2">
            Water Saved = Solar (kWh) × 2.2 L
          </div>
        </div>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-[10px] border border-[var(--border-warm)] bg-[var(--bg-card)] p-1 text-xs font-semibold">
          {(
            [
              { id: 'all', label: 'All Factors' },
              { id: 'Scope 1', label: 'Scope 1' },
              { id: 'Scope 2', label: 'Scope 2' },
              { id: 'Scope 3', label: 'Scope 3' },
              { id: 'Green Offset', label: 'Green Offsets' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScopeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-[8px] cursor-pointer transition-colors ${
                scopeFilter === tab.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by fuel, refrigerant, or source..."
            className="w-full rounded-[10px] border border-[var(--border-warm)] bg-[var(--bg-card)] pl-8 pr-3 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-placeholder)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
        </div>
      </div>

      {/* Auditable Table */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[16px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-warm)] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-main)]">
            Showing {filteredRows.length} of {METHODOLOGY_TABLE.length} Factors
          </h2>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            Units in kg <Co2e />
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--bg-subtle)] border-b border-[var(--border-warm)] text-[var(--text-muted)] font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Scope</th>
                <th className="py-3 px-4">Emission / Offset Source</th>
                <th className="py-3 px-4">Input Unit</th>
                <th className="py-3 px-4">Emission Factor</th>
                <th className="py-3 px-4">Source Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-warm)]">
              {filteredRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-subtle)]/60">
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        row.category === 'Compulsory'
                          ? 'text-[var(--accent-primary)] dark:text-[var(--accent-teal)]'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {row.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-[var(--text-main)]">{row.scope}</td>
                  <td className="py-3 px-4 font-medium text-[var(--text-main)]">{row.name}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{row.unit}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-[var(--accent-teal)] tabular-nums">
                    {row.factor}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">{row.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
