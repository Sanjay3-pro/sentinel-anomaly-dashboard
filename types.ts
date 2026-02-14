
export interface DataPoint {
  timestamp: number;
  value: number;
  isAnomaly: boolean;
  zScore: number;
  details?: string;
}

export interface MetricState {
  currentValue: number;
  history: DataPoint[];
  anomalyCount: number;
  avgValue: number;
  maxValue: number;
}

export interface SecurityEvent {
  id: string;
  timestamp: number;
  type: 'MALWARE' | 'UNAUTHORIZED_ACCESS' | 'DDOS' | 'FIREWALL_BREACH';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  sourceIp: string;
  status: 'BLOCKED' | 'MONITORING';
}

export interface SystemLog {
  id: string;
  timestamp: number;
  level: 'INFO' | 'WARN' | 'ERROR';
  module: string;
  message: string;
}

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Alert {
  id: string;
  metric: 'CPU' | 'FINANCIAL' | 'SECURITY';
  value: number;
  timestamp: number;
  zScore?: number;
  severity: AlertSeverity;
  message: string;
  suggestedSolution?: string;
  deliveryStatus?: 'SENT' | 'FAILED' | 'ERROR' | 'SIMULATED' | 'PENDING';
}

export enum MetricType {
  CPU = 'CPU',
  FINANCIAL = 'FINANCIAL',
  SECURITY = 'SECURITY'
}

export type DashboardView = 'OVERVIEW' | 'INFRASTRUCTURE' | 'MARKETS' | 'SECURITY' | 'LOGS' | 'SETTINGS';
