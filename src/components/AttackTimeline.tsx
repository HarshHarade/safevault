import { useMemo, useState } from 'react';
import { Filter, Search, X } from 'lucide-react';
import type { KillChainPhase, ThreatSeverity, TimelineEvent } from '../types/forensics';

interface AttackTimelineProps {
  timeline: TimelineEvent[];
  selectedIpFilter: string | null;
  onClearIpFilter: () => void;
}

const SEVERITY_STYLES: Record<ThreatSeverity, { text: string; border: string; label: string }> = {
  critical: { text: 'text-[#E34B4B]', border: 'border-[#E34B4B]/45', label: 'Critical' },
  high: { text: 'text-[#F97316]', border: 'border-[#F97316]/45', label: 'High' },
  medium: { text: 'text-[#EAB308]', border: 'border-[#EAB308]/45', label: 'Medium' },
  low: { text: 'text-[#55C98A]', border: 'border-[#55C98A]/45', label: 'Low' },
};

export function AttackTimeline({
  timeline,
  selectedIpFilter,
  onClearIpFilter,
}: AttackTimelineProps) {
  const [severityFilter, setSeverityFilter] = useState<'all' | ThreatSeverity>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | Exclude<KillChainPhase, 'normal'>>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return timeline.filter((ev) => {
      if (selectedIpFilter && ev.ip !== selectedIpFilter) return false;
      if (severityFilter !== 'all' && ev.severity !== severityFilter) return false;
      if (phaseFilter !== 'all' && ev.killChainPhase !== phaseFilter) return false;
      if (q) {
        const haystack = `${ev.ip} ${ev.eventType} ${ev.threatClassification} ${ev.description} ${ev.vaultRoomName} ${ev.user} ${ev.location}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [timeline, selectedIpFilter, severityFilter, phaseFilter, searchTerm]);

  return (
    <section className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F0E9]/10 pb-4">
        <div>
          <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
            CHRONOLOGICAL RECONSTRUCTION
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-[#F2F0E9]">
            Attack Timeline ({filtered.length} of {timeline.length} Events)
          </h2>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {selectedIpFilter && (
            <button
              type="button"
              onClick={onClearIpFilter}
              className="inline-flex items-center gap-1.5 border border-[#D6B45C] bg-[#D6B45C]/15 px-3 py-1.5 font-mono-tabular text-xs text-[#D6B45C] hover:bg-[#D6B45C]/25"
            >
              <span>IP: {selectedIpFilter}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Search input */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A5A3A0]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter IP, event, room..."
              aria-label="Filter attack timeline"
              className="border border-[#F2F0E9]/15 bg-[#08090D] py-1.5 pl-8 pr-3 text-xs text-[#F2F0E9] placeholder-[#A5A3A0] focus:border-[#D6B45C] focus:outline-none"
            />
          </div>

          {/* Kill-Chain Phase segmented buttons */}
          <div className="flex items-center border border-[#F2F0E9]/15 bg-[#08090D] p-0.5 text-xs">
            {(['all', 'reconnaissance', 'breach', 'loot'] as const).map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setPhaseFilter(phase)}
                className={`px-2.5 py-1 capitalize transition-colors whitespace-nowrap shrink-0 ${
                  phaseFilter === phase
                    ? 'bg-[#D6B45C] font-semibold text-[#08090D]'
                    : 'text-[#A5A3A0] hover:text-[#F2F0E9]'
                }`}
              >
                {phase}
              </button>
            ))}
          </div>

          {/* Severity filter */}
          <div className="flex items-center gap-1.5 border border-[#F2F0E9]/15 bg-[#08090D] px-2.5 py-1 text-xs">
            <Filter className="h-3.5 w-3.5 text-[#D6B45C]" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'all' | ThreatSeverity)}
              aria-label="Filter by severity"
              className="bg-transparent text-xs text-[#F2F0E9] focus:outline-none"
            >
              <option value="all" className="bg-[#15161C]">All Severities</option>
              <option value="critical" className="bg-[#15161C]">Critical</option>
              <option value="high" className="bg-[#15161C]">High</option>
              <option value="medium" className="bg-[#15161C]">Medium</option>
              <option value="low" className="bg-[#15161C]">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Timeline Feed */}
      <div className="mt-5 max-h-[520px] space-y-3 overflow-y-auto pr-1">
        {filtered.length === 0 ? (
          <div className="border border-[#F2F0E9]/10 bg-[#08090D] p-8 text-center text-sm text-[#A5A3A0]">
            No flagged events match the active timeline filters.
          </div>
        ) : (
          filtered.map((ev) => {
            const sev = SEVERITY_STYLES[ev.severity];
            return (
              <div
                key={ev.id}
                className="grid gap-3 border border-[#F2F0E9]/10 bg-[#08090D]/90 p-4 transition-colors hover:border-[#D6B45C]/45 md:grid-cols-12 md:items-start"
              >
                {/* Timestamp & IP */}
                <div className="font-mono-tabular text-xs md:col-span-3">
                  <p className="text-[#F2F0E9]">{ev.timestamp.replace('T', ' ').replace('Z', ' UTC')}</p>
                  <p className="mt-1 text-[#D6B45C]">{ev.ip}</p>
                  <p className="mt-0.5 text-[11px] text-[#A5A3A0]">{ev.location}</p>
                </div>

                {/* Event Type & Classification */}
                <div className="md:col-span-3">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-xs">
                    <span className={`font-bold ${sev.text}`}>{sev.label.toUpperCase()}</span>
                    <span className="text-[#A5A3A0]">·</span>
                    <span className="uppercase text-[#A5A3A0]">{ev.killChainPhase}</span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-xs font-semibold text-[#F2F0E9]">
                    {ev.eventType}
                  </p>
                  <p className="mt-0.5 text-xs text-[#D6B45C]/90">{ev.threatClassification}</p>
                </div>

                {/* Description & Target Room */}
                <div className="md:col-span-6">
                  <p className="text-sm leading-relaxed text-[#F2F0E9]/90">{ev.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 font-mono-tabular text-[11px] text-[#A5A3A0]">
                    <span>Chamber: {ev.vaultRoomName}</span>
                    <span>·</span>
                    <span>User: {ev.user}</span>
                    <span>·</span>
                    <span>Session: {ev.sessionId}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
