import { AlertOctagon, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { ThreatLevel } from '../types/forensics';

interface ThreatScoreGaugeProps {
  score: number;
  level: ThreatLevel;
  totalRecords: number;
  suspiciousRecords: number;
}

export function ThreatScoreGauge({
  score,
  level,
  totalRecords,
  suspiciousRecords,
}: ThreatScoreGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const palette =
    level === 'Critical'
      ? {
          stroke: '#E34B4B',
          textClass: 'text-[#E34B4B]',
          borderClass: 'border-[#E34B4B]/40',
          glow: 'rgba(227, 75, 75, 0.25)',
          Icon: AlertOctagon,
        }
      : level === 'High'
        ? {
            stroke: '#F97316',
            textClass: 'text-[#F97316]',
            borderClass: 'border-[#F97316]/40',
            glow: 'rgba(249, 115, 22, 0.22)',
            Icon: ShieldAlert,
          }
        : level === 'Medium'
          ? {
              stroke: '#EAB308',
              textClass: 'text-[#EAB308]',
              borderClass: 'border-[#EAB308]/40',
              glow: 'rgba(234, 179, 8, 0.2)',
              Icon: AlertTriangle,
            }
          : {
              stroke: '#55C98A',
              textClass: 'text-[#55C98A]',
              borderClass: 'border-[#55C98A]/40',
              glow: 'rgba(85, 201, 138, 0.2)',
              Icon: CheckCircle2,
            };

  const StatusIcon = palette.Icon;

  return (
    <div className="flex flex-col items-center justify-between border border-[#D6B45C]/25 bg-[#15161C]/90 p-6">
      <div className="flex w-full items-center justify-between border-b border-[#F2F0E9]/10 pb-3">
        <span className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
          THREAT HEAT SCORE
        </span>
        <span className="font-mono-tabular text-xs text-[#A5A3A0]">0–100 SCALE</span>
      </div>

      <div className="relative my-6 flex h-48 w-48 items-center justify-center">
        <svg className="h-48 w-48 -rotate-90" viewBox="0 0 192 192" aria-label={`Threat score ${clamped} out of 100`}>
          {/* Outer tick track */}
          <circle
            cx="96"
            cy="96"
            r="88"
            fill="none"
            stroke="rgba(214,180,92,0.16)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          {/* Base background ring */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            fill="none"
            stroke="rgba(242,240,233,0.08)"
            strokeWidth="12"
          />
          {/* Active score arc */}
          <circle
            cx="96"
            cy="96"
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth="12"
            strokeLinecap="butt"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms ease',
              filter: `drop-shadow(0 0 10px ${palette.glow})`,
            }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono-tabular text-5xl font-bold tracking-tight text-[#F2F0E9]">
            {clamped}
          </span>
          <div className={`mt-1.5 flex items-center gap-1.5 font-mono-tabular text-xs font-semibold tracking-widest ${palette.textClass}`}>
            <StatusIcon className="h-3.5 w-3.5" />
            <span>{level.toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Explicit scale legend */}
      <div className="w-full space-y-2 border-t border-[#F2F0E9]/10 pt-4 font-mono-tabular text-[11px]">
        <div className="flex items-center justify-between text-[#A5A3A0]">
          <span>Flagged / Total Events</span>
          <span className="text-[#F2F0E9]">
            {suspiciousRecords} / {totalRecords}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[10px]">
          <div className={`border py-1 ${level === 'Low' ? 'border-[#55C98A] text-[#55C98A]' : 'border-[#F2F0E9]/10 text-[#A5A3A0]'}`}>
            0–30 Low
          </div>
          <div className={`border py-1 ${level === 'Medium' ? 'border-[#EAB308] text-[#EAB308]' : 'border-[#F2F0E9]/10 text-[#A5A3A0]'}`}>
            31–60 Med
          </div>
          <div className={`border py-1 ${level === 'High' ? 'border-[#F97316] text-[#F97316]' : 'border-[#F2F0E9]/10 text-[#A5A3A0]'}`}>
            61–80 High
          </div>
          <div className={`border py-1 ${level === 'Critical' ? 'border-[#E34B4B] text-[#E34B4B]' : 'border-[#F2F0E9]/10 text-[#A5A3A0]'}`}>
            81+ Crit
          </div>
        </div>
      </div>
    </div>
  );
}
