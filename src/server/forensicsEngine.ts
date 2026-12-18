import type {
  ForensicsAnalysisResult,
  KillChainPhase,
  RawLogRecord,
  RoomStatus,
  SuspectActor,
  ThreatCategoryCount,
  ThreatLevel,
  ThreatSeverity,
  TimelineBucket,
  TimelineEvent,
  VaultRoomAssessment,
  VaultRoomId,
} from '../types/forensics.ts';

interface RoomMeta {
  id: VaultRoomId;
  name: string;
  sectorCode: string;
  role: string;
}

const VAULT_ROOMS: RoomMeta[] = [
  {
    id: 'main-security',
    name: 'Main Security Room',
    sectorCode: 'SEC-01',
    role: 'Perimeter Telemetry, CCTV & Physical Access Gateways',
  },
  {
    id: 'authentication-chamber',
    name: 'Authentication Chamber',
    sectorCode: 'SEC-02',
    role: 'Identity Federation, SSO Tokens & Root Key Custody',
  },
  {
    id: 'data-storage-vault',
    name: 'Data Storage Vault',
    sectorCode: 'SEC-03',
    role: 'Encrypted Cold Archives & Master Snapshot Volumes',
  },
  {
    id: 'network-control',
    name: 'Network Control Room',
    sectorCode: 'SEC-04',
    role: 'Core Routing, BGP Mesh & Firewall Policy Plane',
  },
  {
    id: 'financial-records',
    name: 'Financial Records Room',
    sectorCode: 'SEC-05',
    role: 'Reserve Gold Custody Ledgers & SWIFT Settlement Keys',
  },
  {
    id: 'central-command',
    name: 'Central Command Room',
    sectorCode: 'SEC-06',
    role: 'Immutable Audit Seals & Executive Operations Console',
  },
];

const ROOM_NAME_BY_ID: Record<VaultRoomId, string> = {
  'main-security': 'Main Security Room',
  'authentication-chamber': 'Authentication Chamber',
  'data-storage-vault': 'Data Storage Vault',
  'network-control': 'Network Control Room',
  'financial-records': 'Financial Records Room',
  'central-command': 'Central Command Room',
};

const SEVERITY_RANK: Record<ThreatSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function mapVaultRoom(rawRoom: string, endpoint: string, eventType: string): VaultRoomId {
  const combined = `${rawRoom} ${endpoint} ${eventType}`.toLowerCase();
  if (combined.includes('authentication') || combined.includes('/auth') || combined.includes('login') || combined.includes('sso')) {
    return 'authentication-chamber';
  }
  if (combined.includes('data storage') || combined.includes('storage') || combined.includes('snapshot') || combined.includes('vault/storage') || combined.includes('backup') || combined.includes('.db')) {
    return 'data-storage-vault';
  }
  if (combined.includes('network') || combined.includes('/net') || combined.includes('firewall') || combined.includes('vpn') || combined.includes('bgp')) {
    return 'network-control';
  }
  if (combined.includes('financial') || combined.includes('ledger') || combined.includes('swift') || combined.includes('wire') || combined.includes('gold')) {
    return 'financial-records';
  }
  if (combined.includes('central') || combined.includes('/cmd') || combined.includes('audit') || combined.includes('command')) {
    return 'central-command';
  }
  return 'main-security';
}

function pickField(obj: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const exact = obj[k];
    if (exact !== undefined && exact !== null && String(exact).trim() !== '') {
      return String(exact).trim();
    }
  }
  const lowerEntries = Object.entries(obj).map(([key, val]) => [key.toLowerCase().trim(), val] as const);
  for (const k of keys) {
    const found = lowerEntries.find(([lk]) => lk === k.toLowerCase());
    if (found && found[1] !== undefined && found[1] !== null && String(found[1]).trim() !== '') {
      return String(found[1]).trim();
    }
  }
  return fallback;
}

function normalizeRecord(raw: Record<string, unknown>, index: number): RawLogRecord {
  const timestampRaw = pickField(raw, ['timestamp', 'time', 'date', 'created_at', '@timestamp'], new Date().toISOString());
  const parsedMs = Date.parse(timestampRaw);
  const epochMs = Number.isNaN(parsedMs) ? Date.now() + index * 1000 : parsedMs;
  const isoTimestamp = Number.isNaN(parsedMs) ? new Date(epochMs).toISOString() : new Date(parsedMs).toISOString();

  const ip = pickField(raw, ['ip', 'source_ip', 'src_ip', 'ip_address', 'client_ip'], '0.0.0.0');
  const sessionId = pickField(raw, ['session_id', 'session', 'sid', 'trace_id'], `sess-${index}`);
  const user = pickField(raw, ['user', 'username', 'account', 'actor', 'principal'], 'unknown');
  const location = pickField(raw, ['location', 'geo', 'country', 'city', 'region'], 'Unknown');
  const eventType = pickField(raw, ['event_type', 'event', 'action', 'type', 'method'], 'REQUEST').toUpperCase();
  const status = pickField(raw, ['status', 'result', 'status_code', 'outcome', 'code'], '200 OK').toUpperCase();
  const rawRoom = pickField(raw, ['vault_room', 'room', 'zone', 'sector', 'resource'], '');
  const endpoint = pickField(raw, ['endpoint', 'path', 'uri', 'url', 'target'], '/');
  const bytesRaw = pickField(raw, ['bytes_transferred', 'bytes', 'size', 'payload_bytes', 'data_bytes'], '0');
  const bytesTransferred = Math.max(0, Number.parseFloat(bytesRaw.replace(/[^0-9.]/g, '')) || 0);
  const userAgent = pickField(raw, ['user_agent', 'agent', 'ua', 'client'], 'Unknown');

  return {
    id: `log-${index + 1}`,
    timestamp: isoTimestamp,
    epochMs,
    ip,
    sessionId,
    user,
    location,
    eventType,
    status,
    vaultRoom: mapVaultRoom(rawRoom, endpoint, eventType),
    endpoint,
    bytesTransferred,
    userAgent,
  };
}

export function parseRawLogs(content: string, formatHint?: 'csv' | 'json'): { records: RawLogRecord[]; format: 'csv' | 'json' } {
  const trimmed = content.trim();
  if (!trimmed) {
    throw new Error('Uploaded log payload is empty.');
  }

  const looksJson = formatHint === 'json' || trimmed.startsWith('[') || trimmed.startsWith('{');
  if (looksJson) {
    let rawObjects: Array<Record<string, unknown>> = [];
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (Array.isArray(parsed)) {
        rawObjects = parsed.filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null);
      } else if (typeof parsed === 'object' && parsed !== null) {
        const obj = parsed as Record<string, unknown>;
        const nested = obj.logs ?? obj.events ?? obj.records ?? obj.data;
        if (Array.isArray(nested)) {
          rawObjects = nested.filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null);
        } else {
          rawObjects = [obj];
        }
      }
    } catch {
      // Attempt NDJSON fallback (one JSON object per line)
      const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
      rawObjects = lines.map((line) => JSON.parse(line) as Record<string, unknown>);
    }

    if (rawObjects.length === 0) {
      throw new Error('JSON file did not contain valid log objects.');
    }

    return {
      format: 'json',
      records: rawObjects.map((obj, idx) => normalizeRecord(obj, idx)),
    };
  }

  // CSV parsing
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('CSV file must contain a header row and at least one log record.');
  }

  const headers = parseCsvLine(lines[0]);
  const records: RawLogRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length === 1 && values[0] === '') continue;
    const rowObj: Record<string, unknown> = {};
    headers.forEach((header, colIdx) => {
      rowObj[header] = values[colIdx] ?? '';
    });
    records.push(normalizeRecord(rowObj, i - 1));
  }

  if (records.length === 0) {
    throw new Error('No log rows could be parsed from the CSV file.');
  }

  return { format: 'csv', records };
}

function isFailedAuth(r: RawLogRecord): boolean {
  return (
    r.eventType.includes('FAIL') ||
    r.eventType.includes('DENIED') ||
    (r.eventType.includes('LOGIN') && (r.status.includes('401') || r.status.includes('403') || r.status.includes('FAIL')))
  );
}

function isSuccessAuth(r: RawLogRecord): boolean {
  return (
    (r.eventType.includes('LOGIN_SUCCESS') || r.eventType.includes('AUTH_SUCCESS')) &&
    (r.status.includes('200') || r.status.includes('OK') || r.status.includes('SUCCESS'))
  );
}

function isInternalIp(ip: string): boolean {
  return ip.startsWith('10.') || ip.startsWith('172.16.') || ip.startsWith('192.168.') || ip === '127.0.0.1';
}

function formatBytesShort(bytes: number): string {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}

export function analyzeLogs(
  records: RawLogRecord[],
  sourceName: string,
  sourceFormat: 'csv' | 'json' | 'sample'
): ForensicsAnalysisResult {
  // Always sort chronologically first
  const sorted = [...records].sort((a, b) => a.epochMs - b.epochMs);

  // Statistical baseline for data transfers
  const transferValues = sorted.map((r) => r.bytesTransferred).filter((b) => b > 0);
  const meanBytes = transferValues.length > 0 ? transferValues.reduce((acc, v) => acc + v, 0) / transferValues.length : 0;
  const variance =
    transferValues.length > 0
      ? transferValues.reduce((acc, v) => acc + (v - meanBytes) ** 2, 0) / transferValues.length
      : 0;
  const stdBytes = Math.sqrt(variance);
  const exfilThreshold = Math.max(5_000_000, meanBytes + 2.2 * stdBytes);

  // Pre-compute IP groupings & session hijacking signals
  const logsByIp = new Map<string, RawLogRecord[]>();
  const ipsBySession = new Map<string, Set<string>>();
  const locationsByUser = new Map<string, Set<string>>();

  for (const r of sorted) {
    const ipArr = logsByIp.get(r.ip) ?? [];
    ipArr.push(r);
    logsByIp.set(r.ip, ipArr);

    if (r.sessionId) {
      const sIps = ipsBySession.get(r.sessionId) ?? new Set<string>();
      sIps.add(r.ip);
      ipsBySession.set(r.sessionId, sIps);
    }

    if (r.user && r.user !== 'unknown' && r.user !== 'anonymous' && r.location !== 'Unknown') {
      const uLocs = locationsByUser.get(r.user) ?? new Set<string>();
      uLocs.add(r.location);
      locationsByUser.set(r.user, uLocs);
    }
  }

  // Detect brute force bursts (>= 10 failed logins within 60s) and post-burst breaches
  const bruteForceIps = new Set<string>();
  const breachWindowByIp = new Map<string, { burstEndMs: number; burstCount: number }>();

  for (const [ip, ipLogs] of logsByIp.entries()) {
    const failed = ipLogs.filter(isFailedAuth);
    let maxBurst = 0;
    let burstEnd = 0;

    for (let i = 0; i < failed.length; i++) {
      let count = 1;
      for (let j = i + 1; j < failed.length; j++) {
        if (failed[j].epochMs - failed[i].epochMs <= 60_000) {
          count++;
          if (count >= 10) {
            burstEnd = failed[j].epochMs;
          }
        } else {
          break;
        }
      }
      if (count > maxBurst) maxBurst = count;
    }

    if (maxBurst >= 5) {
      bruteForceIps.add(ip);
      breachWindowByIp.set(ip, { burstEndMs: burstEnd || (failed[failed.length - 1]?.epochMs ?? 0), burstCount: maxBurst });
    }
  }

  // Track recon sweeps per IP (distinct endpoints probed with 401/403/404 or scan event)
  const reconCountByIp = new Map<string, number>();
  for (const [ip, ipLogs] of logsByIp.entries()) {
    const probed = new Set(
      ipLogs
        .filter(
          (r) =>
            r.status.includes('403') ||
            r.status.includes('404') ||
            r.eventType.includes('PROBE') ||
            r.eventType.includes('SCAN') ||
            r.eventType.includes('RECON')
        )
        .map((r) => r.endpoint)
    );
    reconCountByIp.set(ip, probed.size);
  }

  const timeline: TimelineEvent[] = [];
  const categoryCounter = new Map<string, { count: number; severity: ThreatSeverity }>();

  let failedLoginBursts = 0;
  let unauthorizedAttempts = 0;
  let anomalousLocations = 0;
  let sessionAnomalies = 0;
  let abnormalTransfers = 0;

  const bumpCategory = (cat: string, sev: ThreatSeverity) => {
    const cur = categoryCounter.get(cat);
    if (!cur) {
      categoryCounter.set(cat, { count: 1, severity: sev });
    } else {
      cur.count += 1;
      if (SEVERITY_RANK[sev] > SEVERITY_RANK[cur.severity]) {
        cur.severity = sev;
      }
    }
  };

  for (const r of sorted) {
    const burstInfo = breachWindowByIp.get(r.ip);
    const sharedSessionIps = ipsBySession.get(r.sessionId);
    const isHijackedSession = sharedSessionIps !== undefined && sharedSessionIps.size > 1 && !isInternalIp(r.ip);
    const userLocs = locationsByUser.get(r.user);
    const isImpossibleTravel = userLocs !== undefined && userLocs.size > 1 && !isInternalIp(r.ip);
    const isTorOrForeignThreat =
      r.location.toLowerCase().includes('tor') ||
      (!isInternalIp(r.ip) &&
        (isFailedAuth(r) ||
          r.status.includes('403') ||
          r.status.includes('401') ||
          r.eventType.includes('EXFIL') ||
          r.eventType.includes('HIJACK') ||
          r.eventType.includes('ESCALATION')));

    let severity: ThreatSeverity | null = null;
    let classification = '';
    let phase: Exclude<KillChainPhase, 'normal'> = 'reconnaissance';
    let description = '';

    // Rule 1: Massive / Abnormal Data Exfiltration (Loot)
    if (
      r.eventType.includes('EXFIL') ||
      r.eventType.includes('DATA_EXPORT') ||
      r.eventType.includes('BULK_STAGE') ||
      (r.bytesTransferred >= exfilThreshold && !isInternalIp(r.ip)) ||
      r.bytesTransferred >= 25_000_000
    ) {
      severity = r.bytesTransferred >= 50_000_000 ? 'critical' : 'high';
      classification = 'Abnormal Data Exfiltration';
      phase = 'loot';
      description = `Anomalous outbound transfer of ${formatBytesShort(r.bytesTransferred)} from ${ROOM_NAME_BY_ID[r.vaultRoom]} (${r.endpoint}) by ${r.user}.`;
      abnormalTransfers++;
      bumpCategory('Abnormal Data Transfers', severity);
    }
    // Rule 2: Session Hijacking / Cross-IP Session Reuse (Breach)
    else if (r.eventType.includes('HIJACK') || isHijackedSession) {
      severity = 'critical';
      classification = 'Session Hijacking & Token Replay';
      phase = r.bytesTransferred > 500_000 ? 'loot' : 'breach';
      description = `Active session ${r.sessionId} for user ${r.user} replayed from external IP ${r.ip} (${r.location}) targeting ${ROOM_NAME_BY_ID[r.vaultRoom]}.`;
      sessionAnomalies++;
      bumpCategory('Suspicious Session Activity', 'critical');
      if (isImpossibleTravel) {
        anomalousLocations++;
        bumpCategory('Unusual Login Locations', 'high');
      }
    }
    // Rule 3: Privilege Escalation / Key Enumeration (Breach / Loot)
    else if (
      r.eventType.includes('ESCALATION') ||
      r.eventType.includes('AUTH_BYPASS') ||
      r.eventType.includes('KEY_ENUM') ||
      r.eventType.includes('LOG_TAMPER')
    ) {
      severity = 'critical';
      classification = 'Privilege Escalation';
      phase = r.eventType.includes('KEY_ENUM') ? 'loot' : 'breach';
      description = `Unauthorized elevation event (${r.eventType}) executed on ${r.endpoint} by ${r.user} from ${r.ip}.`;
      unauthorizedAttempts++;
      bumpCategory('Privilege & Unauthorized Access', 'critical');
    }
    // Rule 4: Post-Brute-Force Successful Login (Breach!)
    else if (isSuccessAuth(r) && burstInfo && burstInfo.burstCount >= 5) {
      severity = 'critical';
      classification = 'Credential Breach After Brute Force';
      phase = 'breach';
      description = `Account ${r.user} breached from ${r.ip} (${r.location}) immediately following ${burstInfo.burstCount} rapid failed authentication attempts.`;
      failedLoginBursts++;
      if (isImpossibleTravel || isTorOrForeignThreat) anomalousLocations++;
      bumpCategory('Brute Force & Credential Breach', 'critical');
    }
    // Rule 5: Failed Login Burst
    else if (isFailedAuth(r)) {
      if (burstInfo && burstInfo.burstCount >= 10) {
        severity = 'high';
        classification = 'High-Velocity Brute Force Attack';
        phase = 'breach';
        description = `Rapid authentication spray (${burstInfo.burstCount} failures in <60s) targeting ${r.user} from ${r.ip} (${r.location}).`;
        failedLoginBursts++;
        bumpCategory('Multiple Failed Logins', 'high');
      } else if (burstInfo && burstInfo.burstCount >= 5) {
        severity = 'medium';
        classification = 'Repeated Failed Logins';
        phase = 'reconnaissance';
        description = `Repeated failed login attempt against ${r.user} from ${r.ip} (${r.location}).`;
        failedLoginBursts++;
        bumpCategory('Multiple Failed Logins', 'medium');
      } else if (!isInternalIp(r.ip)) {
        severity = 'medium';
        classification = 'External Auth Failure';
        phase = 'reconnaissance';
        description = `Unrecognized external authentication failure from ${r.ip} (${r.location}).`;
        bumpCategory('Multiple Failed Logins', 'medium');
      }
    }
    // Rule 6: Unauthorized 401/403 Probes, Port Scans, Firewall Probes
    else if (
      r.status.includes('403') ||
      r.status.includes('401') ||
      r.eventType.includes('UNAUTHORIZED') ||
      r.eventType.includes('PROBE') ||
      r.eventType.includes('SCAN') ||
      r.eventType.includes('RECON')
    ) {
      const reconReach = reconCountByIp.get(r.ip) ?? 0;
      severity = reconReach >= 5 ? 'high' : 'medium';
      classification = reconReach >= 5 ? 'Coordinated Reconnaissance Sweep' : 'Unauthorized Access Attempt';
      phase = 'reconnaissance';
      description = `${r.eventType} (${r.status}) from ${r.ip} (${r.location}) probing ${r.endpoint} in ${ROOM_NAME_BY_ID[r.vaultRoom]}.`;
      unauthorizedAttempts++;
      bumpCategory('Unauthorized Access Attempts', severity);
    }
    // Rule 7: Unusual Location / External Access to Vault Endpoints
    else if ((isImpossibleTravel || isTorOrForeignThreat) && !isInternalIp(r.ip)) {
      severity = 'medium';
      classification = 'Unusual Login / Geo Anomaly';
      phase = r.bytesTransferred > 500_000 ? 'loot' : 'breach';
      description = `Unusual geographic origin (${r.location}) detected for ${r.user} accessing ${r.endpoint}.`;
      anomalousLocations++;
      bumpCategory('Unusual Login Locations', 'medium');
    }

    if (severity) {
      timeline.push({
        id: r.id,
        timestamp: r.timestamp,
        epochMs: r.epochMs,
        ip: r.ip,
        sessionId: r.sessionId,
        user: r.user,
        location: r.location,
        eventType: r.eventType,
        severity,
        threatClassification: classification,
        killChainPhase: phase,
        vaultRoom: r.vaultRoom,
        vaultRoomName: ROOM_NAME_BY_ID[r.vaultRoom],
        endpoint: r.endpoint,
        bytesTransferred: r.bytesTransferred,
        description,
      });
    }
  }

  // Group suspect actors by IP
  const timelineByIp = new Map<string, TimelineEvent[]>();
  for (const ev of timeline) {
    const arr = timelineByIp.get(ev.ip) ?? [];
    arr.push(ev);
    timelineByIp.set(ev.ip, arr);
  }

  const suspectActors: SuspectActor[] = [];
  for (const [ip, flagged] of timelineByIp.entries()) {
    const allForIp = logsByIp.get(ip) ?? [];
    const locs = Array.from(new Set(allForIp.map((x) => x.location).filter(Boolean)));
    const sessions = Array.from(new Set(allForIp.map((x) => x.sessionId).filter(Boolean)));
    const users = Array.from(new Set(allForIp.map((x) => x.user).filter((u) => u && u !== 'unknown' && u !== 'anonymous')));
    const rooms = Array.from(new Set(flagged.map((x) => x.vaultRoom)));
    const stages = Array.from(new Set(flagged.map((x) => x.killChainPhase)));
    const classifications = Array.from(new Set(flagged.map((x) => x.threatClassification)));
    const bytesTransferred = flagged.reduce((sum, x) => sum + x.bytesTransferred, 0);
    const failedLogins = allForIp.filter(isFailedAuth).length;
    const successfulLogins = allForIp.filter(isSuccessAuth).length;

    let highestSeverity: ThreatSeverity = 'low';
    for (const f of flagged) {
      if (SEVERITY_RANK[f.severity] > SEVERITY_RANK[highestSeverity]) {
        highestSeverity = f.severity;
      }
    }

    const rawActorRisk =
      (highestSeverity === 'critical' ? 45 : highestSeverity === 'high' ? 28 : 14) +
      Math.min(25, flagged.length * 1.4) +
      (stages.includes('loot') ? 20 : stages.includes('breach') ? 12 : 4) +
      Math.min(10, Math.floor(bytesTransferred / 50_000_000) * 3);

    suspectActors.push({
      ip,
      primaryLocation: locs[0] ?? 'Unknown',
      locationsObserved: locs,
      sessionIds: sessions,
      usersTargeted: users.length > 0 ? users : ['anonymous'],
      totalEvents: allForIp.length,
      flaggedEvents: flagged.length,
      failedLogins,
      successfulLogins,
      bytesTransferred,
      highestSeverity,
      killChainStages: stages,
      riskScore: Math.min(100, Math.round(rawActorRisk)),
      roomsTouched: rooms,
      firstSeen: flagged[0].timestamp,
      lastSeen: flagged[flagged.length - 1].timestamp,
      classifications,
    });
  }

  suspectActors.sort((a, b) => b.riskScore - a.riskScore || b.flaggedEvents - a.flaggedEvents);

  // Assess each of the 6 Vault Rooms
  const rooms: VaultRoomAssessment[] = VAULT_ROOMS.map((roomMeta) => {
    const roomThreats = timeline.filter((t) => t.vaultRoom === roomMeta.id);
    const criticalCount = roomThreats.filter((t) => t.severity === 'critical').length;
    const highCount = roomThreats.filter((t) => t.severity === 'high').length;
    const breachOrLootCount = roomThreats.filter((t) => t.killChainPhase === 'breach' || t.killChainPhase === 'loot').length;
    const bytesExfiltrated = roomThreats
      .filter((t) => t.killChainPhase === 'loot')
      .reduce((sum, t) => sum + t.bytesTransferred, 0);
    const flaggedIps = Array.from(new Set(roomThreats.map((t) => t.ip)));

    let status: RoomStatus = 'secure';
    if (criticalCount > 0 || breachOrLootCount > 0 || bytesExfiltrated > 1_000_000) {
      status = 'compromised';
    } else if (roomThreats.length > 0) {
      status = 'observation';
    }

    let summary = 'Zero anomalous activity detected. Perimeter seals and access controls remain nominal.';
    if (status === 'compromised') {
      summary = `${criticalCount} critical intrusion event${criticalCount === 1 ? '' : 's'} confirmed across ${flaggedIps.length} suspect IP${flaggedIps.length === 1 ? '' : 's'}${bytesExfiltrated > 0 ? ` with ${formatBytesShort(bytesExfiltrated)} exfiltrated` : ''}.`;
    } else if (status === 'observation') {
      summary = `${roomThreats.length} blocked probe or anomalous access attempt${roomThreats.length === 1 ? '' : 's'} logged; automated defenses held without breach.`;
    }

    return {
      id: roomMeta.id,
      name: roomMeta.name,
      sectorCode: roomMeta.sectorCode,
      role: roomMeta.role,
      status,
      threatCount: roomThreats.length,
      criticalCount,
      highCount,
      bytesExfiltrated,
      flaggedIps,
      summary,
    };
  });

  // Reconstruct lateral movement paths between rooms for top suspect IPs
  const lateralPaths: ForensicsAnalysisResult['lateralPaths'] = [];
  const seenEdges = new Set<string>();
  for (const actor of suspectActors.slice(0, 4)) {
    const actorEvents = timelineByIp.get(actor.ip) ?? [];
    for (let i = 1; i < actorEvents.length; i++) {
      const prev = actorEvents[i - 1].vaultRoom;
      const curr = actorEvents[i].vaultRoom;
      if (prev !== curr) {
        const edgeKey = `${actor.ip}:${prev}->${curr}`;
        if (!seenEdges.has(edgeKey)) {
          seenEdges.add(edgeKey);
          lateralPaths.push({
            from: prev,
            to: curr,
            ip: actor.ip,
            severity: actorEvents[i].severity,
          });
        }
      }
    }
  }

  // Build Recharts chronological bucket series (12 equal time slices across log span)
  const minMs = sorted[0]?.epochMs ?? Date.now();
  const maxMs = sorted[sorted.length - 1]?.epochMs ?? minMs + 60_000;
  const spanMs = Math.max(60_000, maxMs - minMs);
  const bucketCount = 12;
  const bucketStep = spanMs / bucketCount;
  const flaggedIdSet = new Set(timeline.map((t) => t.id));
  const criticalIdSet = new Set(timeline.filter((t) => t.severity === 'critical').map((t) => t.id));

  const velocitySeries: TimelineBucket[] = Array.from({ length: bucketCount }, (_, idx) => {
    const startMs = minMs + idx * bucketStep;
    const endMs = idx === bucketCount - 1 ? maxMs + 1 : minMs + (idx + 1) * bucketStep;
    const slice = sorted.filter((r) => r.epochMs >= startMs && r.epochMs < endMs);
    const suspiciousCount = slice.filter((r) => flaggedIdSet.has(r.id)).length;
    const criticalCount = slice.filter((r) => criticalIdSet.has(r.id)).length;
    const normalCount = slice.length - suspiciousCount;
    const bytesMB = Number((slice.reduce((s, r) => s + r.bytesTransferred, 0) / 1_000_000).toFixed(2));
    const dt = new Date(startMs);
    const bucketLabel = `${String(dt.getUTCHours()).padStart(2, '0')}:${String(dt.getUTCMinutes()).padStart(2, '0')}`;
    return {
      bucketLabel,
      normalCount,
      suspiciousCount,
      criticalCount,
      bytesMB,
    };
  });

  // Compute overall Threat Heat Score (0–100)
  const criticalEvents = timeline.filter((t) => t.severity === 'critical').length;
  const highEvents = timeline.filter((t) => t.severity === 'high').length;
  const compromisedRooms = rooms.filter((r) => r.status === 'compromised').length;
  const observationRooms = rooms.filter((r) => r.status === 'observation').length;
  const totalExfiltratedBytes = timeline
    .filter((t) => t.killChainPhase === 'loot')
    .reduce((sum, t) => sum + t.bytesTransferred, 0);

  let threatScore = 0;
  if (timeline.length > 0) {
    threatScore = Math.min(
      100,
      Math.round(
        10 +
          Math.min(30, criticalEvents * 2.5) +
          Math.min(18, highEvents * 1.5) +
          compromisedRooms * 10 +
          observationRooms * 4 +
          (failedLoginBursts > 0 ? 10 : 0) +
          (sessionAnomalies > 0 ? 8 : 0) +
          (totalExfiltratedBytes > 10_000_000 ? 12 : 0)
      )
    );
  }

  let threatLevel: ThreatLevel = 'Low';
  if (threatScore >= 81) threatLevel = 'Critical';
  else if (threatScore >= 61) threatLevel = 'High';
  else if (threatScore >= 31) threatLevel = 'Medium';

  const categories: ThreatCategoryCount[] = Array.from(categoryCounter.entries())
    .map(([category, info]) => ({
      category,
      count: info.count,
      severity: info.severity,
    }))
    .sort((a, b) => b.count - a.count);

  const summaryNarrative =
    timeline.length === 0
      ? `Analyzed ${sorted.length} records from ${sourceName}. Zero intrusion indicators or unauthorized transfers were detected across all six vault rooms.`
      : `Forensic inspection of ${sorted.length} log entries uncovered ${timeline.length} suspicious events across ${suspectActors.length} flagged source IP${suspectActors.length === 1 ? '' : 's'}. ${compromisedRooms} of 6 vault rooms show active compromise (${rooms
          .filter((r) => r.status === 'compromised')
          .map((r) => r.name)
          .join(', ') || 'None'}), with ${formatBytesShort(totalExfiltratedBytes)} in anomalous data movement.`;

  return {
    caseId: `VG-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(sorted.length).padStart(4, '0')}`,
    analyzedAt: new Date().toISOString(),
    sourceName,
    sourceFormat,
    totalRecords: sorted.length,
    suspiciousRecords: timeline.length,
    threatScore,
    threatLevel,
    summaryNarrative,
    metrics: {
      uniqueIps: logsByIp.size,
      flaggedIps: suspectActors.length,
      failedLoginBursts,
      unauthorizedAttempts,
      anomalousLocations,
      sessionAnomalies,
      abnormalTransfers,
      totalExfiltratedBytes,
    },
    categories,
    velocitySeries,
    suspectActors,
    rooms,
    lateralPaths,
    timeline,
  };
}
