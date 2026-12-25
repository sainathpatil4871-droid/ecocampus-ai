import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Droplets,
  Flame,
  Info,
  RotateCcw,
  Snowflake,
  Sparkles,
  Trees,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BENCHMARKS,
  CAMPUS_PRESETS,
  EMISSION_FACTORS,
  type CampusCalculationResult,
  type CampusInputs,
  type OptionalSectionKey,
} from '../data/campusFactors';
import { exportCampusCsv } from '../services/aiAgent';
import { Co2, Co2e } from './ChemText';

interface CalculatorViewProps {
  inputs: CampusInputs;
  result: CampusCalculationResult;
  onChange: (next: CampusInputs) => void;
  onReset: () => void;
  onOpenAiReport: () => void;
}

interface NumberFieldProps {
  label: string;
  value: number | null;
  onChange: (val: number | null) => void;
  unit: string;
  placeholder?: string;
  required?: boolean;
  hint?: string;
  min?: number;
  step?: number;
}

const NumberField: React.FC<NumberFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  placeholder = 'Enter value',
  required,
  hint,
  min = 0,
  step = 1,
}) => {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-[var(--text-main)]">
          {label}
          {required && <span className="text-[var(--accent-primary)] ml-0.5">*</span>}
        </label>
        <span className="text-[11px] text-[var(--text-muted)]">{unit}</span>
      </div>
      <input
        type="number"
        min={min}
        step={step}
        placeholder={placeholder}
        value={value === null || value === undefined ? '' : value}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw === '') {
            onChange(null);
            return;
          }
          const parsed = parseFloat(raw);
          onChange(Number.isNaN(parsed) ? null : Math.max(0, parsed));
        }}
        className="w-full rounded-[8px] border border-[var(--border-warm)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-placeholder)] bg-[var(--bg-card)] transition-colors focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20 tabular-nums"
      />
      {hint && <span className="text-[11px] text-[var(--text-muted)]">{hint}</span>}
    </div>
  );
};

function fmt(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

export const CalculatorView: React.FC<CalculatorViewProps> = ({
  inputs,
  result,
  onChange,
  onReset,
  onOpenAiReport,
}) => {
  const [lpgMode, setLpgMode] = useState<'kg' | 'cylinders'>('kg');
  const [showAnalysis, setShowAnalysis] = useState(false);
  const analysisRef = useRef<HTMLDivElement | null>(null);

  const [openAccordions, setOpenAccordions] = useState<Record<OptionalSectionKey, boolean>>({
    refrigerants: false,
    campusFleet: false,
    additionalCommute: false,
    waterPaperWaste: false,
    greenOffsets: false,
  });

  const updateField = <K extends keyof CampusInputs>(key: K, val: CampusInputs[K]) => {
    onChange({ ...inputs, [key]: val });
  };

  const updateOptionalField = <K extends keyof CampusInputs>(
    section: OptionalSectionKey,
    key: K,
    val: CampusInputs[K]
  ) => {
    const shouldEnable =
      typeof val === 'number' && val > 0 ? true : inputs.enabledSections[section];
    onChange({
      ...inputs,
      [key]: val,
      enabledSections: {
        ...inputs.enabledSections,
        [section]: shouldEnable,
      },
    });
  };

  const toggleSectionEnabled = (section: OptionalSectionKey) => {
    onChange({
      ...inputs,
      enabledSections: {
        ...inputs.enabledSections,
        [section]: !inputs.enabledSections[section],
      },
    });
  };

  const toggleAccordion = (section: OptionalSectionKey) => {
    setOpenAccordions((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleLoadPreset = (presetInputs: CampusInputs) => {
    onChange({ ...presetInputs, campusName: inputs.campusName });
    setShowAnalysis(true);
  };

  const handleClearAll = () => {
    onReset();
    setShowAnalysis(false);
  };

  const handleOpenMathAnalysis = () => {
    setShowAnalysis(true);
    setTimeout(() => {
      analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Charts Data
  const scopeChartData = [
    {
      name: 'Annual Emissions',
      'Scope 1 (Direct)': Math.round(result.scope1),
      'Scope 2 (Grid)': Math.round(result.scope2),
      'Scope 3 (Commute & Waste)': Math.round(result.scope3),
    },
  ];

  const sectorDonutData = [
    { name: 'Energy & Fleet', value: Math.round(result.sectorTotals.energy), color: '#D96B27' },
    {
      name: 'HVAC Refrigerants',
      value: Math.round(result.sectorTotals.refrigerants),
      color: '#F59E0B',
    },
    { name: 'Commute & Travel', value: Math.round(result.sectorTotals.commute), color: '#0D9488' },
    { name: 'Waste & Water', value: Math.round(result.sectorTotals.wasteAndWater), color: '#64748B' },
  ].filter((d) => d.value > 0);

  const gaugeData = [
    {
      name: 'Your Campus',
      value: Math.round(result.perCapita),
      fill:
        result.compliance.level === 'compliant'
          ? '#0D9488'
          : result.compliance.level === 'moderate'
          ? '#D97706'
          : '#DC2626',
    },
    {
      name: 'Low-Carbon Target',
      value: BENCHMARKS.TARGET_LOW_CARBON_KG,
      fill: '#065F5B',
    },
    {
      name: 'India National Avg',
      value: BENCHMARKS.NATIONAL_PER_CAPITA_KG,
      fill: '#B45309',
    },
  ];

  const badgeStyle =
    result.compliance.level === 'compliant'
      ? 'bg-[var(--badge-ok-bg)] text-[var(--badge-ok-text)] border-[var(--badge-ok-border)]'
      : result.compliance.level === 'moderate'
      ? 'bg-[var(--badge-warn-bg)] text-[var(--badge-warn-text)] border-[var(--badge-warn-border)]'
      : 'bg-[var(--badge-err-bg)] text-[var(--badge-err-text)] border-[var(--badge-err-border)]';

  const lpgCylindersValue =
    inputs.lpgKg === null
      ? null
      : Number((inputs.lpgKg / EMISSION_FACTORS.LPG_CYLINDER_KG).toFixed(1));

  const tooltipStyle = {
    backgroundColor: 'var(--bg-card)',
    borderColor: 'var(--border-warm)',
    color: 'var(--text-main)',
    borderRadius: 8,
    fontSize: 12,
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-8 py-8 flex flex-col gap-6">
      {/* Header + Sample Dataset Loader */}
      <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">Campus Carbon Calculator</h1>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              Enter your campus numbers below, or load a sample dataset to explore.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearAll}
            className="px-3 py-1.5 rounded-[8px] border border-[var(--border-warm)] bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-muted)] transition-colors cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--border-warm)] flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--text-muted)] mr-1">
            Load Sample Dataset:
          </span>
          {CAMPUS_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset.inputs)}
              title={preset.description}
              className="px-3 py-1.5 rounded-[8px] border border-[var(--border-warm)] bg-[var(--bg-subtle)] hover:bg-[var(--bg-muted)] text-xs font-semibold text-[var(--text-main)] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span>{preset.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION A: COMPULSORY CORE FACTORS */}
      <section className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-3">
          <div>
            <span className="text-xs font-semibold text-[var(--accent-primary)]">
              Required Inputs
            </span>
            <h2 className="text-lg font-semibold text-[var(--text-main)]">
              Compulsory Core Factors
            </h2>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] border border-[var(--border-warm)] text-[var(--text-muted)]">
            Marked with *
          </span>
        </div>

        {/* 1. Campus Profile */}
        <div className="flex flex-col gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            1. Campus Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[var(--text-main)]">Campus Name</label>
                <span className="text-[11px] text-[var(--text-muted)]">Optional</span>
              </div>
              <input
                type="text"
                value={inputs.campusName ?? ''}
                onChange={(e) => updateField('campusName', e.target.value)}
                placeholder="Enter campus name"
                className="w-full rounded-[8px] border border-[var(--border-warm)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-placeholder)] bg-[var(--bg-card)] transition-colors focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
              />
              <span className="text-[11px] text-[var(--text-muted)]">
                Shown on dashboard &amp; PDF
              </span>
            </div>
            <NumberField
              label="Total Campus Headcount"
              value={inputs.headcount}
              onChange={(v) => updateField('headcount', v)}
              unit="people"
              placeholder="e.g. 2000"
              required
              min={1}
              hint="Students + Faculty + Staff"
            />
            <NumberField
              label="Active Academic Days / Year"
              value={inputs.activeDays}
              onChange={(v) => updateField('activeDays', v)}
              unit="days/yr"
              placeholder="e.g. 220"
              required
              min={1}
              hint="Typically 220 days/yr"
            />
          </div>
        </div>

        {/* 2. Scope 2 — Grid Electricity */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--border-warm)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              2. Scope 2 — Grid Electricity
            </h3>
            <span className="text-xs text-[var(--accent-teal)] font-medium">
              0.675 kg <Co2 />/kWh
            </span>
          </div>
          <NumberField
            label="Annual Grid Electricity Consumption"
            value={inputs.gridElectricityKwh}
            onChange={(v) => updateField('gridElectricityKwh', v)}
            unit="kWh/yr"
            placeholder="e.g. 2400000"
            required
            hint="CEA India CO₂ Baseline Database"
          />
        </div>

        {/* 3. Scope 1 — Primary Direct Fuels */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--border-warm)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              3. Scope 1 — Primary Direct Fuels
            </h3>
            <div className="inline-flex rounded-[6px] border border-[var(--border-warm)] overflow-hidden text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLpgMode('kg')}
                className={`px-2.5 py-0.5 cursor-pointer ${
                  lpgMode === 'kg'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                kg/yr
              </button>
              <button
                type="button"
                onClick={() => setLpgMode('cylinders')}
                className={`px-2.5 py-0.5 cursor-pointer ${
                  lpgMode === 'cylinders'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)]'
                }`}
              >
                14.2 kg cyl
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {lpgMode === 'kg' ? (
              <NumberField
                label="Hostel / Canteen LPG Usage"
                value={inputs.lpgKg}
                onChange={(v) => updateField('lpgKg', v)}
                unit="kg/yr"
                placeholder="e.g. 36000"
                required
                hint={
                  inputs.lpgKg
                    ? `2.983 kg CO₂/kg (≈ ${Math.round(
                        inputs.lpgKg / EMISSION_FACTORS.LPG_CYLINDER_KG
                      )} cylinders)`
                    : 'EF: 2.983 kg CO₂/kg'
                }
              />
            ) : (
              <NumberField
                label="Hostel / Canteen LPG Cylinders"
                value={lpgCylindersValue}
                onChange={(cyl) =>
                  updateField(
                    'lpgKg',
                    cyl === null
                      ? null
                      : Number((cyl * EMISSION_FACTORS.LPG_CYLINDER_KG).toFixed(2))
                  )
                }
                unit="cyl/yr"
                placeholder="e.g. 2535"
                required
                step={1}
                hint={
                  inputs.lpgKg
                    ? `42.36 kg CO₂/cyl (${Math.round(inputs.lpgKg)} kg/yr)`
                    : 'EF: 42.36 kg CO₂/cyl'
                }
              />
            )}
            <NumberField
              label="DG Set / Backup Generator Diesel"
              value={inputs.dgDieselL}
              onChange={(v) => updateField('dgDieselL', v)}
              unit="L/yr"
              placeholder="e.g. 18000"
              required
              hint="EF: 2.68 kg CO₂/L"
            />
          </div>
        </div>

        {/* 4. Scope 3 — Daily Student & Staff Commute */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--border-warm)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              4. Scope 3 — Daily Commute (Avg Round-Trip)
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              × {inputs.activeDays ?? 220} days/yr
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <NumberField
              label="Petrol Two-Wheeler"
              value={inputs.commutePetrolTwoWheelerKmDay}
              onChange={(v) => updateField('commutePetrolTwoWheelerKmDay', v)}
              unit="km/day"
              placeholder="e.g. 11000"
              required
              hint="EF: 0.038 kg CO₂/km"
            />
            <NumberField
              label="Petrol Car"
              value={inputs.commutePetrolCarKmDay}
              onChange={(v) => updateField('commutePetrolCarKmDay', v)}
              unit="km/day"
              placeholder="e.g. 1800"
              required
              hint="EF: 0.154 kg CO₂/km"
            />
            <NumberField
              label="Diesel Car"
              value={inputs.commuteDieselCarKmDay}
              onChange={(v) => updateField('commuteDieselCarKmDay', v)}
              unit="km/day"
              placeholder="e.g. 900"
              required
              hint="EF: 0.149 kg CO₂/km"
            />
            <NumberField
              label="Public / City Bus"
              value={inputs.commutePublicBusKmDay}
              onChange={(v) => updateField('commutePublicBusKmDay', v)}
              unit="pkm/day"
              placeholder="e.g. 14000"
              required
              hint="EF: 0.028 kg CO₂/pkm"
            />
            <NumberField
              label="Metro / Electric Rail"
              value={inputs.commuteMetroRailKmDay}
              onChange={(v) => updateField('commuteMetroRailKmDay', v)}
              unit="pkm/day"
              placeholder="e.g. 8000"
              required
              hint="EF: 0.014 kg CO₂/pkm"
            />
            <NumberField
              label="Walking / Cycling"
              value={inputs.commuteWalkingCyclingKmDay}
              onChange={(v) => updateField('commuteWalkingCyclingKmDay', v)}
              unit="km/day"
              placeholder="e.g. 6000"
              required
              hint="EF: 0.000 kg CO₂/km"
            />
          </div>
        </div>

        {/* 5. Scope 3 — Solid Waste (Landfill) */}
        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--border-warm)]">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              5. Scope 3 — Solid Waste (Landfill)
            </h3>
            <span className="text-xs text-[var(--text-muted)]">
              0.52 kg <Co2e />/kg
            </span>
          </div>
          <NumberField
            label="Unsegregated / Organic Waste Sent to Landfill"
            value={inputs.solidWasteLandfillKg}
            onChange={(v) => updateField('solidWasteLandfillKg', v)}
            unit="kg/yr"
            placeholder="e.g. 180000"
            required
          />
        </div>
      </section>

      {/* SECTION B: OPTIONAL ADVANCED FACTORS */}
      <div className="flex flex-col gap-3">
        <div className="px-1 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Optional Advanced Factors
          </span>
          <span className="text-xs text-[var(--text-muted)]">
            Toggle on to include in calculation
          </span>
        </div>

        <OptionalAccordion
          title="Scope 1 — HVAC / AC Refrigerant Leakage (IPCC AR6)"
          subtitle={`Subtotal: ${fmt(result.breakdown.refrigerants)} kg CO₂e/yr`}
          enabled={inputs.enabledSections.refrigerants}
          isOpen={openAccordions.refrigerants}
          onToggleEnabled={() => toggleSectionEnabled('refrigerants')}
          onToggleOpen={() => toggleAccordion('refrigerants')}
          icon={<Snowflake className="w-4 h-4 text-[var(--accent-primary)]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NumberField
              label="R-32 (Split ACs)"
              value={inputs.refR32Kg}
              onChange={(v) => updateField('refR32Kg', v)}
              unit="kg/yr"
              placeholder="e.g. 120"
              hint="EF: 771 kg CO₂e/kg"
            />
            <NumberField
              label="R-410A (VRF / Comm.)"
              value={inputs.refR410aKg}
              onChange={(v) => updateField('refR410aKg', v)}
              unit="kg/yr"
              placeholder="e.g. 180"
              hint="EF: 2,256 kg CO₂e/kg"
            />
            <NumberField
              label="R-134a (Chillers)"
              value={inputs.refR134aKg}
              onChange={(v) => updateField('refR134aKg', v)}
              unit="kg/yr"
              placeholder="e.g. 80"
              hint="EF: 1,530 kg CO₂e/kg"
            />
          </div>
        </OptionalAccordion>

        <OptionalAccordion
          title="Scope 1 — Campus-Owned Fleet"
          subtitle={`Subtotal: ${fmt(result.breakdown.campusFleet)} kg CO₂e/yr`}
          enabled={inputs.enabledSections.campusFleet}
          isOpen={openAccordions.campusFleet}
          onToggleEnabled={() => toggleSectionEnabled('campusFleet')}
          onToggleOpen={() => toggleAccordion('campusFleet')}
          icon={<Flame className="w-4 h-4 text-[var(--accent-primary)]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NumberField
              label="Shuttle / College Buses (Diesel)"
              value={inputs.fleetDieselBusL}
              onChange={(v) => updateField('fleetDieselBusL', v)}
              unit="L/yr"
              placeholder="e.g. 55000"
              hint="EF: 2.68 kg CO₂/L"
            />
            <NumberField
              label="Admin Petrol Vehicles"
              value={inputs.fleetPetrolAdminL}
              onChange={(v) => updateField('fleetPetrolAdminL', v)}
              unit="L/yr"
              placeholder="e.g. 4000"
              hint="EF: 2.31 kg CO₂/L"
            />
            <NumberField
              label="Campus CNG Vehicles"
              value={inputs.fleetCngKg}
              onChange={(v) => updateField('fleetCngKg', v)}
              unit="kg/yr"
              placeholder="e.g. 2000"
              hint="EF: 2.69 kg CO₂/kg"
            />
          </div>
        </OptionalAccordion>

        <OptionalAccordion
          title="Scope 3 — Additional Commute Modes (CNG & EVs)"
          subtitle={`Subtotal: ${fmt(result.breakdown.additionalCommute)} kg CO₂e/yr`}
          enabled={inputs.enabledSections.additionalCommute}
          isOpen={openAccordions.additionalCommute}
          onToggleEnabled={() => toggleSectionEnabled('additionalCommute')}
          onToggleOpen={() => toggleAccordion('additionalCommute')}
          icon={<Zap className="w-4 h-4 text-[var(--accent-teal)]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NumberField
              label="CNG Car"
              value={inputs.commuteCngCarKmDay}
              onChange={(v) => updateField('commuteCngCarKmDay', v)}
              unit="km/day"
              placeholder="e.g. 1200"
              hint="EF: 0.112 kg CO₂/km"
            />
            <NumberField
              label="E-Scooter / EV 2W"
              value={inputs.commuteEvTwoWheelerKmDay}
              onChange={(v) => updateField('commuteEvTwoWheelerKmDay', v)}
              unit="km/day"
              placeholder="e.g. 4500"
              hint="EF: 0.012 kg CO₂/km"
            />
            <NumberField
              label="EV Four-Wheeler"
              value={inputs.commuteEvFourWheelerKmDay}
              onChange={(v) => updateField('commuteEvFourWheelerKmDay', v)}
              unit="km/day"
              placeholder="e.g. 800"
              hint="EF: 0.045 kg CO₂/km"
            />
          </div>
        </OptionalAccordion>

        <OptionalAccordion
          title="Scope 3 — Water, Paper, E-Waste, Air Travel & EUI"
          subtitle={`Subtotal: ${fmt(result.breakdown.waterPaperWaste)} kg CO₂e/yr`}
          enabled={inputs.enabledSections.waterPaperWaste}
          isOpen={openAccordions.waterPaperWaste}
          onToggleEnabled={() => toggleSectionEnabled('waterPaperWaste')}
          onToggleOpen={() => toggleAccordion('waterPaperWaste')}
          icon={<Droplets className="w-4 h-4 text-[var(--accent-teal)]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <NumberField
              label="Built-up Campus Area (for EUI)"
              value={inputs.builtUpAreaSqm}
              onChange={(v) => updateField('builtUpAreaSqm', v)}
              unit="m²"
              placeholder="e.g. 24000"
              hint="Enables kWh/m²/yr EUI"
            />
            <NumberField
              label="Municipal Water & Wastewater"
              value={inputs.waterWastewaterKl}
              onChange={(v) => updateField('waterWastewaterKl', v)}
              unit="kL/yr"
              placeholder="e.g. 85000"
              hint="EF: 0.42 kg CO₂e/kL"
            />
            <NumberField
              label="Paper (Exams, Printing, Office)"
              value={inputs.paperKg}
              onChange={(v) => updateField('paperKg', v)}
              unit="kg/yr"
              placeholder="e.g. 18000"
              hint="1 ream A4 ≈ 2.5 kg · EF: 0.95"
            />
            <NumberField
              label="Dry Plastic / Packaging Waste"
              value={inputs.dryPlasticWasteKg}
              onChange={(v) => updateField('dryPlasticWasteKg', v)}
              unit="kg/yr"
              placeholder="e.g. 14000"
              hint="EF: 0.48 kg CO₂e/kg"
            />
            <NumberField
              label="E-Waste (Lab PCs / Peripherals)"
              value={inputs.eWasteKg}
              onChange={(v) => updateField('eWasteKg', v)}
              unit="kg/yr"
              placeholder="e.g. 2500"
              hint="EF: 1.20 kg CO₂e/kg"
            />
            <NumberField
              label="Academic / Research Air Travel"
              value={inputs.airTravelPassengerKm}
              onChange={(v) => updateField('airTravelPassengerKm', v)}
              unit="pkm/yr"
              placeholder="e.g. 180000"
              hint="EF: 0.158 kg CO₂e/pkm"
            />
          </div>
        </OptionalAccordion>

        <OptionalAccordion
          title="Green Offsets (Subtracted from Gross Emissions)"
          subtitle={`Total Offset: -${fmt(result.greenOffsets)} kg CO₂e/yr`}
          enabled={inputs.enabledSections.greenOffsets}
          isOpen={openAccordions.greenOffsets}
          onToggleEnabled={() => toggleSectionEnabled('greenOffsets')}
          onToggleOpen={() => toggleAccordion('greenOffsets')}
          icon={<Trees className="w-4 h-4 text-[var(--accent-teal)]" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              label="On-Campus Rooftop Solar Generation"
              value={inputs.rooftopSolarKwh}
              onChange={(v) => updateOptionalField('greenOffsets', 'rooftopSolarKwh', v)}
              unit="kWh/yr"
              placeholder="e.g. 220000"
              hint="Offset: -0.675 kg CO₂/kWh"
            />
            <NumberField
              label="Solar Water Heaters Saved"
              value={inputs.solarWaterHeaterKwhEq}
              onChange={(v) => updateOptionalField('greenOffsets', 'solarWaterHeaterKwhEq', v)}
              unit="kWh eq/yr"
              placeholder="e.g. 28000"
              hint="Offset: -0.675 kg CO₂/kWh"
            />
            <NumberField
              label="Biogas / Wet-Waste Composting"
              value={inputs.biogasCompostingKg}
              onChange={(v) => updateOptionalField('greenOffsets', 'biogasCompostingKg', v)}
              unit="kg/yr"
              placeholder="e.g. 35000"
              hint="Offset: -0.41 kg CO₂e/kg"
            />
            <NumberField
              label="Campus Mature Tree Canopy"
              value={inputs.matureTreesCount}
              onChange={(v) => updateOptionalField('greenOffsets', 'matureTreesCount', v)}
              unit="trees"
              placeholder="e.g. 700"
              hint="Offset: -21 kg CO₂/tree/yr"
            />
          </div>
        </OptionalAccordion>
      </div>

      {/* STEP 2 ACTION BAR: Mathematical Analysis & AI Agent */}
      <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[12px] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--text-main)]">
            Next: View Results &amp; Recommendations
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Inspect the mathematical breakdown &amp; charts, or run the AI Sustainability Agent for
            reduction steps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenMathAnalysis}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[var(--bg-card)] hover:bg-[var(--bg-muted)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[8px] text-sm font-semibold transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-[var(--accent-teal)]" />
            <span>
              {showAnalysis ? 'Refresh Mathematical Analysis' : 'View Mathematical Analysis'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAiReport}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-[8px] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Analyze with AI Agent</span>
          </button>
        </div>
      </div>

      {/* SECTION C: MATHEMATICAL ANALYSIS & CHARTS */}
      {showAnalysis && (
        <div ref={analysisRef} className="flex flex-col gap-5 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-[var(--text-main)]">
              Mathematical Analysis &amp; Visual Breakdown
            </h2>
            <button
              type="button"
              onClick={() => exportCampusCsv(inputs, result)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-card)] hover:bg-[var(--bg-subtle)] text-[var(--text-main)] border border-[var(--border-warm)] rounded-[8px] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Data (.CSV)</span>
            </button>
          </div>

          {/* Primary KPI Card */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-warm)]">
              <div>
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Net Per-Capita Carbon Footprint
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-4xl font-bold text-[var(--text-main)] tabular-nums">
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
              <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3">
                <div className="text-xs text-[var(--text-muted)]">Gross Total</div>
                <div className="text-base font-semibold text-[var(--text-main)] mt-0.5 tabular-nums">
                  {fmt(result.grossEmissions)} kg
                </div>
              </div>

              <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3">
                <div className="text-xs text-[var(--text-muted)]">Green Offsets</div>
                <div className="text-base font-semibold text-[var(--accent-teal)] mt-0.5 tabular-nums">
                  -{fmt(result.greenOffsets)} kg
                </div>
              </div>

              <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3">
                <div className="text-xs text-[var(--text-muted)]">Net Annual</div>
                <div className="text-base font-semibold text-[var(--text-main)] mt-0.5 tabular-nums">
                  {(result.netEmissions / 1000).toFixed(1)} t ({fmt(result.netEmissions)} kg)
                </div>
              </div>

              <div className="bg-[var(--bg-subtle)] border border-[var(--border-warm)] rounded-[8px] p-3">
                <div className="text-xs text-[var(--text-muted)]">Water Co-Benefit</div>
                <div className="text-base font-semibold text-[var(--accent-teal)] mt-0.5 tabular-nums">
                  {fmt(result.waterCoBenefitLiters)} L/yr
                </div>
              </div>
            </div>

            {result.eui !== null && (
              <div className="mt-3 pt-3 border-t border-[var(--border-warm)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  Building Energy Use Intensity (EUI)
                </span>
                <span className="font-semibold text-[var(--text-main)] tabular-nums">
                  {result.eui.toFixed(1)} kWh/m²/yr ({result.euiStatus})
                </span>
              </div>
            )}
          </div>

          {/* Benchmark Gauge */}
          <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-5">
            <h3 className="text-sm font-semibold text-[var(--text-main)] mb-1">
              Net Per-Capita vs. Indian Campus Benchmarks (kg <Co2e />/yr)
            </h3>
            <p className="text-xs text-[var(--text-muted)] mb-3">
              Low-Carbon Target: 1,500 kg · India National Reference: 2,000 kg
            </p>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={gaugeData}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-warm)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={125}
                    tick={{ fontSize: 11, fill: 'var(--text-main)', fontWeight: 500 }}
                  />
                  <Tooltip
                    formatter={(val: unknown) => [`${fmt(Number(val))} kg CO₂e/capita`, 'Footprint']}
                    contentStyle={tooltipStyle}
                  />
                  <ReferenceLine x={1500} stroke="#0D9488" strokeDasharray="4 4" />
                  <ReferenceLine x={2000} stroke="#DC2626" strokeDasharray="4 4" />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={22}>
                    {gaugeData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Scope Stacked Bar + Sector Donut */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-5">
              <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">
                Scope 1 / 2 / 3 Breakdown
              </h3>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scopeChartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-warm)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                    <YAxis
                      tickFormatter={(v) => `${Math.round(Number(v) / 1000)}t`}
                      tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    />
                    <Tooltip
                      formatter={(val: unknown) => [`${fmt(Number(val))} kg CO₂e`, '']}
                      contentStyle={tooltipStyle}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="Scope 1 (Direct)" stackId="a" fill="#D96B27" />
                    <Bar dataKey="Scope 2 (Grid)" stackId="a" fill="#F59E0B" />
                    <Bar
                      dataKey="Scope 3 (Commute & Waste)"
                      stackId="a"
                      fill="#0D9488"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[var(--bg-card)] border border-[var(--border-warm)] rounded-[12px] p-5">
              <h3 className="text-sm font-semibold text-[var(--text-main)] mb-2">
                Sector Share (Gross)
              </h3>
              <div className="h-[230px] w-full">
                {sectorDonutData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sectorDonutData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius={45}
                        outerRadius={72}
                        paddingAngle={2}
                      >
                        {sectorDonutData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: unknown) => [`${fmt(Number(val))} kg CO₂e`, '']}
                        contentStyle={tooltipStyle}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    Enter campus values above to see the sector breakdown.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface OptionalAccordionProps {
  title: string;
  subtitle: string;
  enabled: boolean;
  isOpen: boolean;
  onToggleEnabled: () => void;
  onToggleOpen: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const OptionalAccordion: React.FC<OptionalAccordionProps> = ({
  title,
  subtitle,
  enabled,
  isOpen,
  onToggleEnabled,
  onToggleOpen,
  icon,
  children,
}) => {
  return (
    <div
      className={`bg-[var(--bg-card)] border rounded-[10px] transition-colors ${
        enabled ? 'border-[var(--border-warm)]' : 'border-[var(--border-warm)]/75'
      }`}
    >
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleOpen}
          className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-[var(--bg-subtle)] border border-[var(--border-warm)] shrink-0">
            {icon}
          </span>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[var(--text-main)] truncate">{title}</div>
            <div className="text-xs text-[var(--text-muted)] tabular-nums">{subtitle}</div>
          </div>
        </button>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={onToggleEnabled}
            style={{ backgroundColor: enabled ? 'var(--accent-teal)' : 'var(--switch-off)' }}
            className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer"
            title={enabled ? 'Included in calculation' : 'Excluded from calculation'}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                enabled ? 'translate-x-4.5' : 'translate-x-1'
              }`}
            />
          </button>
          <button
            type="button"
            onClick={onToggleOpen}
            aria-label={isOpen ? 'Collapse section' : 'Expand section'}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="px-4 pb-4 pt-3 border-t border-[var(--border-warm)]">{children}</div>
      )}
    </div>
  );
};
