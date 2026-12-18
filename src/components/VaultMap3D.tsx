import { AlertOctagon, CheckCircle2, Eye, Lock, Server, ShieldAlert } from 'lucide-react';
import type {
  RoomStatus,
  TimelineEvent,
  VaultRoomAssessment,
  VaultRoomId,
} from '../types/forensics';

interface VaultMap3DProps {
  rooms: VaultRoomAssessment[];
  lateralPaths: Array<{
    from: VaultRoomId;
    to: VaultRoomId;
    ip: string;
    severity: string;
  }>;
  selectedRoomId: VaultRoomId;
  onSelectRoom: (id: VaultRoomId) => void;
  timeline: TimelineEvent[];
}

interface RoomGeometry {
  id: VaultRoomId;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

const ROOM_GEOMETRIES: RoomGeometry[] = [
  { id: 'main-security', x: 40, y: 40, w: 230, h: 140, cx: 155, cy: 110 },
  { id: 'authentication-chamber', x: 325, y: 40, w: 250, h: 140, cx: 450, cy: 110 },
  { id: 'network-control', x: 630, y: 40, w: 230, h: 140, cx: 745, cy: 110 },
  { id: 'data-storage-vault', x: 40, y: 245, w: 250, h: 145, cx: 165, cy: 317 },
  { id: 'financial-records', x: 340, y: 245, w: 250, h: 145, cx: 465, cy: 317 },
  { id: 'central-command', x: 640, y: 245, w: 220, h: 145, cx: 750, cy: 317 },
];

const CORRIDOR_LINKS: Array<[VaultRoomId, VaultRoomId]> = [
  ['main-security', 'authentication-chamber'],
  ['authentication-chamber', 'network-control'],
  ['main-security', 'data-storage-vault'],
  ['authentication-chamber', 'financial-records'],
  ['network-control', 'central-command'],
  ['data-storage-vault', 'financial-records'],
  ['financial-records', 'central-command'],
];

function getStatusStyles(status: RoomStatus) {
  if (status === 'compromised') {
    return {
      stroke: '#E34B4B',
      fill: 'rgba(227, 75, 75, 0.14)',
      extrusionFill: 'rgba(227, 75, 75, 0.08)',
      textClass: 'text-[#E34B4B]',
      borderClass: 'border-[#E34B4B]/50',
      label: 'Compromised',
      Icon: AlertOctagon,
    };
  }
  if (status === 'observation') {
    return {
      stroke: '#EAB308',
      fill: 'rgba(234, 179, 8, 0.11)',
      extrusionFill: 'rgba(234, 179, 8, 0.06)',
      textClass: 'text-[#EAB308]',
      borderClass: 'border-[#EAB308]/45',
      label: 'Under Observation',
      Icon: Eye,
    };
  }
  return {
    stroke: '#55C98A',
    fill: 'rgba(85, 201, 138, 0.09)',
    extrusionFill: 'rgba(85, 201, 138, 0.05)',
    textClass: 'text-[#55C98A]',
    borderClass: 'border-[#55C98A]/40',
    label: 'Secure',
    Icon: CheckCircle2,
  };
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function VaultMap3D({
  rooms,
  lateralPaths,
  selectedRoomId,
  onSelectRoom,
  timeline,
}: VaultMap3DProps) {
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const geomMap = new Map(ROOM_GEOMETRIES.map((g) => [g.id, g]));

  const selectedRoom = roomMap.get(selectedRoomId) ?? rooms[0];
  const selectedEvents = timeline.filter((t) => t.vaultRoom === selectedRoom?.id);
  const selectedStyle = getStatusStyles(selectedRoom?.status ?? 'secure');
  const SelectedIcon = selectedStyle.Icon;

  return (
    <section className="border border-[#D6B45C]/25 bg-[#15161C]/90 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F0E9]/10 pb-4">
        <div>
          <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
            SPATIAL BREACH TOPOLOGY
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-[#F2F0E9]">
            Interactive 3D Bank Vault Map
          </h2>
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-5 font-mono-tabular text-xs">
          <span className="flex items-center gap-2 text-[#55C98A]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Secure
          </span>
          <span className="flex items-center gap-2 text-[#EAB308]">
            <Eye className="h-3.5 w-3.5" />
            Under Observation
          </span>
          <span className="flex items-center gap-2 text-[#E34B4B]">
            <AlertOctagon className="h-3.5 w-3.5" />
            Compromised
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* 3D Isometric-Perspective Top-Down Blueprint */}
        <div className="relative overflow-hidden border border-[#F2F0E9]/10 bg-[#08090D] p-4 lg:col-span-8">
          <div className="mb-3 flex items-center justify-between font-mono-tabular text-[11px] text-[#A5A3A0]">
            <span>SUBTERRANEAN LEVEL B-04 · TOP-DOWN PERSPECTIVE</span>
            <span>CLICK ANY CHAMBER TO INSPECT</span>
          </div>

          <div
            className="mx-auto w-full max-w-[900px]"
            style={{
              perspective: '1100px',
            }}
          >
            <div
              className="transition-transform duration-500"
              style={{
                transform: 'rotateX(16deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <svg
                viewBox="0 0 900 430"
                className="h-auto w-full select-none"
                role="img"
                aria-label="Interactive top-down 3D bank vault room map"
              >
                <defs>
                  <pattern id="vaultBlueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="rgba(214, 180, 92, 0.08)"
                      strokeWidth="0.7"
                    />
                  </pattern>
                  <marker
                    id="arrowRed"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#E34B4B" />
                  </marker>
                </defs>

                {/* Floor slab */}
                <rect
                  x="12"
                  y="12"
                  width="876"
                  height="406"
                  fill="url(#vaultBlueprintGrid)"
                  stroke="rgba(214, 180, 92, 0.22)"
                  strokeWidth="1.5"
                />

                {/* Security corridors */}
                {CORRIDOR_LINKS.map(([a, b]) => {
                  const ga = geomMap.get(a);
                  const gb = geomMap.get(b);
                  if (!ga || !gb) return null;
                  return (
                    <g key={`${a}-${b}`}>
                      <line
                        x1={ga.cx}
                        y1={ga.cy}
                        x2={gb.cx}
                        y2={gb.cy}
                        stroke="rgba(214, 180, 92, 0.14)"
                        strokeWidth="14"
                      />
                      <line
                        x1={ga.cx}
                        y1={ga.cy}
                        x2={gb.cx}
                        y2={gb.cy}
                        stroke="rgba(214, 180, 92, 0.42)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                    </g>
                  );
                })}

                {/* Lateral attacker movement vectors */}
                {lateralPaths.map((edge, idx) => {
                  const ga = geomMap.get(edge.from);
                  const gb = geomMap.get(edge.to);
                  if (!ga || !gb) return null;
                  return (
                    <line
                      key={`${edge.from}-${edge.to}-${idx}`}
                      x1={ga.cx}
                      y1={ga.cy + 8}
                      x2={gb.cx}
                      y2={gb.cy + 8}
                      stroke="#E34B4B"
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                      markerEnd="url(#arrowRed)"
                      opacity="0.88"
                    />
                  );
                })}

                {/* 6 Vault Rooms with 3D extruded wall depth */}
                {ROOM_GEOMETRIES.map((geom) => {
                  const room = roomMap.get(geom.id);
                  if (!room) return null;
                  const style = getStatusStyles(room.status);
                  const isSelected = selectedRoomId === geom.id;

                  return (
                    <g
                      key={geom.id}
                      onClick={() => onSelectRoom(geom.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectRoom(geom.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${room.name}: ${style.label}, ${room.threatCount} threats`}
                      className="cursor-pointer outline-none"
                    >
                      {/* 3D Depth Wall Shadow / Base */}
                      <polygon
                        points={`${geom.x},${geom.y + geom.h} ${geom.x + 12},${geom.y + geom.h + 14} ${geom.x + geom.w + 12},${geom.y + geom.h + 14} ${geom.x + geom.w},${geom.y + geom.h}`}
                        fill={style.extrusionFill}
                        stroke={style.stroke}
                        strokeOpacity="0.4"
                        strokeWidth="1"
                      />
                      <polygon
                        points={`${geom.x + geom.w},${geom.y} ${geom.x + geom.w + 12},${geom.y + 14} ${geom.x + geom.w + 12},${geom.y + geom.h + 14} ${geom.x + geom.w},${geom.y + geom.h}`}
                        fill={style.extrusionFill}
                        stroke={style.stroke}
                        strokeOpacity="0.4"
                        strokeWidth="1"
                      />

                      {/* Main Room Floor Plate */}
                      <rect
                        x={geom.x}
                        y={geom.y}
                        width={geom.w}
                        height={geom.h}
                        fill={style.fill}
                        stroke={isSelected ? '#D6B45C' : style.stroke}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />

                      {/* Top Sector Header Strip */}
                      <rect
                        x={geom.x}
                        y={geom.y}
                        width={geom.w}
                        height="26"
                        fill="rgba(8, 9, 13, 0.72)"
                      />
                      <text
                        x={geom.x + 10}
                        y={geom.y + 17}
                        fill="#D6B45C"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="600"
                      >
                        {room.sectorCode}
                      </text>
                      <text
                        x={geom.x + geom.w - 10}
                        y={geom.y + 17}
                        textAnchor="end"
                        fill={style.stroke}
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fontWeight="700"
                      >
                        {style.label.toUpperCase()}
                      </text>

                      {/* Room Name */}
                      <text
                        x={geom.x + 12}
                        y={geom.y + 54}
                        fill="#F2F0E9"
                        fontSize="14"
                        fontFamily="Outfit, sans-serif"
                        fontWeight="700"
                      >
                        {room.name}
                      </text>

                      {/* Threat Telemetry Readout */}
                      <text
                        x={geom.x + 12}
                        y={geom.y + 82}
                        fill="#A5A3A0"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Events Flagged: {room.threatCount}
                      </text>
                      <text
                        x={geom.x + 12}
                        y={geom.y + 102}
                        fill="#A5A3A0"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        Exfiltrated: {formatBytes(room.bytesExfiltrated)}
                      </text>

                      {/* Critical blinking beacon ONLY for compromised rooms */}
                      {room.status === 'compromised' && (
                        <g>
                          <circle
                            cx={geom.x + geom.w - 20}
                            cy={geom.y + geom.h - 20}
                            r="6"
                            fill="#E34B4B"
                          >
                            <animate
                              attributeName="opacity"
                              values="1;0.25;1"
                              dur="1.4s"
                              repeatCount="indefinite"
                            />
                          </circle>
                          <circle
                            cx={geom.x + geom.w - 20}
                            cy={geom.y + geom.h - 20}
                            r="11"
                            fill="none"
                            stroke="#E34B4B"
                            strokeWidth="1"
                            opacity="0.55"
                          />
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Accessible Quick Room Selector Buttons (Mobile & Keyboard friendly) */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {rooms.map((room) => {
              const st = getStatusStyles(room.status);
              const active = room.id === selectedRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  className={`flex items-center justify-between border px-3 py-2 text-left text-xs transition-colors ${
                    active
                      ? 'border-[#D6B45C] bg-[#D6B45C]/12 text-[#F2F0E9]'
                      : 'border-[#F2F0E9]/10 bg-[#15161C]/70 text-[#A5A3A0] hover:border-[#D6B45C]/45 hover:text-[#F2F0E9]'
                  }`}
                >
                  <span className="truncate font-medium">{room.name}</span>
                  <span className={`ml-2 shrink-0 font-mono-tabular text-[10px] ${st.textClass}`}>
                    {room.threatCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Room Inspector Panel */}
        <div className="flex flex-col justify-between border border-[#D6B45C]/25 bg-[#08090D]/90 p-5 lg:col-span-4">
          {selectedRoom && (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-[#F2F0E9]/10 pb-3">
                  <span className="font-mono-tabular text-xs text-[#D6B45C]">
                    {selectedRoom.sectorCode} INSPECTOR
                  </span>
                  <span className={`inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold ${selectedStyle.textClass}`}>
                    <SelectedIcon className="h-3.5 w-3.5" />
                    {selectedStyle.label}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-lg font-bold text-[#F2F0E9]">
                  {selectedRoom.name}
                </h3>
                <p className="mt-1 text-xs text-[#A5A3A0]">{selectedRoom.role}</p>

                <p className="mt-4 border border-[#F2F0E9]/10 bg-[#15161C] p-3 text-xs leading-relaxed text-[#F2F0E9]/90">
                  {selectedRoom.summary}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 font-mono-tabular text-xs">
                  <div className="border border-[#F2F0E9]/10 bg-[#15161C]/70 p-3">
                    <span className="text-[#A5A3A0]">Flagged Events</span>
                    <p className="mt-1 text-base font-bold text-[#F2F0E9]">
                      {selectedRoom.threatCount}
                    </p>
                  </div>
                  <div className="border border-[#F2F0E9]/10 bg-[#15161C]/70 p-3">
                    <span className="text-[#A5A3A0]">Exfiltrated</span>
                    <p className="mt-1 text-base font-bold text-[#D6B45C]">
                      {formatBytes(selectedRoom.bytesExfiltrated)}
                    </p>
                  </div>
                </div>

                {/* Flagged IPs inside room */}
                <div className="mt-4">
                  <p className="font-mono-tabular text-[11px] text-[#A5A3A0]">
                    SUSPECT IPs IN CHAMBER
                  </p>
                  {selectedRoom.flaggedIps.length === 0 ? (
                    <p className="mt-1.5 flex items-center gap-2 text-xs text-[#55C98A]">
                      <Lock className="h-3.5 w-3.5" />
                      No hostile IPs detected.
                    </p>
                  ) : (
                    <p className="mt-1.5 font-mono-tabular text-xs text-[#E34B4B]">
                      {selectedRoom.flaggedIps.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Recent room events */}
                <div className="mt-5 border-t border-[#F2F0E9]/10 pt-4">
                  <div className="mb-2.5 flex items-center justify-between font-mono-tabular text-[11px] text-[#A5A3A0]">
                    <span>CHAMBER ACTIVITY LOG</span>
                    <span>{selectedEvents.length} EVENTS</span>
                  </div>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {selectedEvents.length === 0 ? (
                      <div className="flex items-center gap-2 border border-[#F2F0E9]/8 bg-[#15161C]/50 p-3 text-xs text-[#A5A3A0]">
                        <Server className="h-4 w-4 text-[#55C98A]" />
                        <span>All baseline requests inside this room passed integrity verification.</span>
                      </div>
                    ) : (
                      selectedEvents.slice(0, 12).map((ev) => (
                        <div
                          key={ev.id}
                          className="border border-[#F2F0E9]/10 bg-[#15161C]/80 p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between font-mono-tabular text-[11px]">
                            <span
                              className={
                                ev.severity === 'critical'
                                  ? 'text-[#E34B4B]'
                                  : ev.severity === 'high'
                                    ? 'text-[#F97316]'
                                    : 'text-[#EAB308]'
                              }
                            >
                              {ev.severity.toUpperCase()} · {ev.eventType}
                            </span>
                            <span className="text-[#A5A3A0]">
                              {new Date(ev.timestamp).toISOString().slice(11, 19)}Z
                            </span>
                          </div>
                          <p className="mt-1 text-[#F2F0E9]/90">{ev.description}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-[#F2F0E9]/10 pt-3 font-mono-tabular text-[11px] text-[#A5A3A0]">
                <ShieldAlert className="h-3.5 w-3.5 text-[#D6B45C]" />
                <span>Select any room tile to cross-examine telemetry.</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
