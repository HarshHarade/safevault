import { useRef, useState } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import {
  Activity,
  AlertOctagon,
  Database,
  Download,
  FileUp,
  Globe,
  HardDriveDownload,
  KeyRound,
  ScanLine,
  ShieldAlert,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ForensicsAnalysisResult, VaultRoomId } from '../types/forensics';
import { generateSampleLogs, sampleLogsToCsv } from '../server/sampleGenerator';
import { AttackTimeline } from './AttackTimeline';
import { ReportExportSection } from './ReportExportSection';
import { ThreatScoreGauge } from './ThreatScoreGauge';
import { VaultMap3D } from './VaultMap3D';

interface DashboardViewProps {
  analysis: ForensicsAnalysisResult | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onRunSample: () => Promise<void>;
  onAnalyzeFileContent: (content: string, fileName: string, format: 'csv' | 'json') => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function DashboardView({
  analysis,
  isAnalyzing,
  errorMessage,
  onRunSample,
  onAnalyzeFileContent,
}: DashboardViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [stagedFile, setStagedFile] = useState<{
    name: string;
    format: 'csv' | 'json';
    sizeBytes: number;
    content: string;
  } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<VaultRoomId>('financial-records');
  const [selectedIpFilter, setSelectedIpFilter] = useState<string | null>(null);

  const validateAndReadFile = (file: File) => {
    setValidationError(null);
    const lower = file.name.toLowerCase();
    const isCsv = lower.endsWith('.csv') || file.type === 'text/csv';
    const isJson = lower.endsWith('.json') || lower.endsWith('.ndjson') || file.type === 'application/json';

    if (!isCsv && !isJson) {
      setValidationError('Unsupported format. Please upload a .csv or .json server log file.');
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setValidationError('File exceeds 20 MB limit.');
      return;
    }

    const reader = new FileReader();
    setUploadProgress(15);

    reader.onprogress = (evt) => {
      if (evt.lengthComputable) {
        setUploadProgress(Math.min(95, Math.round((evt.loaded / evt.total) * 100)));
      }
    };

    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setUploadProgress(100);
      setStagedFile({
        name: file.name,
        format: isJson ? 'json' : 'csv',
        sizeBytes: file.size,
        content: text,
      });
    };

    reader.onerror = () => {
      setUploadProgress(0);
      setValidationError('Failed to read the selected file.');
    };

    reader.readAsText(file);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndReadFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndReadFile(file);
  };

  const handleAnalyzeClick = async () => {
    if (stagedFile) {
      await onAnalyzeFileContent(stagedFile.content, stagedFile.name, stagedFile.format);
    } else {
      await onRunSample();
    }
  };

  const activeError = validationError || errorMessage;

  return (
    <main className="relative z-10 mx-auto max-w-[1380px] space-y-8 px-6 pb-20 pt-8">
      {/* A. LOG INGESTION PANEL */}
      <section
        id="dashboard-ingestion"
        className="relative overflow-hidden border border-[#D6B45C]/30 bg-[#15161C]/90 p-6 backdrop-blur-md"
      >
        {isAnalyzing && (
          <div
            aria-hidden="true"
            className="animate-scan-line pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-gradient-to-r from-transparent via-[#D6B45C] to-transparent shadow-[0_0_16px_rgba(214,180,92,0.8)]"
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F0E9]/10 pb-4">
          <div>
            <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
              STEP 01 · TELEMETRY INGESTION
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F2F0E9]">
              Forensic Investigation Console
            </h1>
          </div>

          {/* Sample Download & Quick Load Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const csv = sampleLogsToCsv(generateSampleLogs());
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'vaultguard_sample_500_logs.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 border border-[#F2F0E9]/15 bg-[#08090D] px-3 py-2 text-xs text-[#F2F0E9] transition-colors hover:border-[#D6B45C] hover:text-[#D6B45C]"
            >
              <Download className="h-3.5 w-3.5 text-[#D6B45C]" />
              <span>Sample CSV (500 rows)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const json = JSON.stringify(generateSampleLogs(), null, 2);
                const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'vaultguard_sample_500_logs.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 border border-[#F2F0E9]/15 bg-[#08090D] px-3 py-2 text-xs text-[#F2F0E9] transition-colors hover:border-[#D6B45C] hover:text-[#D6B45C]"
            >
              <Download className="h-3.5 w-3.5 text-[#D6B45C]" />
              <span>Sample JSON (500 rows)</span>
            </button>
            <button
              type="button"
              onClick={onRunSample}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 border border-[#D6B45C]/45 bg-[#D6B45C]/10 px-3.5 py-2 text-xs font-semibold text-[#D6B45C] transition-colors hover:bg-[#D6B45C] hover:text-[#08090D] disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Load 500-Row Sample</span>
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-12 lg:items-center">
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-between gap-4 border border-dashed p-6 transition-colors sm:flex-row lg:col-span-8 ${
              isDragging
                ? 'border-[#D6B45C] bg-[#D6B45C]/10'
                : 'border-[#D6B45C]/30 bg-[#08090D]/80 hover:border-[#D6B45C]/60'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#D6B45C]/35 bg-[#15161C] text-[#D6B45C]">
                <FileUp className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#F2F0E9]">
                  {stagedFile
                    ? `Ready: ${stagedFile.name} (${formatBytes(stagedFile.sizeBytes)})`
                    : 'Drag & drop CSV or JSON server/network logs here'}
                </p>
                <p className="mt-1 text-xs text-[#A5A3A0]">
                  Supports timestamp, IP, session_id, user, location, event_type, status, vault_room, and bytes_transferred fields.
                </p>
                {uploadProgress > 0 && (
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-1.5 w-44 overflow-hidden bg-[#15161C]">
                      <div
                        className="h-full bg-[#D6B45C] transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[#D6B45C]">
                      {uploadProgress}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.json,.ndjson,text/csv,application/json"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="border border-[#F2F0E9]/25 bg-[#15161C] px-4 py-2.5 text-xs font-medium text-[#F2F0E9] transition-colors hover:border-[#D6B45C] hover:text-[#D6B45C]"
              >
                Browse Files
              </button>
            </div>
          </div>

          {/* Primary Analyze Trigger */}
          <div className="flex flex-col justify-between gap-3 border border-[#F2F0E9]/10 bg-[#08090D]/80 p-5 lg:col-span-4">
            <div className="flex items-center justify-between font-mono-tabular text-xs">
              <span className="text-[#A5A3A0]">DETECTION ENGINE</span>
              <span className="text-[#55C98A]">READY</span>
            </div>
            <button
              type="button"
              onClick={handleAnalyzeClick}
              disabled={isAnalyzing}
              className="flex w-full items-center justify-center gap-2.5 border border-[#D6B45C] bg-[#D6B45C] px-5 py-3 text-sm font-bold tracking-wider text-[#08090D] transition-all hover:bg-[#e5c673] hover:shadow-[0_0_24px_rgba(214,180,92,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ScanLine className="h-4 w-4" />
              <span>
                {isAnalyzing
                  ? 'Scanning Telemetry...'
                  : stagedFile
                    ? 'Analyze Uploaded Logs'
                    : 'Analyze Sample Logs'}
              </span>
            </button>
          </div>
        </div>

        {activeError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2.5 border border-[#E34B4B]/50 bg-[#E34B4B]/10 px-4 py-3 text-xs text-[#E34B4B]"
          >
            <AlertOctagon className="h-4 w-4 shrink-0" />
            <span>{activeError}</span>
          </div>
        )}
      </section>

      {/* LOADING OR EMPTY STATE */}
      {isAnalyzing && !analysis && (
        <section className="border border-[#D6B45C]/25 bg-[#15161C]/80 p-12 text-center">
          <ScanLine className="mx-auto h-8 w-8 animate-pulse text-[#D6B45C]" />
          <p className="mt-4 font-display text-lg font-bold text-[#F2F0E9]">
            Correlating Network Telemetry &amp; Reconstructing Attack Timeline
          </p>
          <p className="mt-1 text-sm text-[#A5A3A0]">
            Parsing events, clustering suspect IPs, and scoring vault chambers...
          </p>
        </section>
      )}

      {!isAnalyzing && !analysis && (
        <section className="border border-[#D6B45C]/25 bg-[#15161C]/80 p-12 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#D6B45C]" />
          <h2 className="mt-4 font-display text-xl font-bold text-[#F2F0E9]">
            No Log Dataset Loaded Yet
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#A5A3A0]">
            Upload your own CSV or JSON server logs above, or run the built-in 500-row digital heist
            simulation to inspect threat heat scores, vault compromises, and the attack timeline.
          </p>
          <button
            type="button"
            onClick={onRunSample}
            className="mt-6 inline-flex items-center gap-2 border border-[#D6B45C] bg-[#D6B45C] px-6 py-3 text-xs font-bold tracking-wider text-[#08090D] hover:bg-[#e5c673]"
          >
            <Database className="h-4 w-4" />
            <span>Run 500-Row Sample Investigation</span>
          </button>
        </section>
      )}

      {/* POPULATED FORENSICS RESULTS */}
      {analysis && (
        <>
          {/* B & C. THREAT SCORE + METRICS + RECHARTS TELEMETRY */}
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ThreatScoreGauge
                score={analysis.threatScore}
                level={analysis.threatLevel}
                totalRecords={analysis.totalRecords}
                suspiciousRecords={analysis.suspiciousRecords}
              />
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-8">
              {/* 4-Column Quantitative KPI Strip */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="border border-[#D6B45C]/20 bg-[#15161C]/90 p-4">
                  <div className="flex items-center justify-between text-xs text-[#A5A3A0]">
                    <span>Failed Login Bursts</span>
                    <KeyRound className="h-3.5 w-3.5 text-[#E34B4B]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#F2F0E9]">
                    {analysis.metrics.failedLoginBursts}
                  </p>
                </div>

                <div className="border border-[#D6B45C]/20 bg-[#15161C]/90 p-4">
                  <div className="flex items-center justify-between text-xs text-[#A5A3A0]">
                    <span>Flagged IPs</span>
                    <Globe className="h-3.5 w-3.5 text-[#D6B45C]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#D6B45C]">
                    {analysis.metrics.flaggedIps}
                    <span className="ml-1 text-xs font-normal text-[#A5A3A0]">
                      / {analysis.metrics.uniqueIps}
                    </span>
                  </p>
                </div>

                <div className="border border-[#D6B45C]/20 bg-[#15161C]/90 p-4">
                  <div className="flex items-center justify-between text-xs text-[#A5A3A0]">
                    <span>Session Anomalies</span>
                    <Activity className="h-3.5 w-3.5 text-[#F97316]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#F97316]">
                    {analysis.metrics.sessionAnomalies}
                  </p>
                </div>

                <div className="border border-[#D6B45C]/20 bg-[#15161C]/90 p-4">
                  <div className="flex items-center justify-between text-xs text-[#A5A3A0]">
                    <span>Data Exfiltrated</span>
                    <HardDriveDownload className="h-3.5 w-3.5 text-[#E34B4B]" />
                  </div>
                  <p className="mt-2 font-mono-tabular text-2xl font-bold text-[#E34B4B]">
                    {formatBytes(analysis.metrics.totalExfiltratedBytes)}
                  </p>
                </div>
              </div>

              {/* Dual Recharts Visualizations */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* Event Velocity & Threat Spike Area Chart */}
                <div className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold tracking-wide text-[#F2F0E9]">
                      Intrusion Velocity Over Time
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-[#A5A3A0]">UTC</span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analysis.velocitySeries} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(242,240,233,0.08)" />
                        <XAxis
                          dataKey="bucketLabel"
                          tick={{ fill: '#A5A3A0', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                          stroke="rgba(242,240,233,0.15)"
                        />
                        <YAxis
                          tick={{ fill: '#A5A3A0', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                          stroke="rgba(242,240,233,0.15)"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#08090D',
                            borderColor: 'rgba(214,180,92,0.45)',
                            fontSize: '12px',
                            color: '#F2F0E9',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="normalCount"
                          name="Normal Traffic"
                          stroke="#55C98A"
                          fill="#55C98A"
                          fillOpacity={0.14}
                          strokeWidth={1.5}
                        />
                        <Area
                          type="monotone"
                          dataKey="suspiciousCount"
                          name="Suspicious Events"
                          stroke="#E34B4B"
                          fill="#E34B4B"
                          fillOpacity={0.28}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Threat Category Breakdown Bar Chart */}
                <div className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold tracking-wide text-[#F2F0E9]">
                      Detected Threat Vectors
                    </h3>
                    <span className="font-mono-tabular text-[11px] text-[#D6B45C]">
                      {analysis.categories.length} TYPES
                    </span>
                  </div>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analysis.categories.slice(0, 6)}
                        layout="vertical"
                        margin={{ top: 4, right: 14, left: 6, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(242,240,233,0.08)" />
                        <XAxis
                          type="number"
                          tick={{ fill: '#A5A3A0', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                          stroke="rgba(242,240,233,0.15)"
                        />
                        <YAxis
                          type="category"
                          dataKey="category"
                          width={126}
                          tick={{ fill: '#F2F0E9', fontSize: 10 }}
                          stroke="rgba(242,240,233,0.15)"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#08090D',
                            borderColor: 'rgba(214,180,92,0.45)',
                            fontSize: '12px',
                            color: '#F2F0E9',
                          }}
                        />
                        <Bar dataKey="count" name="Events" radius={[0, 2, 2, 0]}>
                          {analysis.categories.slice(0, 6).map((entry) => (
                            <Cell
                              key={entry.category}
                              fill={
                                entry.severity === 'critical'
                                  ? '#E34B4B'
                                  : entry.severity === 'high'
                                    ? '#F97316'
                                    : '#D6B45C'
                              }
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* E. INTERACTIVE 3D VAULT MAP */}
          <VaultMap3D
            rooms={analysis.rooms}
            lateralPaths={analysis.lateralPaths}
            selectedRoomId={selectedRoomId}
            onSelectRoom={setSelectedRoomId}
            timeline={analysis.timeline}
          />

          {/* SUSPECT IP & SESSION DOSSIER (IP/Session Grouping) */}
          <section className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F0E9]/10 pb-4">
              <div>
                <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
                  IP &amp; SESSION CORRELATION
                </p>
                <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-[#F2F0E9]">
                  Suspect Actors &amp; Kill-Chain Progression
                </h2>
              </div>
              <p className="text-xs text-[#A5A3A0]">
                Click any suspect IP row to isolate its events in the timeline below
              </p>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="border-b border-[#F2F0E9]/15 font-mono-tabular text-[11px] text-[#A5A3A0]">
                  <tr>
                    <th className="py-3 pr-4">SOURCE IP</th>
                    <th className="py-3 pr-4">ORIGIN</th>
                    <th className="py-3 pr-4">KILL-CHAIN PROGRESSION</th>
                    <th className="py-3 pr-4 text-right">FAILED / OK</th>
                    <th className="py-3 pr-4 text-right">FLAGGED</th>
                    <th className="py-3 pr-4 text-right">DATA MOVED</th>
                    <th className="py-3 text-right">RISK SCORE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2F0E9]/8">
                  {analysis.suspectActors.map((actor) => {
                    const isSelected = selectedIpFilter === actor.ip;
                    return (
                      <tr
                        key={actor.ip}
                        onClick={() =>
                          setSelectedIpFilter(isSelected ? null : actor.ip)
                        }
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#D6B45C]/12'
                            : 'hover:bg-[#08090D]/70'
                        }`}
                      >
                        <td className="py-3.5 pr-4 font-mono-tabular font-semibold text-[#F2F0E9]">
                          {actor.ip}
                        </td>
                        <td className="py-3.5 pr-4 text-[#A5A3A0]">
                          {actor.primaryLocation}
                        </td>
                        <td className="py-3.5 pr-4 font-mono-tabular text-[11px] uppercase text-[#D6B45C]">
                          {actor.killChainStages.join(' \u2192 ')}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono-tabular text-[#A5A3A0]">
                          <span className="text-[#E34B4B]">{actor.failedLogins}</span> /{' '}
                          <span className="text-[#55C98A]">{actor.successfulLogins}</span>
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono-tabular text-[#F2F0E9]">
                          {actor.flaggedEvents}
                        </td>
                        <td className="py-3.5 pr-4 text-right font-mono-tabular text-[#F2F0E9]">
                          {formatBytes(actor.bytesTransferred)}
                        </td>
                        <td className="py-3.5 text-right font-mono-tabular font-bold">
                          <span
                            className={
                              actor.riskScore >= 80
                                ? 'text-[#E34B4B]'
                                : actor.riskScore >= 55
                                  ? 'text-[#F97316]'
                                  : 'text-[#EAB308]'
                            }
                          >
                            {actor.riskScore} / 100
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* D. CHRONOLOGICAL ATTACK TIMELINE */}
          <AttackTimeline
            timeline={analysis.timeline}
            selectedIpFilter={selectedIpFilter}
            onClearIpFilter={() => setSelectedIpFilter(null)}
          />

          {/* 4. REPORT GENERATION */}
          <ReportExportSection analysis={analysis} />
        </>
      )}
    </main>
  );
}
