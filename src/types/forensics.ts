export type VaultRoomId =
  | 'main-security'
  | 'authentication-chamber'
  | 'data-storage-vault'
  | 'network-control'
  | 'financial-records'
  | 'central-command';

export type RoomStatus = 'secure' | 'observation' | 'compromised';

export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';

export type ThreatLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type KillChainPhase = 'reconnaissance' | 'breach' | 'loot' | 'normal';

export interface RawLogRecord {
  id: string;
  timestamp: string;
  epochMs: number;
  ip: string;
  sessionId: string;
  user: string;
  location: string;
  eventType: string;
  status: string;
  vaultRoom: VaultRoomId;
  endpoint: string;
  bytesTransferred: number;
  userAgent: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  epochMs: number;
  ip: string;
  sessionId: string;
  user: string;
  location: string;
  eventType: string;
  severity: ThreatSeverity;
  threatClassification: string;
  killChainPhase: Exclude<KillChainPhase, 'normal'>;
  vaultRoom: VaultRoomId;
  vaultRoomName: string;
  endpoint: string;
  bytesTransferred: number;
  description: string;
}

export interface SuspectActor {
  ip: string;
  primaryLocation: string;
  locationsObserved: string[];
  sessionIds: string[];
  usersTargeted: string[];
  totalEvents: number;
  flaggedEvents: number;
  failedLogins: number;
  successfulLogins: number;
  bytesTransferred: number;
  highestSeverity: ThreatSeverity;
  killChainStages: Array<Exclude<KillChainPhase, 'normal'>>;
  riskScore: number;
  roomsTouched: VaultRoomId[];
  firstSeen: string;
  lastSeen: string;
  classifications: string[];
}

export interface VaultRoomAssessment {
  id: VaultRoomId;
  name: string;
  sectorCode: string;
  role: string;
  status: RoomStatus;
  threatCount: number;
  criticalCount: number;
  highCount: number;
  bytesExfiltrated: number;
  flaggedIps: string[];
  summary: string;
}

export interface ThreatCategoryCount {
  category: string;
  count: number;
  severity: ThreatSeverity;
}

export interface TimelineBucket {
  bucketLabel: string;
  normalCount: number;
  suspiciousCount: number;
  criticalCount: number;
  bytesMB: number;
}

export interface ForensicsAnalysisResult {
  caseId: string;
  analyzedAt: string;
  sourceName: string;
  sourceFormat: 'csv' | 'json' | 'sample';
  totalRecords: number;
  suspiciousRecords: number;
  threatScore: number;
  threatLevel: ThreatLevel;
  summaryNarrative: string;
  metrics: {
    uniqueIps: number;
    flaggedIps: number;
    failedLoginBursts: number;
    unauthorizedAttempts: number;
    anomalousLocations: number;
    sessionAnomalies: number;
    abnormalTransfers: number;
    totalExfiltratedBytes: number;
  };
  categories: ThreatCategoryCount[];
  velocitySeries: TimelineBucket[];
  suspectActors: SuspectActor[];
  rooms: VaultRoomAssessment[];
  lateralPaths: Array<{
    from: VaultRoomId;
    to: VaultRoomId;
    ip: string;
    severity: ThreatSeverity;
  }>;
  timeline: TimelineEvent[];
}
