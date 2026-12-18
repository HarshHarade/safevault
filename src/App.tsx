import { useCallback, useState } from 'react';
import { CyberBackground } from './components/CyberBackground';
import { DashboardView } from './components/DashboardView';
import { LandingView } from './components/LandingView';
import { Navbar } from './components/Navbar';
import { VaultDoorTransition } from './components/VaultDoorTransition';
import type { ForensicsAnalysisResult } from './types/forensics';

export default function App() {
  const [activeView, setActiveView] = useState<'landing' | 'dashboard'>('landing');
  const [isDoorAnimating, setIsDoorAnimating] = useState(false);
  const [analysis, setAnalysis] = useState<ForensicsAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const scrollToSection = useCallback((sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  const runSampleAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useSample: true }),
      });
      const data = (await response.json()) as ForensicsAnalysisResult & { error?: string };
      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze sample log dataset.');
      }
      setAnalysis(data);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to reach forensics engine.');
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const analyzeFileContent = useCallback(
    async (content: string, fileName: string, format: 'csv' | 'json') => {
      setIsAnalyzing(true);
      setErrorMessage(null);
      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content, fileName, format }),
        });
        const data = (await response.json()) as ForensicsAnalysisResult & { error?: string };
        if (!response.ok) {
          throw new Error(data.error || 'Failed to parse uploaded log file.');
        }
        setAnalysis(data);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Error analyzing uploaded file.');
      } finally {
        setIsAnalyzing(false);
      }
    },
    []
  );

  const triggerVaultEntry = useCallback(
    (autoRunSample: boolean) => {
      if (activeView === 'dashboard') {
        if (autoRunSample) {
          void runSampleAnalysis();
        }
        return;
      }

      setIsDoorAnimating(true);
      if (autoRunSample || !analysis) {
        void runSampleAnalysis();
      }

      window.setTimeout(() => {
        setActiveView('dashboard');
        window.scrollTo({ top: 0, behavior: 'auto' });
      }, 460);

      window.setTimeout(() => {
        setIsDoorAnimating(false);
      }, 1050);
    },
    [activeView, analysis, runSampleAnalysis]
  );

  const handleNavigateLanding = useCallback(
    (sectionId?: string) => {
      setActiveView('landing');
      if (sectionId) {
        scrollToSection(sectionId);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToSection]
  );

  return (
    <div className="relative min-h-screen bg-[#08090D] text-[#F2F0E9]">
      <CyberBackground />
      <VaultDoorTransition isOpen={isDoorAnimating} />

      <Navbar
        activeView={activeView}
        onNavigateLanding={handleNavigateLanding}
        onInitiateInvestigation={() => triggerVaultEntry(false)}
        onScrollToSection={scrollToSection}
      />

      {activeView === 'landing' ? (
        <LandingView
          onInitiateInvestigation={() => triggerVaultEntry(false)}
          onRunSampleDirectly={() => triggerVaultEntry(true)}
        />
      ) : (
        <DashboardView
          analysis={analysis}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          onRunSample={runSampleAnalysis}
          onAnalyzeFileContent={analyzeFileContent}
        />
      )}
    </div>
  );
}
