import {
  BENCHMARKS,
  type CampusCalculationResult,
  type CampusInputs,
} from '../data/campusFactors';

export interface ReductionStep {
  title: string;
  action: string;
  co2SavedKgYr: number;
  rupeeSavingsYr: string;
  priority: 'High' | 'Medium';
}

export interface AuditReport {
  mode: 'gemini' | 'offline';
  modelUsed?: string;
  fallbackReason?: string;
  generatedAt: string;
  executiveVerdict: string;
  topHotspots: Array<{
    title: string;
    kgCo2e: number;
    sharePct: number;
    scope: string;
    note: string;
  }>;
  reductionSteps: ReductionStep[];
  sdgHighlights: string[];
}

export function sanitizeReportText(text: string): string {
  if (!text) return '';
  return text
    .replace(/CO_\{2\}e|CO_2e/gi, 'CO₂e')
    .replace(/CO_\{2\}|CO_2/gi, 'CO₂')
    .replace(/\\(?:text|mathrm)\{([^}]*)\}/g, '$1')
    .replace(/\\\(|\\\)|\\\[|\\\]/g, '')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\\\$/g, '$')
    .replace(/~/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function formatNum(n: number): string {
  return Math.round(n).toLocaleString('en-IN');
}

function formatInr(rupees: number): string {
  if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(2)} Lakh/yr`;
  }
  return `₹${Math.round(rupees).toLocaleString('en-IN')}/yr`;
}

export function generateOfflineReport(
  inputs: CampusInputs,
  result: CampusCalculationResult,
  fallbackReason?: string
): AuditReport {
  const perCapita = result.perCapita;
  const gap1500 = perCapita - BENCHMARKS.TARGET_LOW_CARBON_KG;
  const gap2000 = perCapita - BENCHMARKS.NATIONAL_PER_CAPITA_KG;

  const campusLabel = inputs.campusName?.trim() || 'Your campus';
  let executiveVerdict = '';
  if (perCapita <= BENCHMARKS.TARGET_LOW_CARBON_KG) {
    executiveVerdict = `Compliant — Within Indian Low-Carbon Campus Target. ${campusLabel} records ${formatNum(
      perCapita
    )} kg CO₂e/capita/yr across ${formatNum(inputs.headcount ?? 0)} members, sitting ${formatNum(
      Math.abs(gap1500)
    )} kg/capita below the 1,500 kg target and ${formatNum(
      Math.abs(gap2000)
    )} kg/capita below the 2,000 kg national reference. Continue scaling rooftop solar and zero-waste diversion to progress toward Net-Zero.`;
  } else if (perCapita <= BENCHMARKS.NATIONAL_PER_CAPITA_KG) {
    executiveVerdict = `Moderate — Approaching National Average. At ${formatNum(
      perCapita
    )} kg CO₂e/capita/yr, your campus exceeds the 1,500 kg Low-Carbon Campus Target by +${formatNum(
      gap1500
    )} kg/capita, though it remains ${formatNum(
      Math.abs(gap2000)
    )} kg/capita below the 2,000 kg national reference. Targeted interventions on your top 3 hotspots can bring the campus under 1,500 kg/capita within 12–18 months.`;
  } else {
    executiveVerdict = `Action Required — Exceeds Recommended Limit. At ${formatNum(
      perCapita
    )} kg CO₂e/capita/yr, your campus exceeds the 1,500 kg Low-Carbon Target by +${formatNum(
      gap1500
    )} kg/capita and exceeds the 2,000 kg India National Per-Capita Reference by +${formatNum(
      gap2000
    )} kg/capita. Immediate decarbonization of grid power, high-GWP refrigerants, and commuting is recommended.`;
  }

  const topHotspots = result.hotspots.slice(0, 3).map((h) => {
    let note = '';
    if (h.id === 'grid') {
      note = 'Driven by CEA thermal-heavy grid factor (0.675 kg CO₂/kWh).';
    } else if (h.id === 'refrigerants') {
      note = 'High-GWP R-410A (2,256×) & R-134a (1,530×) chiller/AC leakage.';
    } else if (h.id === 'commute_compulsory' || h.id === 'commute_add') {
      note = `Calculated over ${inputs.activeDays ?? 220} active academic days/yr.`;
    } else if (h.id === 'dg') {
      note = 'Stationary diesel combustion during grid outages (2.68 kg CO₂/L).';
    } else if (h.id === 'landfill') {
      note = 'Unsegregated organic & dry waste methane potential (0.52 kg CO₂e/kg).';
    } else {
      note = `Represents ${h.sharePct.toFixed(1)}% of gross campus emissions.`;
    }
    return {
      title: h.label,
      kgCo2e: Math.round(h.kgCo2e),
      sharePct: Number(h.sharePct.toFixed(1)),
      scope: h.scope,
      note,
    };
  });

  // Dynamic, hotspot-driven reduction steps tailored to actual campus emissions
  const reductionSteps: ReductionStep[] = [];
  const topIds = new Set(result.hotspots.slice(0, 3).map((h) => h.id));
  const isAlreadyCompliant = perCapita <= BENCHMARKS.TARGET_LOW_CARBON_KG;

  // 1. Grid Electricity (Solar PV or Open-Access Green PPA)
  if ((inputs.gridElectricityKwh ?? 0) > 0) {
    const sharePct = isAlreadyCompliant ? 0.15 : 0.3;
    const targetSolarKwh = Math.round((inputs.gridElectricityKwh ?? 0) * sharePct);
    const solarKw = Math.max(15, Math.round(targetSolarKwh / 1450));
    const solarCo2Saved = Math.round(targetSolarKwh * 0.675);
    const solarInrSaved = targetSolarKwh * 8.0;
    reductionSteps.push({
      title: isAlreadyCompliant
        ? `Scale Open-Access Solar PPA (+${formatNum(solarKw)} kWp eq.) Toward Net-Zero`
        : `Install ${formatNum(solarKw)} kWp Rooftop Solar PV + LED/BLDC Retrofits`,
      action: `Displaces ${Math.round(sharePct * 100)}% of grid load (approx. ${formatNum(
        targetSolarKwh
      )} kWh/yr) and saves approx. ${formatNum(targetSolarKwh * 2.2)} L/yr of thermal cooling water.`,
      co2SavedKgYr: solarCo2Saved,
      rupeeSavingsYr: formatInr(solarInrSaved),
      priority: topIds.has('grid') ? 'High' : 'Medium',
    });
  }

  // 2. Backup DG Diesel (only if significant)
  if ((inputs.dgDieselL ?? 0) > 3000) {
    const dgSavedL = Math.round((inputs.dgDieselL ?? 0) * 0.6);
    const dgCo2Saved = Math.round(dgSavedL * 2.68);
    reductionSteps.push({
      title: 'Replace Diesel DG Runtime with Solar-BESS Microgrid Backup',
      action: `Cutting ${formatNum(
        dgSavedL
      )} L/yr of backup diesel via lithium battery storage eliminates peak-outage diesel combustion and campus air pollution.`,
      co2SavedKgYr: dgCo2Saved,
      rupeeSavingsYr: formatInr(dgSavedL * 92),
      priority: topIds.has('dg') ? 'High' : 'Medium',
    });
  }

  // 3. Refrigerants (only if enabled and > 20,000 kg)
  if (inputs.enabledSections.refrigerants && result.breakdown.refrigerants > 20000) {
    const r410aLeak = inputs.refR410aKg ?? 0;
    const savedFromLeakRepair = Math.round(result.breakdown.refrigerants * 0.55);
    reductionSteps.push({
      title:
        r410aLeak > 50
          ? 'Phase Out High-GWP R-410A (2,256×) Units to R-32 / R-290 Chillers'
          : 'Quarterly Ultrasonic HVAC Leak Detection & Valve Sealing',
      action:
        r410aLeak > 50
          ? `Retrofitting R-410A commercial VRF units to R-32 (GWP 771) and enforcing quarterly pressure checks cuts refrigerant leakage by approx. 55%.`
          : `Preventative maintenance on split ACs and water coolers prevents fugitive refrigerant loss by approx. 55%.`,
      co2SavedKgYr: savedFromLeakRepair,
      rupeeSavingsYr: formatInr(180000),
      priority: topIds.has('refrigerants') ? 'High' : 'Medium',
    });
  }

  // 4. Commute: tailored to Cars vs Two-Wheelers
  const activeDays = inputs.activeDays ?? 220;
  const carKmYear =
    ((inputs.commutePetrolCarKmDay ?? 0) + (inputs.commuteDieselCarKmDay ?? 0)) * activeDays;
  const twoWheelerKmYear = (inputs.commutePetrolTwoWheelerKmDay ?? 0) * activeDays;

  if (carKmYear > twoWheelerKmYear * 0.4 && carKmYear > 0) {
    const shiftKm = carKmYear * 0.35;
    const savedCarCo2 = Math.round(shiftKm * (0.152 - 0.028));
    reductionSteps.push({
      title: '35% Private Car-to-Metro/Bus Feeder Shuttle Shift',
      action: `Run electric feeder shuttles from nearby metro/bus stops and introduce carpool-only campus parking to shift 35% of daily car commute.`,
      co2SavedKgYr: savedCarCo2,
      rupeeSavingsYr: formatInr(shiftKm * 6.5),
      priority: topIds.has('commute_compulsory') ? 'High' : 'Medium',
    });
  } else if (twoWheelerKmYear > 0) {
    const shift2WKm = twoWheelerKmYear * 0.4;
    const saved2WCo2 = Math.round(shift2WKm * (0.038 - 0.012));
    reductionSteps.push({
      title: 'Solar-Powered E-Scooter Charging Bays & Cycle Sharing',
      action: `Incentivize 40% of petrol two-wheeler commuters to switch to EV 2-wheelers or campus bicycles with shaded solar charging docks.`,
      co2SavedKgYr: saved2WCo2,
      rupeeSavingsYr: formatInr(shift2WKm * 2.2),
      priority: topIds.has('commute_compulsory') ? 'High' : 'Medium',
    });
  }

  // 5. Landfill Organic Waste / Biogas (only if landfill > 5,000 kg)
  const landfillKg = inputs.solidWasteLandfillKg ?? 0;
  if (landfillKg > 5000) {
    const divertKg = Math.round(landfillKg * 0.65);
    const savedWasteCo2 = Math.round(divertKg * (0.52 + 0.41) * 0.65);
    reductionSteps.push({
      title: 'Zero-Waste Hostel Biogas Digester & Aerobic Composting',
      action: `Divert ${formatNum(
        divertKg
      )} kg/yr (65%) of food & garden waste from landfill to produce clean cooking biogas (offsetting LPG) and campus fertilizer.`,
      co2SavedKgYr: savedWasteCo2,
      rupeeSavingsYr: formatInr(divertKg * 2.8),
      priority: topIds.has('landfill') ? 'High' : 'Medium',
    });
  }

  // 6. Paper / Water / Air Travel if enabled & meaningful
  if (inputs.enabledSections.waterPaperWaste && (inputs.paperKg ?? 0) > 5000) {
    const paperSavedKg = Math.round((inputs.paperKg ?? 0) * 0.5);
    reductionSteps.push({
      title: 'Paperless Exams, Digital Circulars & Duplex Printing Policy',
      action: `Digitizing internal assessments and forms cuts paper use by 50% (${formatNum(
        paperSavedKg
      )} kg/yr saved).`,
      co2SavedKgYr: Math.round(paperSavedKg * 0.95),
      rupeeSavingsYr: formatInr(paperSavedKg * 110),
      priority: 'Medium',
    });
  }

  reductionSteps.sort((a, b) => b.co2SavedKgYr - a.co2SavedKgYr);

  const sdgHighlights = [
    `SDG 7 (Clean Energy): ${formatNum(
      inputs.enabledSections.greenOffsets ? inputs.rooftopSolarKwh ?? 0 : 0
    )} kWh/yr rooftop solar + ${formatNum(
      inputs.enabledSections.greenOffsets ? inputs.solarWaterHeaterKwhEq ?? 0 : 0
    )} kWh eq. solar thermal.`,
    `SDG 6 (Clean Water): ${formatNum(
      result.waterCoBenefitLiters
    )} L/yr of thermal power plant cooling water conserved via on-campus solar.`,
    `SDG 13 (Climate Action): Net footprint of ${formatNum(
      result.perCapita
    )} kg CO₂e/capita/yr (${result.compliance.shortLabel}).`,
    `SDG 15 (Life on Land): ${formatNum(
      inputs.enabledSections.greenOffsets ? inputs.matureTreesCount ?? 0 : 0
    )} mature campus trees sequestering ${formatNum(
      result.breakdown.treeCanopyOffset
    )} kg CO₂/yr.`,
  ];

  return {
    mode: 'offline',
    fallbackReason,
    generatedAt: new Date().toLocaleString('en-IN'),
    executiveVerdict,
    topHotspots,
    reductionSteps: reductionSteps.slice(0, 4),
    sdgHighlights,
  };
}

function parseAiJsonToReport(rawText: string, modelLabel: string): AuditReport {
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);
  return {
    mode: 'gemini',
    modelUsed: modelLabel,
    generatedAt: new Date().toLocaleString('en-IN'),
    executiveVerdict: sanitizeReportText(String(parsed.executiveVerdict || '')),
    topHotspots: Array.isArray(parsed.topHotspots)
      ? parsed.topHotspots.slice(0, 3).map((s: Record<string, unknown>) => ({
          title: sanitizeReportText(String(s.title || '')),
          kgCo2e: Number(s.kgCo2e || 0),
          sharePct: Number(s.sharePct || 0),
          scope: sanitizeReportText(String(s.scope || '')),
          note: sanitizeReportText(String(s.note || '')),
        }))
      : [],
    reductionSteps: Array.isArray(parsed.reductionSteps)
      ? parsed.reductionSteps.slice(0, 4).map((s: Record<string, unknown>) => ({
          title: sanitizeReportText(String(s.title || '')),
          action: sanitizeReportText(String(s.action || '')),
          co2SavedKgYr: Number(s.co2SavedKgYr || 0),
          rupeeSavingsYr: sanitizeReportText(String(s.rupeeSavingsYr || '')),
          priority: s.priority === 'High' ? 'High' : 'Medium',
        }))
      : [],
    sdgHighlights: Array.isArray(parsed.sdgHighlights)
      ? parsed.sdgHighlights.slice(0, 5).map((item: unknown) => sanitizeReportText(String(item || '')))
      : [],
  };
}

async function callOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  prompt: string,
  providerLabel: string
): Promise<{ report: AuditReport | null; error?: string }> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Return ONLY valid JSON.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const txt = await res.text();
    return { report: null, error: `${providerLabel} HTTP ${res.status}: ${txt.slice(0, 140)}` };
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) return { report: null, error: `${providerLabel} returned empty content` };
  return { report: parseAiJsonToReport(text, `${model} (${providerLabel})`) };
}

export async function generateGeminiReport(
  apiKey: string,
  inputs: CampusInputs,
  result: CampusCalculationResult
): Promise<AuditReport> {
  const cleanKey = apiKey.replace(/[\s"']/g, '').replace(/^key=/i, '');
  if (!cleanKey) {
    return generateOfflineReport(inputs, result);
  }

  const payloadSummary = {
    headcount: inputs.headcount ?? 0,
    activeDays: inputs.activeDays ?? 220,
    scope1Kg: Math.round(result.scope1),
    scope2Kg: Math.round(result.scope2),
    scope3Kg: Math.round(result.scope3),
    grossEmissionsKg: Math.round(result.grossEmissions),
    greenOffsetsKg: Math.round(result.greenOffsets),
    netEmissionsKg: Math.round(result.netEmissions),
    netPerCapitaKg: Math.round(result.perCapita),
    complianceStatus: result.compliance.label,
    targetLowCarbonBenchmarkKg: BENCHMARKS.TARGET_LOW_CARBON_KG,
    nationalPerCapitaReferenceKg: BENCHMARKS.NATIONAL_PER_CAPITA_KG,
    euiKwhPerSqm: result.eui !== null ? Number(result.eui.toFixed(1)) : null,
    waterCoBenefitLiters: Math.round(result.waterCoBenefitLiters),
    greenOffsetInputs: inputs.enabledSections.greenOffsets
      ? {
          rooftopSolarKwh: inputs.rooftopSolarKwh ?? 0,
          solarWaterHeaterKwhEq: inputs.solarWaterHeaterKwhEq ?? 0,
          biogasCompostingKg: inputs.biogasCompostingKg ?? 0,
          matureTreesCount: inputs.matureTreesCount ?? 0,
        }
      : null,
    enabledOptionalSections: inputs.enabledSections,
    topHotspots: result.hotspots.slice(0, 3).map((h) => ({
      label: h.label,
      scope: h.scope,
      kgCo2e: Math.round(h.kgCo2e),
      sharePct: Number(h.sharePct.toFixed(1)),
    })),
  };

  const prompt = `You are EcoCampus AI, an expert Indian university sustainability auditor.
Analyze this exact campus carbon inventory JSON (do NOT mention any specific city, college, or university name):
${JSON.stringify(payloadSummary, null, 2)}

FORMATTING RULES:
- NEVER output LaTeX syntax (no $...$, no \\(...\\), no ~, no \\text{}, no CO_{2}e).
- Always use plain text numbers and "CO2e" (for example: "32,40,000 kg CO2e/yr").

Return ONLY valid JSON (no markdown fences) matching this exact schema:
{
  "executiveVerdict": "2-3 sentence crisp verdict stating exact gap above/below 1,500 kg target and 2,000 kg national reference.",
  "topHotspots": [
    { "title": "string", "kgCo2e": number, "sharePct": number, "scope": "Scope 1|Scope 2|Scope 3", "note": "short technical note" }
  ],
  "reductionSteps": [
    { "title": "string", "action": "quantified intervention e.g. kW solar sizing, refrigerant retrofit, transit shift, composting", "co2SavedKgYr": number, "rupeeSavingsYr": "e.g. ₹4.50 Lakh/yr", "priority": "High|Medium" }
  ],
  "sdgHighlights": [
    "SDG X (Name): concise quantified highlight"
  ]
}`;

  const errors: string[] = [];

  // 1. Support Groq, OpenRouter, OpenAI keys automatically if provided
  try {
    if (cleanKey.startsWith('gsk_')) {
      const res = await callOpenAiCompatible(
        'https://api.groq.com/openai/v1/chat/completions',
        cleanKey,
        'llama-3.3-70b-versatile',
        prompt,
        'Groq'
      );
      if (res.report) return res.report;
      if (res.error) errors.push(res.error);
    } else if (cleanKey.startsWith('sk-or-')) {
      const res = await callOpenAiCompatible(
        'https://openrouter.ai/api/v1/chat/completions',
        cleanKey,
        'google/gemini-2.5-flash',
        prompt,
        'OpenRouter'
      );
      if (res.report) return res.report;
      if (res.error) errors.push(res.error);
    } else if (cleanKey.startsWith('sk-')) {
      const res = await callOpenAiCompatible(
        'https://api.openai.com/v1/chat/completions',
        cleanKey,
        'gpt-4o-mini',
        prompt,
        'OpenAI'
      );
      if (res.report) return res.report;
      if (res.error) errors.push(res.error);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Network error');
  }

  // 2. Google Gemini keys (AIza... or AQ....) — try BOTH Generative Language API and Vertex AI Express
  const candidateModels = [
    'gemini-2.5-flash',
    'gemini-3-flash',
    'gemini-3-flash-preview',
    'gemini-2.5-flash-lite',
    'gemini-4-hydrogen',
  ];

  const tryGoogleEndpoint = async (
    url: string,
    headers: Record<string, string>,
    label: string
  ): Promise<AuditReport | null> => {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      errors.push(`${label} HTTP ${response.status}: ${errText.slice(0, 120)}`);
      return null;
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      errors.push(`${label} returned empty content`);
      return null;
    }
    return parseAiJsonToReport(rawText, label);
  };

  if (!cleanKey.startsWith('gsk_') && !cleanKey.startsWith('sk-')) {
    for (const model of candidateModels) {
      // Try Google AI Studio / Generative Language API (both header & query param)
      try {
        const glReport = await tryGoogleEndpoint(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
            cleanKey
          )}`,
          {
            'Content-Type': 'application/json',
            'x-goog-api-key': cleanKey,
          },
          model
        );
        if (glReport) return glReport;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'Network error');
      }

      // Try Vertex AI Express Mode endpoint
      try {
        const vxReport = await tryGoogleEndpoint(
          `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${encodeURIComponent(
            cleanKey
          )}`,
          {
            'Content-Type': 'application/json',
            'x-goog-api-key': cleanKey,
          },
          `${model} (Vertex)`
        );
        if (vxReport) return vxReport;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : 'Network error');
      }
    }

    // Dynamic model discovery on Generative Language API
    try {
      const listRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
          cleanKey
        )}`,
        { headers: { 'x-goog-api-key': cleanKey } }
      );
      if (listRes.ok) {
        const listData = await listRes.json();
        const dynamicModel = (listData?.models || []).find(
          (m: { name?: string; supportedGenerationMethods?: string[] }) =>
            typeof m.name === 'string' &&
            m.name.includes('gemini') &&
            !m.name.includes('embedding') &&
            Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes('generateContent')
        );
        if (dynamicModel?.name) {
          const modelId = String(dynamicModel.name).replace(/^models\//, '');
          const rep = await tryGoogleEndpoint(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${encodeURIComponent(
              cleanKey
            )}`,
            { 'Content-Type': 'application/json', 'x-goog-api-key': cleanKey },
            modelId
          );
          if (rep) return rep;
        }
      }
    } catch (err) {
      errors.push(err instanceof Error ? err.message : 'Model discovery failed');
    }
  }

  return generateOfflineReport(
    inputs,
    result,
    `AI API unavailable (${errors[0] || 'Request failed'}). Generated using deterministic offline audit engine.`
  );
}

export function exportCampusCsv(inputs: CampusInputs, result: CampusCalculationResult): void {
  const rows: Array<[string, string | number, string]> = [
    ['Metric / Input', 'Value', 'Unit / Notes'],
    ['Campus Name', inputs.campusName?.trim() || 'Not Specified', 'Institution'],
    ['Campus Headcount', inputs.headcount ?? 0, 'Students + Faculty + Staff'],
    ['Active Academic Days', inputs.activeDays ?? 0, 'days/yr'],
    ['Grid Electricity Consumption', inputs.gridElectricityKwh ?? 0, 'kWh/yr'],
    ['Hostel / Canteen LPG', inputs.lpgKg ?? 0, 'kg/yr'],
    ['DG Set Diesel', inputs.dgDieselL ?? 0, 'L/yr'],
    ['Landfill Solid Waste', inputs.solidWasteLandfillKg ?? 0, 'kg/yr'],
    ['Scope 1 Emissions', result.scope1.toFixed(1), 'kg CO2e/yr'],
    ['Scope 2 Emissions', result.scope2.toFixed(1), 'kg CO2e/yr'],
    ['Scope 3 Emissions', result.scope3.toFixed(1), 'kg CO2e/yr'],
    ['Gross Emissions', result.grossEmissions.toFixed(1), 'kg CO2e/yr'],
    ['Green Offsets', result.greenOffsets.toFixed(1), 'kg CO2e/yr subtracted'],
    ['Net Annual Emissions', result.netEmissions.toFixed(1), 'kg CO2e/yr'],
    ['Net Per-Capita Footprint', result.perCapita.toFixed(1), 'kg CO2e/capita/yr'],
    ['Compliance Status', result.compliance.label, 'vs 1,500 & 2,000 kg benchmarks'],
    ['Building EUI', result.eui !== null ? result.eui.toFixed(1) : 'N/A', 'kWh/m2/yr'],
    ['Water Co-Benefit (Solar)', result.waterCoBenefitLiters.toFixed(0), 'L/yr saved'],
  ];

  const csvContent = rows
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ecocampus-carbon-audit-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
