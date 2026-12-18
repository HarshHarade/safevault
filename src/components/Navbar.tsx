import { ArrowLeft, Shield } from 'lucide-react';

interface NavbarProps {
  activeView: 'landing' | 'dashboard';
  onNavigateLanding: (sectionId?: string) => void;
  onInitiateInvestigation: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export function Navbar({
  activeView,
  onNavigateLanding,
  onInitiateInvestigation,
  onScrollToSection,
}: NavbarProps) {
  const handleNavClick = (section: 'mission' | 'investigation' | 'reports') => {
    if (section === 'mission') {
      if (activeView === 'dashboard') {
        onNavigateLanding('mission-briefing');
      } else {
        onScrollToSection('mission-briefing');
      }
      return;
    }

    if (section === 'investigation') {
      if (activeView === 'landing') {
        onInitiateInvestigation();
      } else {
        onScrollToSection('dashboard-ingestion');
      }
      return;
    }

    if (section === 'reports') {
      if (activeView === 'landing') {
        onInitiateInvestigation();
      } else {
        onScrollToSection('dashboard-reports');
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6B45C]/15 bg-[#08090D]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Brand Lockup (Square back/emblem + single-line wordmark) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateLanding()}
            aria-label={activeView === 'dashboard' ? 'Return to briefing view' : 'VaultGuard home'}
            title={activeView === 'dashboard' ? 'Back to Mission Briefing' : 'VaultGuard Command'}
            className="flex h-9 w-9 items-center justify-center border border-[#D6B45C]/35 bg-[#15161C] text-[#D6B45C] transition-colors hover:border-[#D6B45C] hover:bg-[#D6B45C]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
          >
            {activeView === 'dashboard' ? (
              <ArrowLeft className="h-4 w-4" />
            ) : (
              <Shield className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigateLanding()}
            className="font-display text-lg font-bold tracking-[0.12em] text-[#F2F0E9] whitespace-nowrap shrink-0 transition-colors hover:text-[#D6B45C]"
          >
            VAULTGUARD
          </button>
        </div>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A5A3A0]">
          <button
            type="button"
            onClick={() => handleNavClick('mission')}
            className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F0E9] focus-visible:outline-none focus-visible:text-[#D6B45C]"
          >
            Mission
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('investigation')}
            className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F0E9] focus-visible:outline-none ${
              activeView === 'dashboard' ? 'text-[#D6B45C]' : ''
            }`}
          >
            Investigation
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('reports')}
            className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#F2F0E9] focus-visible:outline-none focus-visible:text-[#D6B45C]"
          >
            Reports
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center shrink-0">
          {activeView === 'landing' ? (
            <button
              type="button"
              onClick={onInitiateInvestigation}
              className="border border-[#D6B45C]/65 bg-[#D6B45C]/12 px-4 py-2 text-xs font-semibold tracking-wider text-[#D6B45C] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#D6B45C] hover:text-[#08090D] hover:shadow-[0_0_20px_rgba(214,180,92,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
            >
              Initiate Investigation
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onScrollToSection('dashboard-ingestion')}
              className="border border-[#D6B45C]/65 bg-[#D6B45C]/12 px-4 py-2 text-xs font-semibold tracking-wider text-[#D6B45C] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#D6B45C] hover:text-[#08090D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
            >
              Load New Log
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
