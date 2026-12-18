import { useState } from 'react';
import { jsPDF } from 'jspdf';
import { Check, Download, FileSpreadsheet, FileText, FileCode2 } from 'lucide-react';
import type { ForensicsAnalysisResult } from '../types/forensics';

interface ReportExportSectionProps {
  analysis: ForensicsAnalysisResult;
}

function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function ReportExportSection({ analysis }: ReportExportSectionProps) {
  const [recentExport, setRecentExport] = useState<string | null>(null);

  const markExported = (label: string) => {
    setRecentExport(label);
    window.setTimeout(() => setRecentExport(null), 2600);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 48;

    // Dark obsidian header banner
    doc.setFillColor(12, 13, 18);
    doc.rect(0, 0, pageWidth, 94, 'F');
    doc.setTextColor(214, 180, 92);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('SUREGUARD // VAULTGUARD FORENSIC REPORT', 40, 42);

    doc.setTextColor(242, 240, 233);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Case ID: ${analysis.caseId}   |   Source: ${analysis.sourceName}`, 40, 62);
    doc.text(`Generated: ${new Date(analysis.analyzedAt).toUTCString()}`, 40, 77);

    y = 122;

    // Threat Score & Overview
    doc.setTextColor(20, 22, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(`Executive Summary — Threat Heat Score: ${analysis.threatScore}/100 (${analysis.threatLevel.toUpperCase()})`, 40, y);
    y += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(55, 60, 70);
    const wrappedSummary = doc.splitTextToSize(analysis.summaryNarrative, pageWidth - 80) as string[];
    doc.text(wrappedSummary, 40, y);
    y += wrappedSummary.length * 14 + 14;

    // Affected Vault Rooms
    doc.setTextColor(20, 22, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Vault Room Security Assessment', 40, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const room of analysis.rooms) {
      if (y > 750) {
        doc.addPage();
        y = 48;
      }
      const statusText =
        room.status === 'compromised'
          ? 'COMPROMISED'
          : room.status === 'observation'
            ? 'UNDER OBSERVATION'
            : 'SECURE';
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(
        room.status === 'compromised' ? 190 : room.status === 'observation' ? 175 : 34,
        room.status === 'compromised' ? 40 : room.status === 'observation' ? 125 : 139,
        room.status === 'compromised' ? 40 : room.status === 'observation' ? 10 : 84
      );
      doc.text(`[${statusText}] ${room.name} (${room.sectorCode}) — ${room.threatCount} flagged events`, 40, y);
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(70, 75, 85);
      const roomLine = doc.splitTextToSize(room.summary, pageWidth - 90) as string[];
      doc.text(roomLine, 52, y);
      y += roomLine.length * 12 + 6;
    }

    y += 10;
    if (y > 710) {
      doc.addPage();
      y = 48;
    }

    // Flagged IPs
    doc.setTextColor(20, 22, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Flagged Source IPs & Kill-Chain Progression', 40, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    for (const actor of analysis.suspectActors) {
      if (y > 740) {
        doc.addPage();
        y = 48;
      }
      doc.setTextColor(20, 22, 28);
      doc.text(
        `${actor.ip} (${actor.primaryLocation}) | Risk: ${actor.riskScore}/100 | Flagged: ${actor.flaggedEvents} | Stages: ${actor.killChainStages.join(' -> ')}`,
        40,
        y
      );
      y += 14;
    }

    y += 10;
    if (y > 700) {
      doc.addPage();
      y = 48;
    }

    // Chronological Attack Timeline (top 30 events for readable report)
    doc.setTextColor(20, 22, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Chronological Attack Timeline (Key Flagged Events)', 40, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    for (const ev of analysis.timeline.slice(0, 35)) {
      if (y > 750) {
        doc.addPage();
        y = 48;
      }
      doc.setTextColor(20, 22, 28);
      const headerLine = `${ev.timestamp} | ${ev.severity.toUpperCase()} | ${ev.ip} | ${ev.vaultRoomName} | ${ev.eventType}`;
      doc.text(headerLine, 40, y);
      y += 11;
      doc.setTextColor(75, 80, 90);
      const descLines = doc.splitTextToSize(ev.description, pageWidth - 95) as string[];
      doc.text(descLines, 50, y);
      y += descLines.length * 11 + 5;
    }

    doc.save(`${analysis.caseId.toLowerCase()}_forensic_report.pdf`);
    markExported('PDF Report');
  };

  const handleExportThreatsCsv = () => {
    const headers = [
      'timestamp',
      'severity',
      'kill_chain_phase',
      'ip',
      'location',
      'session_id',
      'user',
      'vault_room',
      'event_type',
      'threat_classification',
      'endpoint',
      'bytes_transferred',
      'description',
    ];
    const lines = [headers.join(',')];
    for (const ev of analysis.timeline) {
      lines.push(
        [
          ev.timestamp,
          ev.severity,
          ev.killChainPhase,
          ev.ip,
          ev.location,
          ev.sessionId,
          ev.user,
          ev.vaultRoomName,
          ev.eventType,
          ev.threatClassification,
          ev.endpoint,
          ev.bytesTransferred,
          ev.description,
        ]
          .map(escapeCsvCell)
          .join(',')
      );
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    triggerFileDownload(blob, `${analysis.caseId.toLowerCase()}_detected_threats.csv`);
    markExported('Threats CSV');
  };

  const handleDownloadTimelineJson = () => {
    const payload = {
      caseId: analysis.caseId,
      analyzedAt: analysis.analyzedAt,
      threatScore: analysis.threatScore,
      threatLevel: analysis.threatLevel,
      flaggedIps: analysis.suspectActors,
      affectedRooms: analysis.rooms,
      attackTimeline: analysis.timeline,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    triggerFileDownload(blob, `${analysis.caseId.toLowerCase()}_attack_timeline.json`);
    markExported('Timeline JSON');
  };

  const compromisedRooms = analysis.rooms.filter((r) => r.status === 'compromised');
  const observationRooms = analysis.rooms.filter((r) => r.status === 'observation');

  return (
    <section id="dashboard-reports" className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F0E9]/10 pb-4">
        <div>
          <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
            CASE DOSSIER &amp; EVIDENCE EXPORT
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-[#F2F0E9]">
            Forensic Reporting Center
          </h2>
        </div>

        {recentExport && (
          <div className="inline-flex items-center gap-2 font-mono-tabular text-xs text-[#55C98A]">
            <Check className="h-4 w-4" />
            <span>Exported {recentExport}</span>
          </div>
        )}
      </div>

      {/* Investigation Summary Preview */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="border border-[#F2F0E9]/10 bg-[#08090D]/90 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tabular text-xs text-[#A5A3A0]">
            <span>CASE {analysis.caseId}</span>
            <span>SOURCE: {analysis.sourceName}</span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#F2F0E9]/90">
            {analysis.summaryNarrative}
          </p>

          <dl className="mt-5 grid gap-4 border-t border-[#F2F0E9]/10 pt-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-mono-tabular text-[#A5A3A0]">COMPROMISED CHAMBERS</dt>
              <dd className="mt-1 font-semibold text-[#E34B4B]">
                {compromisedRooms.length > 0
                  ? compromisedRooms.map((r) => r.name).join(', ')
                  : 'None'}
              </dd>
            </div>
            <div>
              <dt className="font-mono-tabular text-[#A5A3A0]">UNDER OBSERVATION</dt>
              <dd className="mt-1 font-semibold text-[#EAB308]">
                {observationRooms.length > 0
                  ? observationRooms.map((r) => r.name).join(', ')
                  : 'None'}
              </dd>
            </div>
            <div>
              <dt className="font-mono-tabular text-[#A5A3A0]">PRIMARY THREAT ACTORS</dt>
              <dd className="mt-1 font-mono-tabular font-semibold text-[#F2F0E9]">
                {analysis.suspectActors.slice(0, 2).map((a) => a.ip).join(', ') || 'None'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Export Actions */}
        <div className="flex flex-col justify-between gap-3 lg:col-span-5">
          <button
            type="button"
            onClick={handleExportPdf}
            className="flex items-center justify-between border border-[#D6B45C] bg-[#D6B45C]/12 px-5 py-4 text-left transition-all hover:bg-[#D6B45C] hover:text-[#08090D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 shrink-0" />
              <div>
                <p className="text-sm font-bold">Export Investigation Report (PDF)</p>
                <p className="text-xs opacity-80">
                  Threat score, flagged IPs, vault room status &amp; attack timeline
                </p>
              </div>
            </div>
            <Download className="h-4 w-4 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleExportThreatsCsv}
            className="flex items-center justify-between border border-[#F2F0E9]/20 bg-[#08090D] px-5 py-3.5 text-left text-[#F2F0E9] transition-colors hover:border-[#D6B45C]/70 hover:text-[#D6B45C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
          >
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-5 w-5 shrink-0 text-[#D6B45C]" />
              <div>
                <p className="text-sm font-semibold">Export Detected Threats (CSV)</p>
                <p className="text-xs text-[#A5A3A0]">
                  {analysis.timeline.length} flagged threat records in tabular format
                </p>
              </div>
            </div>
            <Download className="h-4 w-4 shrink-0 text-[#A5A3A0]" />
          </button>

          <button
            type="button"
            onClick={handleDownloadTimelineJson}
            className="flex items-center justify-between border border-[#F2F0E9]/20 bg-[#08090D] px-5 py-3.5 text-left text-[#F2F0E9] transition-colors hover:border-[#D6B45C]/70 hover:text-[#D6B45C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
          >
            <div className="flex items-center gap-3">
              <FileCode2 className="h-5 w-5 shrink-0 text-[#D6B45C]" />
              <div>
                <p className="text-sm font-semibold">Download Attack Timeline (JSON)</p>
                <p className="text-xs text-[#A5A3A0]">
                  Machine-readable chronological heist reconstruction
                </p>
              </div>
            </div>
            <Download className="h-4 w-4 shrink-0 text-[#A5A3A0]" />
          </button>
        </div>
      </div>
    </section>
  );
}
