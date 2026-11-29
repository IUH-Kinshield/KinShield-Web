export type FamilyRole = 'PARENT' | 'GUARDIAN';

export interface FamilySummary {
  id: string;
  name: string;
  viewerRole: FamilyRole;
}

export type CallAnalysisLevel = 'SAFE' | 'WARN' | 'BLOCK' | 'LOCKDOWN';
export type CallAudioStatus = 'not_requested' | 'available' | 'unavailable';
export type CallAlertStatus = 'not_requested' | 'confirmed' | 'unconfirmed';

export interface CallAnalysisEvent {
  sessionId: string;
  riskScore: number;
  level: CallAnalysisLevel;
  stage: 0 | 1 | 2 | 3 | 4;
  counterQuestion: string | null;
  voiceWarning: string | null;
  audio: Uint8Array | ArrayBuffer | null;
  audioStatus: CallAudioStatus;
  alertStatus: CallAlertStatus;
}

export interface CallAlert {
  alertId: string;
  riskScore: number;
  stage: number;
  createdAt: string;
}

export interface CallAlertPage {
  items: CallAlert[];
  nextCursor: string | null;
}

export type CallMonitorStatus =
  | 'idle'
  | 'connecting'
  | 'server-session'
  | 'listening'
  | 'analyzing'
  | 'degraded'
  | 'stopped';
