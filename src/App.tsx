import { useCallback, useState } from 'react';
import { CyberBackground } from './components/CyberBackground';
import { DashboardView } from './components/DashboardView';
import { LandingView } from './components/LandingView';
import { Navbar } from './components/Navbar';
import { VaultDoorTransition } from './components/VaultDoorTransition';
import { analyzeLogs, parseRawLogs } from './server/forensicsEngine';
import { generateSampleLogs } from './server/sampleGenerator';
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
      const contentType = response.headers.get('content-type') || '';
      if (response.ok && contentType.includes('application/json')) {
        const data = (await response.json()) as ForensicsAnalysisResult & { error?: string };
        setAnalysis(data);
        return;
      }
      if (response.status >= 400 && response.status < 500 && contentType.includes('application/json')) {
        const errData = (await response.json()) as { error?: string };
        throw new Error(errData.error || 'Failed to analyze sample log dataset.');
      }
      throw new Error('STATIC_FALLBACK');
    } catch (err) {
      if (err instanceof Error && err.message !== 'STATIC_FALLBACK' && !err.message.includes('fetch') && !err.message.includes('JSON')) {
        setErrorMessage(err.message);
        return;
      }
      // Static hosting fallback (e.g. GitHub Pages)
      const sampleRows = generateSampleLogs();
      const { records } = parseRawLogs(JSON.stringify(sampleRows), 'json');
      const result = analyzeLogs(records, 'vaultguard_sample_500_logs.json', 'sample');
      setAnalysis(result);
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
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.includes('application/json')) {
          const data = (await response.json()) as ForensicsAnalysisResult & { error?: string };
          setAnalysis(data);
          return;
        }
        if (response.status >= 400 && response.status < 500 && contentType.includes('application/json')) {
          const errData = (await response.json()) as { error?: string };
          throw new Error(errData.error || 'Failed to parse uploaded log file.');
        }
        throw new Error('STATIC_FALLBACK');
      } catch (err) {
        if (err instanceof Error && err.message !== 'STATIC_FALLBACK' && !err.message.includes('fetch') && !err.message.includes('JSON')) {
          setErrorMessage(err.message);
          return;
        }
        try {
          const { records, format: detectedFormat } = parseRawLogs(content, format);
          const result = analyzeLogs(records, fileName, detectedFormat);
          setAnalysis(result);
        } catch (parseErr) {
          setErrorMessage(parseErr instanceof Error ? parseErr.message : 'Unable to parse uploaded file.');
        }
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
