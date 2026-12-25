export type OptionalSectionKey =
  | 'refrigerants'
  | 'campusFleet'
  | 'additionalCommute'
  | 'waterPaperWaste'
  | 'greenOffsets';

export interface CampusInputs {
  // Optional User-Assigned Campus Name
  campusName: string;

  // Compulsory Core Factors
  headcount: number | null;
  activeDays: number | null;
  gridElectricityKwh: number | null;
  lpgKg: number | null;
  dgDieselL: number | null;
  commutePetrolTwoWheelerKmDay: number | null;
  commutePetrolCarKmDay: number | null;
  commuteDieselCarKmDay: number | null;
  commutePublicBusKmDay: number | null;
  commuteMetroRailKmDay: number | null;
  commuteWalkingCyclingKmDay: number | null;
  solidWasteLandfillKg: number | null;

  // Optional Section Toggles
  enabledSections: Record<OptionalSectionKey, boolean>;

  // Optional 1: Scope 1 — HVAC / AC Refrigerant Leakage (kg leaked/yr)
  refR32Kg: number | null;
  refR410aKg: number | null;
  refR134aKg: number | null;

  // Optional 2: Scope 1 — Campus-Owned Fleet
  fleetDieselBusL: number | null;
  fleetPetrolAdminL: number | null;
  fleetCngKg: number | null;

  // Optional 3: Scope 3 — Additional Commute Modes (km/day)
  commuteCngCarKmDay: number | null;
  commuteEvTwoWheelerKmDay: number | null;
  commuteEvFourWheelerKmDay: number | null;

  // Optional 4: Scope 3 — Water, Paper, Lab & E-Waste
  builtUpAreaSqm: number | null;
  waterWastewaterKl: number | null;
  paperKg: number | null;
  dryPlasticWasteKg: number | null;
  eWasteKg: number | null;
  airTravelPassengerKm: number | null;

  // Optional 5: Green Offsets
  rooftopSolarKwh: number | null;
  solarWaterHeaterKwhEq: number | null;
  biogasCompostingKg: number | null;
  matureTreesCount: number | null;
}

export const EMISSION_FACTORS = {
  // Scope 2
  GRID_ELECTRICITY: 0.675, // kg CO2/kWh (CEA India CO2 Baseline Database)
  // Scope 1 - Primary Fuels
  LPG_PER_KG: 2.983, // kg CO2/kg (42.36 kg CO2 per 14.2 kg cylinder)
  LPG_CYLINDER_KG: 14.2,
  DG_DIESEL: 2.68, // kg CO2/L
  // Scope 3 - Daily Commute
  PETROL_TWO_WHEELER: 0.038, // kg CO2/km
  PETROL_CAR: 0.154, // kg CO2/km
  DIESEL_CAR: 0.149, // kg CO2/km
  PUBLIC_BUS: 0.028, // kg CO2/passenger-km
  METRO_RAIL: 0.014, // kg CO2/passenger-km
  WALKING_CYCLING: 0.0, // kg CO2/km
  // Scope 3 - Solid Waste
  SOLID_WASTE_LANDFILL: 0.52, // kg CO2e/kg
  // Optional Scope 1 - Refrigerants (IPCC AR6 GWP)
  REF_R32: 771, // kg CO2e/kg
  REF_R410A: 2256, // kg CO2e/kg
  REF_R134A: 1530, // kg CO2e/kg
  // Optional Scope 1 - Campus Fleet
  FLEET_DIESEL_BUS: 2.68, // kg CO2/L
  FLEET_PETROL_ADMIN: 2.31, // kg CO2/L
  FLEET_CNG: 2.69, // kg CO2/kg
  // Optional Scope 3 - Additional Commute
  CNG_CAR: 0.112, // kg CO2/km
  EV_TWO_WHEELER: 0.012, // kg CO2/km
  EV_FOUR_WHEELER: 0.045, // kg CO2/km
  // Optional Scope 3 - Water, Paper, Waste & Travel
  WATER_WASTEWATER: 0.42, // kg CO2e/kL
  PAPER: 0.95, // kg CO2e/kg
  DRY_PLASTIC: 0.48, // kg CO2e/kg
  E_WASTE: 1.2, // kg CO2e/kg
  AIR_TRAVEL: 0.158, // kg CO2e/passenger-km
  // Green Offsets (magnitudes subtracted from gross)
  ROOFTOP_SOLAR: 0.675, // kg CO2/kWh
  SOLAR_WATER_HEATER: 0.675, // kg CO2/kWh eq.
  BIOGAS_COMPOSTING: 0.41, // kg CO2e/kg
  MATURE_TREE: 21, // kg CO2/tree/yr
  // Co-benefits
  SOLAR_WATER_SAVED_PER_KWH: 2.2, // L/kWh thermal power cooling water saved
} as const;

export const BENCHMARKS = {
  TARGET_LOW_CARBON_KG: 1500, // 1.5 Ton/yr
  NATIONAL_PER_CAPITA_KG: 2000, // 2.0 Ton/yr
  EUI_EFFICIENT: 100, // <= 100 kWh/m2/yr
  EUI_MODERATE: 140, // 101-140 kWh/m2/yr
} as const;

export interface HotspotItem {
  id: string;
  label: string;
  scope: 'Scope 1' | 'Scope 2' | 'Scope 3';
  kgCo2e: number;
  sharePct: number;
}

export interface ComplianceStatus {
  level: 'compliant' | 'moderate' | 'exceeds';
  label: string;
  shortLabel: string;
  gapFromTargetKg: number; // positive = above 1500, negative = below 1500
  gapFromNationalKg: number; // positive = above 2000, negative = below 2000
}

export interface CampusCalculationResult {
  scope1: number;
  scope2: number;
  scope3: number;
  grossEmissions: number;
  greenOffsets: number;
  netEmissions: number;
  perCapita: number;
  eui: number | null;
  euiStatus: 'Efficient' | 'Moderate' | 'High' | null;
  waterCoBenefitLiters: number;
  compliance: ComplianceStatus;
  breakdown: {
    primaryFuels: number;
    refrigerants: number;
    campusFleet: number;
    gridElectricity: number;
    compulsoryCommute: number;
    additionalCommute: number;
    solidWasteLandfill: number;
    waterPaperWaste: number;
    rooftopSolarOffset: number;
    solarWaterOffset: number;
    biogasOffset: number;
    treeCanopyOffset: number;
  };
  sectorTotals: {
    energy: number; // grid + primary fuels + fleet
    refrigerants: number;
    commute: number; // compulsory + additional + air travel
    wasteAndWater: number; // landfill + water + paper + plastic + e-waste
  };
  hotspots: HotspotItem[];
}

export function calculateCampusFootprint(inputs: CampusInputs): CampusCalculationResult {
  const safe = (v: number | null | undefined) => (v !== null && v !== undefined && Number.isFinite(v) && v > 0 ? v : 0);
  const headcount = safe(inputs.headcount);
  const activeDays = safe(inputs.activeDays);

  // Scope 1: Primary Direct Fuels
  const lpgEmissions = safe(inputs.lpgKg) * EMISSION_FACTORS.LPG_PER_KG;
  const dgEmissions = safe(inputs.dgDieselL) * EMISSION_FACTORS.DG_DIESEL;
  const primaryFuels = lpgEmissions + dgEmissions;

  // Scope 1 (Optional): Refrigerants
  const refR32 = safe(inputs.refR32Kg) * EMISSION_FACTORS.REF_R32;
  const refR410a = safe(inputs.refR410aKg) * EMISSION_FACTORS.REF_R410A;
  const refR134a = safe(inputs.refR134aKg) * EMISSION_FACTORS.REF_R134A;
  const refrigerants = inputs.enabledSections.refrigerants ? refR32 + refR410a + refR134a : 0;

  // Scope 1 (Optional): Campus Fleet
  const fleetDiesel = safe(inputs.fleetDieselBusL) * EMISSION_FACTORS.FLEET_DIESEL_BUS;
  const fleetPetrol = safe(inputs.fleetPetrolAdminL) * EMISSION_FACTORS.FLEET_PETROL_ADMIN;
  const fleetCng = safe(inputs.fleetCngKg) * EMISSION_FACTORS.FLEET_CNG;
  const campusFleet = inputs.enabledSections.campusFleet ? fleetDiesel + fleetPetrol + fleetCng : 0;

  const scope1 = primaryFuels + refrigerants + campusFleet;

  // Scope 2: Grid Electricity
  const gridElectricity = safe(inputs.gridElectricityKwh) * EMISSION_FACTORS.GRID_ELECTRICITY;
  const scope2 = gridElectricity;

  // Scope 3: Compulsory Daily Commute
  const cPetrol2W = safe(inputs.commutePetrolTwoWheelerKmDay) * activeDays * EMISSION_FACTORS.PETROL_TWO_WHEELER;
  const cPetrolCar = safe(inputs.commutePetrolCarKmDay) * activeDays * EMISSION_FACTORS.PETROL_CAR;
  const cDieselCar = safe(inputs.commuteDieselCarKmDay) * activeDays * EMISSION_FACTORS.DIESEL_CAR;
  const cBus = safe(inputs.commutePublicBusKmDay) * activeDays * EMISSION_FACTORS.PUBLIC_BUS;
  const cMetro = safe(inputs.commuteMetroRailKmDay) * activeDays * EMISSION_FACTORS.METRO_RAIL;
  const compulsoryCommute = cPetrol2W + cPetrolCar + cDieselCar + cBus + cMetro;

  // Scope 3: Compulsory Solid Waste
  const solidWasteLandfill = safe(inputs.solidWasteLandfillKg) * EMISSION_FACTORS.SOLID_WASTE_LANDFILL;

  // Scope 3 (Optional): Additional Commute
  const cCngCar = safe(inputs.commuteCngCarKmDay) * activeDays * EMISSION_FACTORS.CNG_CAR;
  const cEv2W = safe(inputs.commuteEvTwoWheelerKmDay) * activeDays * EMISSION_FACTORS.EV_TWO_WHEELER;
  const cEv4W = safe(inputs.commuteEvFourWheelerKmDay) * activeDays * EMISSION_FACTORS.EV_FOUR_WHEELER;
  const additionalCommute = inputs.enabledSections.additionalCommute ? cCngCar + cEv2W + cEv4W : 0;

  // Scope 3 (Optional): Water, Paper, Lab & E-Waste, Air Travel
  const waterEmissions = safe(inputs.waterWastewaterKl) * EMISSION_FACTORS.WATER_WASTEWATER;
  const paperEmissions = safe(inputs.paperKg) * EMISSION_FACTORS.PAPER;
  const plasticEmissions = safe(inputs.dryPlasticWasteKg) * EMISSION_FACTORS.DRY_PLASTIC;
  const eWasteEmissions = safe(inputs.eWasteKg) * EMISSION_FACTORS.E_WASTE;
  const airTravelEmissions = safe(inputs.airTravelPassengerKm) * EMISSION_FACTORS.AIR_TRAVEL;
  const waterPaperWaste = inputs.enabledSections.waterPaperWaste
    ? waterEmissions + paperEmissions + plasticEmissions + eWasteEmissions + airTravelEmissions
    : 0;

  const scope3 = compulsoryCommute + solidWasteLandfill + additionalCommute + waterPaperWaste;

  // Totals
  const grossEmissions = scope1 + scope2 + scope3;

  // Green Offsets
  const rooftopSolarOffset = inputs.enabledSections.greenOffsets
    ? safe(inputs.rooftopSolarKwh) * EMISSION_FACTORS.ROOFTOP_SOLAR
    : 0;
  const solarWaterOffset = inputs.enabledSections.greenOffsets
    ? safe(inputs.solarWaterHeaterKwhEq) * EMISSION_FACTORS.SOLAR_WATER_HEATER
    : 0;
  const biogasOffset = inputs.enabledSections.greenOffsets
    ? safe(inputs.biogasCompostingKg) * EMISSION_FACTORS.BIOGAS_COMPOSTING
    : 0;
  const treeCanopyOffset = inputs.enabledSections.greenOffsets
    ? safe(inputs.matureTreesCount) * EMISSION_FACTORS.MATURE_TREE
    : 0;

  const greenOffsets = rooftopSolarOffset + solarWaterOffset + biogasOffset + treeCanopyOffset;
  const netEmissions = Math.max(0, grossEmissions - greenOffsets);
  const perCapita = headcount > 0 ? netEmissions / headcount : 0;

  // EUI
  const area = inputs.enabledSections.waterPaperWaste ? safe(inputs.builtUpAreaSqm) : 0;
  const eui = area > 0 ? safe(inputs.gridElectricityKwh) / area : null;
  let euiStatus: 'Efficient' | 'Moderate' | 'High' | null = null;
  if (eui !== null) {
    if (eui <= BENCHMARKS.EUI_EFFICIENT) euiStatus = 'Efficient';
    else if (eui <= BENCHMARKS.EUI_MODERATE) euiStatus = 'Moderate';
    else euiStatus = 'High';
  }

  // Water co-benefit
  const waterCoBenefitLiters = inputs.enabledSections.greenOffsets
    ? safe(inputs.rooftopSolarKwh) * EMISSION_FACTORS.SOLAR_WATER_SAVED_PER_KWH
    : 0;

  // Compliance status
  let compliance: ComplianceStatus;
  if (perCapita <= BENCHMARKS.TARGET_LOW_CARBON_KG) {
    compliance = {
      level: 'compliant',
      label: 'Within Low-Carbon Target',
      shortLabel: 'Within Target (≤ 1,500 kg)',
      gapFromTargetKg: perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG,
      gapFromNationalKg: perCapita - BENCHMARKS.NATIONAL_PER_CAPITA_KG,
    };
  } else if (perCapita <= BENCHMARKS.NATIONAL_PER_CAPITA_KG) {
    compliance = {
      level: 'moderate',
      label: 'Moderate (Approaching National Avg)',
      shortLabel: 'Moderate (1,501–2,000 kg)',
      gapFromTargetKg: perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG,
      gapFromNationalKg: perCapita - BENCHMARKS.NATIONAL_PER_CAPITA_KG,
    };
  } else {
    compliance = {
      level: 'exceeds',
      label: 'Exceeds Recommended Limit — Action Required',
      shortLabel: 'Exceeds Limit (> 2,000 kg)',
      gapFromTargetKg: perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG,
      gapFromNationalKg: perCapita - BENCHMARKS.NATIONAL_PER_CAPITA_KG,
    };
  }

  // Hotspots list (all individual emission sources)
  const rawSources: Array<{ id: string; label: string; scope: 'Scope 1' | 'Scope 2' | 'Scope 3'; kgCo2e: number }> = [
    { id: 'grid', label: 'Grid Electricity', scope: 'Scope 2', kgCo2e: gridElectricity },
    { id: 'lpg', label: 'Hostel / Canteen LPG', scope: 'Scope 1', kgCo2e: lpgEmissions },
    { id: 'dg', label: 'Backup DG Diesel', scope: 'Scope 1', kgCo2e: dgEmissions },
    { id: 'commute_compulsory', label: 'Daily Student & Staff Commute', scope: 'Scope 3', kgCo2e: compulsoryCommute },
    { id: 'landfill', label: 'Landfill Solid Waste', scope: 'Scope 3', kgCo2e: solidWasteLandfill },
  ];

  if (inputs.enabledSections.refrigerants) {
    rawSources.push({ id: 'refrigerants', label: 'HVAC Refrigerant Leakage', scope: 'Scope 1', kgCo2e: refrigerants });
  }
  if (inputs.enabledSections.campusFleet) {
    rawSources.push({ id: 'fleet', label: 'Campus-Owned Vehicle Fleet', scope: 'Scope 1', kgCo2e: campusFleet });
  }
  if (inputs.enabledSections.additionalCommute) {
    rawSources.push({ id: 'commute_add', label: 'CNG & EV Commute Modes', scope: 'Scope 3', kgCo2e: additionalCommute });
  }
  if (inputs.enabledSections.waterPaperWaste) {
    rawSources.push({
      id: 'water_paper_waste',
      label: 'Water, Paper, Plastic, E-Waste & Air Travel',
      scope: 'Scope 3',
      kgCo2e: waterPaperWaste,
    });
  }

  const hotspots: HotspotItem[] = rawSources
    .filter((s) => s.kgCo2e > 0)
    .sort((a, b) => b.kgCo2e - a.kgCo2e)
    .map((s) => ({
      ...s,
      sharePct: grossEmissions > 0 ? (s.kgCo2e / grossEmissions) * 100 : 0,
    }));

  const sectorTotals = {
    energy: gridElectricity + primaryFuels + campusFleet,
    refrigerants,
    commute: compulsoryCommute + additionalCommute + (inputs.enabledSections.waterPaperWaste ? airTravelEmissions : 0),
    wasteAndWater:
      solidWasteLandfill +
      (inputs.enabledSections.waterPaperWaste ? waterEmissions + paperEmissions + plasticEmissions + eWasteEmissions : 0),
  };

  return {
    scope1,
    scope2,
    scope3,
    grossEmissions,
    greenOffsets,
    netEmissions,
    perCapita,
    eui,
    euiStatus,
    waterCoBenefitLiters,
    compliance,
    breakdown: {
      primaryFuels,
      refrigerants,
      campusFleet,
      gridElectricity,
      compulsoryCommute,
      additionalCommute,
      solidWasteLandfill,
      waterPaperWaste,
      rooftopSolarOffset,
      solarWaterOffset,
      biogasOffset,
      treeCanopyOffset,
    },
    sectorTotals,
    hotspots,
  };
}

export interface CampusPreset {
  id: 'balanced' | 'high' | 'netzero';
  name: string;
  badge: string;
  description: string;
  inputs: CampusInputs;
}

export const CAMPUS_PRESETS: CampusPreset[] = [
  {
    id: 'balanced',
    name: 'Balanced Indian Campus',
    badge: '~1,420 kg CO₂e/capita',
    description: '2,000 headcount · Moderate solar & transit mix · Within 1.5 T/yr target',
    inputs: {
      campusName: '',
      headcount: 2000,
      activeDays: 220,
      gridElectricityKwh: 2400000,
      lpgKg: 36000,
      dgDieselL: 18000,
      commutePetrolTwoWheelerKmDay: 11000,
      commutePetrolCarKmDay: 1800,
      commuteDieselCarKmDay: 900,
      commutePublicBusKmDay: 14000,
      commuteMetroRailKmDay: 8000,
      commuteWalkingCyclingKmDay: 6000,
      solidWasteLandfillKg: 180000,
      enabledSections: {
        refrigerants: true,
        campusFleet: true,
        additionalCommute: false,
        waterPaperWaste: true,
        greenOffsets: true,
      },
      refR32Kg: 120,
      refR410aKg: 180,
      refR134aKg: 80,
      fleetDieselBusL: 55000,
      fleetPetrolAdminL: 4000,
      fleetCngKg: 2000,
      commuteCngCarKmDay: 0,
      commuteEvTwoWheelerKmDay: 0,
      commuteEvFourWheelerKmDay: 0,
      builtUpAreaSqm: 24000,
      waterWastewaterKl: 85000,
      paperKg: 18000,
      dryPlasticWasteKg: 14000,
      eWasteKg: 2500,
      airTravelPassengerKm: 180000,
      rooftopSolarKwh: 220000,
      solarWaterHeaterKwhEq: 28000,
      biogasCompostingKg: 35000,
      matureTreesCount: 700,
    },
  },
  {
    id: 'high',
    name: 'High-Emission Campus (Exceeds Limit)',
    badge: '~2,380 kg CO₂e/capita',
    description: '2,000 headcount · Heavy grid, DG diesel & R-410A leakage · Action required',
    inputs: {
      campusName: '',
      headcount: 2000,
      activeDays: 220,
      gridElectricityKwh: 3900000,
      lpgKg: 52000,
      dgDieselL: 48000,
      commutePetrolTwoWheelerKmDay: 15000,
      commutePetrolCarKmDay: 5200,
      commuteDieselCarKmDay: 2400,
      commutePublicBusKmDay: 8000,
      commuteMetroRailKmDay: 2000,
      commuteWalkingCyclingKmDay: 2000,
      solidWasteLandfillKg: 340000,
      enabledSections: {
        refrigerants: true,
        campusFleet: true,
        additionalCommute: false,
        waterPaperWaste: true,
        greenOffsets: true,
      },
      refR32Kg: 140,
      refR410aKg: 320,
      refR134aKg: 110,
      fleetDieselBusL: 72000,
      fleetPetrolAdminL: 8000,
      fleetCngKg: 0,
      commuteCngCarKmDay: 0,
      commuteEvTwoWheelerKmDay: 0,
      commuteEvFourWheelerKmDay: 0,
      builtUpAreaSqm: 26000,
      waterWastewaterKl: 110000,
      paperKg: 28000,
      dryPlasticWasteKg: 24000,
      eWasteKg: 4000,
      airTravelPassengerKm: 240000,
      rooftopSolarKwh: 120000,
      solarWaterHeaterKwhEq: 10000,
      biogasCompostingKg: 20000,
      matureTreesCount: 450,
    },
  },
  {
    id: 'netzero',
    name: 'Net-Zero Aspirant Campus',
    badge: '~920 kg CO₂e/capita',
    description: '2,000 headcount · High rooftop solar, EV/metro transit & composting',
    inputs: {
      campusName: '',
      headcount: 2000,
      activeDays: 220,
      gridElectricityKwh: 2100000,
      lpgKg: 28000,
      dgDieselL: 6000,
      commutePetrolTwoWheelerKmDay: 6000,
      commutePetrolCarKmDay: 800,
      commuteDieselCarKmDay: 300,
      commutePublicBusKmDay: 18000,
      commuteMetroRailKmDay: 14000,
      commuteWalkingCyclingKmDay: 12000,
      solidWasteLandfillKg: 70000,
      enabledSections: {
        refrigerants: true,
        campusFleet: true,
        additionalCommute: true,
        waterPaperWaste: true,
        greenOffsets: true,
      },
      refR32Kg: 180,
      refR410aKg: 40,
      refR134aKg: 30,
      fleetDieselBusL: 18000,
      fleetPetrolAdminL: 1500,
      fleetCngKg: 8000,
      commuteCngCarKmDay: 1200,
      commuteEvTwoWheelerKmDay: 4500,
      commuteEvFourWheelerKmDay: 800,
      builtUpAreaSqm: 25000,
      waterWastewaterKl: 65000,
      paperKg: 9000,
      dryPlasticWasteKg: 8000,
      eWasteKg: 1500,
      airTravelPassengerKm: 90000,
      rooftopSolarKwh: 480000,
      solarWaterHeaterKwhEq: 45000,
      biogasCompostingKg: 65000,
      matureTreesCount: 1275,
    },
  },
];

export const EMPTY_INPUTS: CampusInputs = {
  campusName: '',
  headcount: null,
  activeDays: null,
  gridElectricityKwh: null,
  lpgKg: null,
  dgDieselL: null,
  commutePetrolTwoWheelerKmDay: null,
  commutePetrolCarKmDay: null,
  commuteDieselCarKmDay: null,
  commutePublicBusKmDay: null,
  commuteMetroRailKmDay: null,
  commuteWalkingCyclingKmDay: null,
  solidWasteLandfillKg: null,
  enabledSections: {
    refrigerants: false,
    campusFleet: false,
    additionalCommute: false,
    waterPaperWaste: false,
    greenOffsets: false,
  },
  refR32Kg: null,
  refR410aKg: null,
  refR134aKg: null,
  fleetDieselBusL: null,
  fleetPetrolAdminL: null,
  fleetCngKg: null,
  commuteCngCarKmDay: null,
  commuteEvTwoWheelerKmDay: null,
  commuteEvFourWheelerKmDay: null,
  builtUpAreaSqm: null,
  waterWastewaterKl: null,
  paperKg: null,
  dryPlasticWasteKg: null,
  eWasteKg: null,
  airTravelPassengerKm: null,
  rooftopSolarKwh: null,
  solarWaterHeaterKwhEq: null,
  biogasCompostingKg: null,
  matureTreesCount: null,
};

export const DEFAULT_INPUTS: CampusInputs = EMPTY_INPUTS;

export interface MethodologyFactorRow {
  category: 'Compulsory' | 'Optional';
  scope: 'Scope 1' | 'Scope 2' | 'Scope 3' | 'Green Offset';
  name: string;
  unit: string;
  factor: string;
  source: string;
}

export const METHODOLOGY_TABLE: MethodologyFactorRow[] = [
  { category: 'Compulsory', scope: 'Scope 2', name: 'Grid Electricity Consumption', unit: 'kWh/yr', factor: '0.675 kg CO₂/kWh', source: 'CEA India CO₂ Baseline Database' },
  { category: 'Compulsory', scope: 'Scope 1', name: 'Hostel / Canteen LPG Usage', unit: 'kg/yr (14.2 kg/cyl)', factor: '2.983 kg CO₂/kg (42.36/cyl)', source: 'IPCC AR6 / MoPNG India' },
  { category: 'Compulsory', scope: 'Scope 1', name: 'DG Set / Backup Generator Diesel', unit: 'L/yr', factor: '2.68 kg CO₂/L', source: 'IPCC AR6 Stationary Combustion' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Petrol Two-Wheeler', unit: 'km/day × active days', factor: '0.038 kg CO₂/km', source: 'India GHG Program / ARAI' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Petrol Car', unit: 'km/day × active days', factor: '0.154 kg CO₂/km', source: 'India GHG Program / ARAI' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Diesel Car', unit: 'km/day × active days', factor: '0.149 kg CO₂/km', source: 'India GHG Program / ARAI' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Public / City Bus', unit: 'passenger-km/day × days', factor: '0.028 kg CO₂/pkm', source: 'India GHG Program' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Metro / Electric Rail', unit: 'passenger-km/day × days', factor: '0.014 kg CO₂/pkm', source: 'CEA Grid-Adjusted Rail' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Commute: Walking / Cycling', unit: 'km/day × active days', factor: '0.000 kg CO₂/km', source: 'Zero-Emission Active Transit' },
  { category: 'Compulsory', scope: 'Scope 3', name: 'Solid Waste (Landfill)', unit: 'kg/yr', factor: '0.52 kg CO₂e/kg', source: 'IPCC AR6 Waste Sector' },
  { category: 'Optional', scope: 'Scope 1', name: 'Refrigerant: R-32 (Split ACs)', unit: 'kg leaked/yr', factor: '771 kg CO₂e/kg', source: 'IPCC AR6 GWP-100' },
  { category: 'Optional', scope: 'Scope 1', name: 'Refrigerant: R-410A (VRF / Commercial)', unit: 'kg leaked/yr', factor: '2,256 kg CO₂e/kg', source: 'IPCC AR6 GWP-100' },
  { category: 'Optional', scope: 'Scope 1', name: 'Refrigerant: R-134a (Chillers / Coolers)', unit: 'kg leaked/yr', factor: '1,530 kg CO₂e/kg', source: 'IPCC AR6 GWP-100' },
  { category: 'Optional', scope: 'Scope 1', name: 'Campus Shuttle / Bus (Diesel)', unit: 'L/yr', factor: '2.68 kg CO₂/L', source: 'IPCC AR6 Mobile Combustion' },
  { category: 'Optional', scope: 'Scope 1', name: 'Campus Admin Petrol Vehicles', unit: 'L/yr', factor: '2.31 kg CO₂/L', source: 'IPCC AR6 Mobile Combustion' },
  { category: 'Optional', scope: 'Scope 1', name: 'Campus CNG Vehicles', unit: 'kg/yr', factor: '2.69 kg CO₂/kg', source: 'India GHG Program' },
  { category: 'Optional', scope: 'Scope 3', name: 'Commute: CNG Car', unit: 'km/day × active days', factor: '0.112 kg CO₂/km', source: 'India GHG Program / ARAI' },
  { category: 'Optional', scope: 'Scope 3', name: 'Commute: E-Scooter / EV Two-Wheeler', unit: 'km/day × active days', factor: '0.012 kg CO₂/km', source: 'CEA Grid-Adjusted EV' },
  { category: 'Optional', scope: 'Scope 3', name: 'Commute: EV Four-Wheeler', unit: 'km/day × active days', factor: '0.045 kg CO₂/km', source: 'CEA Grid-Adjusted EV' },
  { category: 'Optional', scope: 'Scope 3', name: 'Municipal Water & Wastewater', unit: 'kL/yr', factor: '0.42 kg CO₂e/kL', source: 'IPCC / Urban Water Utility' },
  { category: 'Optional', scope: 'Scope 3', name: 'Paper Consumption (Exams & Office)', unit: 'kg/yr', factor: '0.95 kg CO₂e/kg', source: 'IPCC / Pulp & Paper LCA' },
  { category: 'Optional', scope: 'Scope 3', name: 'Dry Plastic / Packaging Waste', unit: 'kg/yr', factor: '0.48 kg CO₂e/kg', source: 'IPCC AR6 Waste Sector' },
  { category: 'Optional', scope: 'Scope 3', name: 'E-Waste Generated (Lab PCs/Peripherals)', unit: 'kg/yr', factor: '1.20 kg CO₂e/kg', source: 'IPCC / E-Waste Processing' },
  { category: 'Optional', scope: 'Scope 3', name: 'Academic / Research Air Travel', unit: 'passenger-km/yr', factor: '0.158 kg CO₂e/pkm', source: 'IPCC Aviation' },
  { category: 'Optional', scope: 'Green Offset', name: 'On-Campus Rooftop Solar Generation', unit: 'kWh/yr', factor: '-0.675 kg CO₂/kWh', source: 'CEA India Grid Displacement' },
  { category: 'Optional', scope: 'Green Offset', name: 'Solar Water Heaters', unit: 'kWh eq./yr saved', factor: '-0.675 kg CO₂/kWh', source: 'CEA India Grid Displacement' },
  { category: 'Optional', scope: 'Green Offset', name: 'Biogas / Wet-Waste Composting', unit: 'kg/yr diverted', factor: '-0.41 kg CO₂e/kg', source: 'IPCC Methane Avoidance' },
  { category: 'Optional', scope: 'Green Offset', name: 'Campus Mature Tree Canopy', unit: 'trees', factor: '-21 kg CO₂/tree/yr', source: 'IPCC AFOLU Sequestration' },
];
