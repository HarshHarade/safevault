export interface SampleLogRow {
  timestamp: string;
  ip: string;
  session_id: string;
  user: string;
  location: string;
  event_type: string;
  status: string;
  vault_room: string;
  endpoint: string;
  bytes_transferred: number;
  user_agent: string;
}

const ROOM_NAME_LIST = [
  'Main Security Room',
  'Authentication Chamber',
  'Data Storage Vault',
  'Network Control Room',
  'Financial Records Room',
  'Central Command Room',
] as const;

const NORMAL_POOL: Array<{
  ip: string;
  user: string;
  location: string;
  room: (typeof ROOM_NAME_LIST)[number];
  endpoint: string;
  event: string;
  ua: string;
}> = [
  {
    ip: '10.24.8.14',
    user: 'm.vance',
    location: 'Zurich, CH',
    room: 'Main Security Room',
    endpoint: '/api/perimeter/badge-check',
    event: 'BADGE_VERIFY',
    ua: 'VaultClient/4.2 (Linux)',
  },
  {
    ip: '10.24.8.22',
    user: 'e.rostova',
    location: 'Zurich, CH',
    room: 'Authentication Chamber',
    endpoint: '/auth/sso/token',
    event: 'LOGIN_SUCCESS',
    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
  },
  {
    ip: '10.24.12.5',
    user: 'svc.backup',
    location: 'Zurich, CH',
    room: 'Data Storage Vault',
    endpoint: '/vault/storage/snapshot-sync',
    event: 'SNAPSHOT_SYNC',
    ua: 'SureGuard-Daemon/2.9',
  },
  {
    ip: '172.16.4.19',
    user: 'k.sato',
    location: 'Tokyo, JP',
    room: 'Network Control Room',
    endpoint: '/net/telemetry/heartbeat',
    event: 'HEARTBEAT_OK',
    ua: 'NetOps-Monitor/1.8',
  },
  {
    ip: '10.24.19.40',
    user: 'l.sterling',
    location: 'London, UK',
    room: 'Financial Records Room',
    endpoint: '/ledger/reconcile/batch',
    event: 'LEDGER_READ',
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
  },
  {
    ip: '10.24.2.9',
    user: 'r.chen',
    location: 'Zurich, CH',
    room: 'Central Command Room',
    endpoint: '/cmd/audit/verify-seal',
    event: 'INTEGRITY_CHECK',
    ua: 'CommandConsole/3.1',
  },
];

function deterministicRand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function isoAtOffset(baseEpochMs: number, offsetSeconds: number): string {
  return new Date(baseEpochMs + offsetSeconds * 1000).toISOString();
}

export function generateSampleLogs(): SampleLogRow[] {
  const rows: SampleLogRow[] = [];
  // Base timeline: 2026-12-17T01:40:00.000Z across a ~90 minute heist window
  const baseEpochMs = Date.parse('2026-12-17T01:40:00.000Z');

  // 1. Generate 415 realistic normal baseline operations spread across the 90-minute window
  for (let i = 0; i < 415; i++) {
    const profile = NORMAL_POOL[i % NORMAL_POOL.length];
    const jitter = Math.floor(deterministicRand(i + 1) * 5400);
    const bytes = 1200 + Math.floor(deterministicRand(i + 500) * 64000);
    const sessionNum = 100 + (i % 18);

    rows.push({
      timestamp: isoAtOffset(baseEpochMs, jitter),
      ip: profile.ip,
      session_id: `sess-corp-${sessionNum}`,
      user: profile.user,
      location: profile.location,
      event_type: profile.event,
      status: '200 OK',
      vault_room: profile.room,
      endpoint: profile.endpoint,
      bytes_transferred: bytes,
      user_agent: profile.ua,
    });
  }

  // 2. Stage 1 (Reconnaissance): Primary Heist Actor 185.220.101.47 (Bucharest, RO)
  // Probing perimeter and network control endpoints (t = 620s to 890s)
  const reconEndpoints: Array<{ room: (typeof ROOM_NAME_LIST)[number]; ep: string; status: string; event: string }> = [
    { room: 'Main Security Room', ep: '/api/perimeter/cameras', status: '403 FORBIDDEN', event: 'ENDPOINT_PROBE' },
    { room: 'Main Security Room', ep: '/api/perimeter/gates/override', status: '403 FORBIDDEN', event: 'UNAUTHORIZED_ACCESS' },
    { room: 'Main Security Room', ep: '/.env.vault', status: '404 NOT_FOUND', event: 'PORT_SCAN' },
    { room: 'Network Control Room', ep: '/net/vpn/peers', status: '403 FORBIDDEN', event: 'ENDPOINT_PROBE' },
    { room: 'Network Control Room', ep: '/net/firewall/rules', status: '403 FORBIDDEN', event: 'UNAUTHORIZED_ACCESS' },
    { room: 'Authentication Chamber', ep: '/auth/admin/keys', status: '401 UNAUTHORIZED', event: 'ENDPOINT_PROBE' },
    { room: 'Main Security Room', ep: '/api/perimeter/laser-grid', status: '403 FORBIDDEN', event: 'UNAUTHORIZED_ACCESS' },
    { room: 'Network Control Room', ep: '/net/routing/internal', status: '403 FORBIDDEN', event: 'PORT_SCAN' },
    { room: 'Authentication Chamber', ep: '/auth/sso/metadata', status: '200 OK', event: 'RECON_ENUM' },
    { room: 'Main Security Room', ep: '/api/perimeter/telemetry', status: '403 FORBIDDEN', event: 'ENDPOINT_PROBE' },
  ];

  reconEndpoints.forEach((item, idx) => {
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, 620 + idx * 24),
      ip: '185.220.101.47',
      session_id: 'sess-ext-9941',
      user: 'anonymous',
      location: 'Bucharest, RO',
      event_type: item.event,
      status: item.status,
      vault_room: item.room,
      endpoint: item.ep,
      bytes_transferred: 940 + idx * 120,
      user_agent: 'python-httpx/0.27.0',
    });
  });

  // 3. Stage 2 (Brute Force Burst -> Breach): 185.220.101.47 hammers Authentication Chamber
  // 16 failed logins inside 42 seconds, followed by a successful breach!
  for (let attempt = 0; attempt < 16; attempt++) {
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, 1180 + attempt * 2.5),
      ip: '185.220.101.47',
      session_id: 'sess-ext-9941',
      user: attempt % 2 === 0 ? 'e.rostova' : 'vault.admin',
      location: 'Bucharest, RO',
      event_type: 'LOGIN_FAILED',
      status: '401 UNAUTHORIZED',
      vault_room: 'Authentication Chamber',
      endpoint: '/auth/sso/login',
      bytes_transferred: 620,
      user_agent: 'Hydra-AuthSpray/9.5',
    });
  }

  // Successful credential breach immediately following the burst
  rows.push({
    timestamp: isoAtOffset(baseEpochMs, 1224),
    ip: '185.220.101.47',
    session_id: 'sess-breach-407a',
    user: 'e.rostova',
    location: 'Bucharest, RO',
    event_type: 'LOGIN_SUCCESS',
    status: '200 OK',
    vault_room: 'Authentication Chamber',
    endpoint: '/auth/sso/login',
    bytes_transferred: 4820,
    user_agent: 'Hydra-AuthSpray/9.5',
  });

  rows.push({
    timestamp: isoAtOffset(baseEpochMs, 1275),
    ip: '185.220.101.47',
    session_id: 'sess-breach-407a',
    user: 'e.rostova',
    location: 'Bucharest, RO',
    event_type: 'PRIVILEGE_ESCALATION',
    status: '200 OK',
    vault_room: 'Authentication Chamber',
    endpoint: '/auth/roles/grant-root',
    bytes_transferred: 3100,
    user_agent: 'curl/8.6.0',
  });

  // 4. Secondary Actor: Session Hijacking & Impossible Travel (91.132.147.203, Frankfurt Tor Exit)
  // Reuses legitimate corporate session `sess-corp-101` belonging to e.rostova in Zurich!
  const hijackEvents: Array<{ offset: number; room: (typeof ROOM_NAME_LIST)[number]; ep: string; ev: string; st: string; bytes: number }> = [
    { offset: 1410, room: 'Authentication Chamber', ep: '/auth/token/impersonate', ev: 'SESSION_HIJACK', st: '200 OK', bytes: 2800 },
    { offset: 1520, room: 'Data Storage Vault', ep: '/vault/storage/index-keys', ev: 'KEY_ENUMERATION', st: '200 OK', bytes: 185000 },
    { offset: 1640, room: 'Data Storage Vault', ep: '/vault/storage/archive-mount', ev: 'UNAUTHORIZED_ACCESS', st: '200 OK', bytes: 4200000 },
    { offset: 1790, room: 'Financial Records Room', ep: '/ledger/swift/routing-table', ev: 'LEDGER_ACCESS', st: '200 OK', bytes: 890000 },
  ];

  hijackEvents.forEach((h) => {
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, h.offset),
      ip: '91.132.147.203',
      session_id: 'sess-corp-101',
      user: 'e.rostova',
      location: 'Frankfurt, DE (Tor Exit)',
      event_type: h.ev,
      status: h.st,
      vault_room: h.room,
      endpoint: h.ep,
      bytes_transferred: h.bytes,
      user_agent: 'Mozilla/5.0 (X11; Linux x86_64) TorBrowser/13.5',
    });
  });

  // 5. Stage 3 (Loot / Exfiltration): 185.220.101.47 moves into Data Storage Vault & Financial Records Room
  const lootEvents: Array<{ offset: number; room: (typeof ROOM_NAME_LIST)[number]; ep: string; ev: string; st: string; bytes: number }> = [
    { offset: 1950, room: 'Data Storage Vault', ep: '/vault/storage/cold-keys.db', ev: 'BULK_STAGE', st: '200 OK', bytes: 48500000 },
    { offset: 2140, room: 'Data Storage Vault', ep: '/vault/storage/customer-vault-dump.enc', ev: 'DATA_EXFIL', st: '200 OK', bytes: 134000000 },
    { offset: 2380, room: 'Financial Records Room', ep: '/ledger/reserve/gold-custody.csv', ev: 'DATA_EXPORT', st: '200 OK', bytes: 96400000 },
    { offset: 2560, room: 'Financial Records Room', ep: '/ledger/swift/settlement-keys.json', ev: 'DATA_EXFIL', st: '200 OK', bytes: 212000000 },
    { offset: 2790, room: 'Financial Records Room', ep: '/ledger/wire/batch-drafts', ev: 'DATA_EXFIL', st: '200 OK', bytes: 168000000 },
  ];

  lootEvents.forEach((l) => {
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, l.offset),
      ip: '185.220.101.47',
      session_id: 'sess-breach-407a',
      user: 'e.rostova',
      location: 'Bucharest, RO',
      event_type: l.ev,
      status: l.st,
      vault_room: l.room,
      endpoint: l.ep,
      bytes_transferred: l.bytes,
      user_agent: 'rclone/v1.67.0',
    });
  });

  // 6. Observation-tier probes (blocked cleanly, keeping Network Control Room & Main Security Room under observation)
  for (let p = 0; p < 8; p++) {
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, 3100 + p * 45),
      ip: '203.0.113.88',
      session_id: `sess-probe-${p}`,
      user: 'unknown',
      location: 'Singapore, SG',
      event_type: p % 2 === 0 ? 'UNAUTHORIZED_ACCESS' : 'FIREWALL_PROBE',
      status: '403 FORBIDDEN',
      vault_room: p % 2 === 0 ? 'Network Control Room' : 'Main Security Room',
      endpoint: p % 2 === 0 ? '/net/bgp/inject' : '/api/perimeter/alarm-mute',
      bytes_transferred: 780,
      user_agent: 'Nmap Scripting Engine',
    });
  }

  // Pad remaining rows up to exact 500 normal records for crisp 500-row sample specification
  let padIdx = 0;
  while (rows.length < 500) {
    const profile = NORMAL_POOL[padIdx % NORMAL_POOL.length];
    const jitter = 3400 + Math.floor(deterministicRand(padIdx + 900) * 1900);
    rows.push({
      timestamp: isoAtOffset(baseEpochMs, jitter),
      ip: profile.ip,
      session_id: `sess-corp-${120 + (padIdx % 10)}`,
      user: profile.user,
      location: profile.location,
      event_type: profile.event,
      status: '200 OK',
      vault_room: profile.room,
      endpoint: profile.endpoint,
      bytes_transferred: 1800 + Math.floor(deterministicRand(padIdx + 1200) * 19000),
      user_agent: profile.ua,
    });
    padIdx++;
  }

  // Sort chronologically so raw sample file looks authentic, while detector also sorts safely
  rows.sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp));
  return rows;
}

export function sampleLogsToCsv(rows: SampleLogRow[]): string {
  const headers = [
    'timestamp',
    'ip',
    'session_id',
    'user',
    'location',
    'event_type',
    'status',
    'vault_room',
    'endpoint',
    'bytes_transferred',
    'user_agent',
  ];
  const escapeCell = (val: string | number): string => {
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.timestamp,
        r.ip,
        r.session_id,
        r.user,
        r.location,
        r.event_type,
        r.status,
        r.vault_room,
        r.endpoint,
        r.bytes_transferred,
        r.user_agent,
      ]
        .map(escapeCell)
        .join(',')
    );
  }
  return lines.join('\n');
}
