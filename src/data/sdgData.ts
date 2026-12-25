export interface SdgItem {
  number: number;
  title: string;
  tier: 1 | 2 | 3;
  color: string;
  campusConnection: string;
}

export const ALL_17_SDGS: SdgItem[] = [
  // Tier 1: Direct Quantitative Impact (SDGs 7, 11, 12, 13)
  {
    number: 7,
    title: 'Affordable and Clean Energy',
    tier: 1,
    color: '#FCC30B',
    campusConnection: 'Rooftop solar PV, solar water heaters, and campus EUI efficiency displacing CEA thermal grid power.',
  },
  {
    number: 11,
    title: 'Sustainable Cities and Communities',
    tier: 1,
    color: '#FD9D24',
    campusConnection: 'Low-carbon student & staff commuting via public bus, metro rail, EVs, and walking/cycling.',
  },
  {
    number: 12,
    title: 'Responsible Consumption and Production',
    tier: 1,
    color: '#BF8B2E',
    campusConnection: 'Landfill waste reduction, wet-waste biogas/composting, paper conservation, and e-waste recovery.',
  },
  {
    number: 13,
    title: 'Climate Action',
    tier: 1,
    color: '#3F7E44',
    campusConnection: 'Comprehensive Scope 1, 2 & 3 GHG inventory benchmarked against the 1,500 kg CO₂e/capita/yr target.',
  },

  // Tier 2: Ecological & Health Co-Benefits (SDGs 3, 6, 14, 15)
  {
    number: 3,
    title: 'Good Health and Well-Being',
    tier: 2,
    color: '#4C9F38',
    campusConnection: 'Reduced diesel DG exhaust, cleaner campus air quality, and active walking/cycling transit.',
  },
  {
    number: 6,
    title: 'Clean Water and Sanitation',
    tier: 2,
    color: '#26BDE2',
    campusConnection: 'Thermal power cooling water saved (2.2 L/kWh solar) plus municipal water & wastewater tracking.',
  },
  {
    number: 14,
    title: 'Life Below Water',
    tier: 2,
    color: '#0A97D9',
    campusConnection: 'Diverting dry plastic packaging and hazardous e-waste away from waterways and coastal runoff.',
  },
  {
    number: 15,
    title: 'Life on Land',
    tier: 2,
    color: '#56C02B',
    campusConnection: 'Campus mature tree canopy carbon sequestration and urban biodiversity preservation.',
  },

  // Tier 3: Systemic & Institutional Governance (SDGs 1, 2, 4, 5, 8, 9, 10, 16, 17)
  {
    number: 1,
    title: 'No Poverty',
    tier: 3,
    color: '#E5243B',
    campusConnection: 'Lower utility & fuel bills free institutional funds for student scholarships and campus aid.',
  },
  {
    number: 2,
    title: 'Zero Hunger',
    tier: 3,
    color: '#DDA63A',
    campusConnection: 'Hostel & canteen wet-waste composting and biogas loops supporting campus food sustainability.',
  },
  {
    number: 4,
    title: 'Quality Education',
    tier: 3,
    color: '#C5192D',
    campusConnection: 'Living-lab carbon literacy, student sustainability audits, and applied green chemistry education.',
  },
  {
    number: 5,
    title: 'Gender Equality',
    tier: 3,
    color: '#FF3A21',
    campusConnection: 'Safe, accessible, and affordable campus shuttle and public transit infrastructure for all.',
  },
  {
    number: 8,
    title: 'Decent Work and Economic Growth',
    tier: 3,
    color: '#A21942',
    campusConnection: 'Green campus operations creating skilled solar, HVAC, and waste-management roles.',
  },
  {
    number: 9,
    title: 'Industry, Innovation and Infrastructure',
    tier: 3,
    color: '#FD6925',
    campusConnection: 'Low-GWP R-32 HVAC retrofits, EV charging, and smart building energy management.',
  },
  {
    number: 10,
    title: 'Reduced Inequalities',
    tier: 3,
    color: '#DD1367',
    campusConnection: 'Equitable access to clean energy, shaded green spaces, and low-cost public transit.',
  },
  {
    number: 16,
    title: 'Peace, Justice and Strong Institutions',
    tier: 3,
    color: '#00689D',
    campusConnection: 'Transparent, auditable ESG carbon reporting aligned with CEA India and IPCC standards.',
  },
  {
    number: 17,
    title: 'Partnerships for the Goals',
    tier: 3,
    color: '#19486A',
    campusConnection: 'Multi-stakeholder collaboration across students, faculty, administration, and local utilities.',
  },
];
