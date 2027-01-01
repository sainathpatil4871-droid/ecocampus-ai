import { useEffect, useMemo, useState } from 'react';
import { AuditReportModal } from './components/AuditReportModal';
import { CalculatorView } from './components/CalculatorView';
import { DashboardView } from './components/DashboardView';
import { IndianStandardsView } from './components/IndianStandardsView';
import { LandingView } from './components/LandingView';
import { MethodologyView } from './components/MethodologyView';
import { Navbar, type AppTab } from './components/Navbar';
import { SaasLayout } from './components/SaasLayout';
import { SdgMappingView } from './components/SdgMappingView';
import type { ThemeMode } from './components/ThemeToggle';
import {
  calculateCampusFootprint,
  DEFAULT_INPUTS,
  type CampusInputs,
} from './data/campusFactors';

const STORAGE_INPUTS_KEY = 'ecocampus_inputs_v2';
const STORAGE_TAB_KEY = 'ecocampus_active_tab_v1';
const STORAGE_THEME_KEY = 'ecocampus_theme_v1';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TAB_KEY) as AppTab | null;
      if (
        saved &&
        ['landing', 'dashboard', 'calculator', 'standards', 'sdg', 'methodology'].includes(saved)
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'landing';
  });

  const [inputs, setInputs] = useState<CampusInputs>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_INPUTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CampusInputs>;
        return {
          ...DEFAULT_INPUTS,
          ...parsed,
          enabledSections: {
            ...DEFAULT_INPUTS.enabledSections,
            ...(parsed.enabledSections || {}),
          },
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_INPUTS;
  });

  const [isReportOpen, setIsReportOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INPUTS_KEY, JSON.stringify(inputs));
    } catch {
      // ignore storage errors
    }
  }, [inputs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TAB_KEY, activeTab);
    } catch {
      // ignore storage errors
    }
  }, [activeTab]);

  const result = useMemo(() => calculateCampusFootprint(inputs), [inputs]);

  const handleNavigate = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <>
      {activeTab === 'landing' ? (
        <div className="min-h-screen flex flex-col bg-[var(--bg-page)] text-[var(--text-main)]">
          <Navbar
            activeTab={activeTab}
            onNavigate={handleNavigate}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
          <main className="flex-1 no-print">
            <LandingView onNavigate={handleNavigate} />
          </main>
          <footer className="no-print border-t border-[var(--border-warm)] bg-[var(--bg-card)]">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-main)]">
                EcoCampus AI — Campus Carbon Footprint Calculator &amp; Sustainability Agent
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                CEA India &amp; IPCC AR6 Scope 1–3 Framework
              </span>
            </div>
          </footer>
        </div>
      ) : (
        <SaasLayout
          activeTab={activeTab}
          onNavigate={handleNavigate}
          onOpenAiReport={() => setIsReportOpen(true)}
          inputs={inputs}
          result={result}
          theme={theme}
          onToggleTheme={toggleTheme}
        >
          {activeTab === 'dashboard' && (
            <DashboardView
              inputs={inputs}
              result={result}
              onNavigate={handleNavigate}
              onLoadPreset={(presetInputs) => setInputs(presetInputs)}
              onOpenAiReport={() => setIsReportOpen(true)}
            />
          )}
          {activeTab === 'calculator' && (
            <CalculatorView
              inputs={inputs}
              result={result}
              onChange={setInputs}
              onReset={() => setInputs(DEFAULT_INPUTS)}
              onOpenAiReport={() => setIsReportOpen(true)}
            />
          )}
          {activeTab === 'standards' && (
            <IndianStandardsView
              campusName={inputs.campusName}
              result={result}
              onGoCalculator={() => handleNavigate('calculator')}
              onLoadPreset={(presetInputs) => setInputs(presetInputs)}
            />
          )}
          {activeTab === 'sdg' && <SdgMappingView inputs={inputs} result={result} />}
          {activeTab === 'methodology' && <MethodologyView />}
        </SaasLayout>
      )}

      <AuditReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        inputs={inputs}
        result={result}
      />
    </>
  );
}

export default App;
