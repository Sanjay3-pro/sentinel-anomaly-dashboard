
import { DataPoint, MetricType, SecurityEvent, SystemLog, AlertSeverity, Alert } from '../types';

export class AnomalyDetector {
  private static WINDOW_SIZE = 50;
  private static THRESHOLD_CPU = 3.0; 
  private static THRESHOLD_FIN = 4.0;
  
  // Cooldown tracking (metric -> timestamp)
  private static lastAlertTime: Record<string, number> = {};
  private static COOLDOWN_MS = 30000;

  static calculateZScore(value: number, history: DataPoint[]): number {
    if (history.length < 5) return 0;
    
    const slice = history.slice(-this.WINDOW_SIZE).map(d => d.value);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance = slice.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / slice.length;
    const stdDev = Math.sqrt(variance);
    
    if (stdDev === 0) return 0;
    return Math.abs(value - mean) / stdDev;
  }

  static getSeverity(zScore: number, value: number, type: MetricType): AlertSeverity {
    if (type === MetricType.CPU) {
      if (value >= 90 || zScore > 6) return 'HIGH';
      if (value >= 75 || zScore > 4.5) return 'MEDIUM';
      return 'LOW';
    } else {
      if (zScore > 8) return 'HIGH';
      if (zScore > 5.5) return 'MEDIUM';
      return 'LOW';
    }
  }

  static canTriggerAlert(type: string): boolean {
    const now = Date.now();
    const last = this.lastAlertTime[type] || 0;
    if (now - last > this.COOLDOWN_MS) {
      this.lastAlertTime[type] = now;
      return true;
    }
    return false;
  }

  static generateSolution(metric: string, severity: AlertSeverity, value?: number, type?: string): string {
    if (metric === 'CPU') {
      if (severity === 'HIGH') {
        if (value && value > 90) return 'Restart service and scale server';
        return 'Check running processes and optimize performance';
      } else if (severity === 'MEDIUM') {
        if (value && value > 75) return 'Check running processes';
        return 'Monitor resource usage';
      }
      return 'Continue monitoring';
    } else if (metric === 'FINANCIAL') {
      if (severity === 'HIGH') return 'Pause trading and review market conditions';
      if (severity === 'MEDIUM') return 'Enable risk control';
      return 'Continue monitoring';
    } else if (metric === 'SECURITY') {
      if (severity === 'HIGH') {
        if (type === 'DDOS') return 'Block IP and enable firewall';
        if (type === 'UNAUTHORIZED_ACCESS') return 'Reset credentials';
        return 'Isolate affected systems and initiate incident response';
      } else if (severity === 'MEDIUM') {
        if (type === 'UNAUTHORIZED_ACCESS') return 'Reset credentials and review access logs';
        return 'Increase security monitoring and review logs';
      }
      return 'Continue monitoring';
    }
    return 'Investigate and resolve manually';
  }
}

export class DataGenerator {
  private static cpuBase = 45;
  private static financialBase = 125250;
  private static time = 0;

  static generateCPU(): number {
    this.time += 0.15;
    let noise = (Math.random() - 0.5) * 4;
    let seasonal = Math.sin(this.time) * 12 + Math.cos(this.time * 0.5) * 5;
    let val = this.cpuBase + seasonal + noise;
    
    // Inject anomalies
    if (Math.random() > 0.96) {
      val += 35 + Math.random() * 25;
    }
    
    return Math.max(0, Math.min(100, val));
  }

  static generateFinancial(): number {
    const drift = 12.0; 
    const volatility = 450;
    const change = drift + (Math.random() - 0.5) * volatility;
    this.financialBase += change;

    if (Math.random() > 0.985) {
      const direction = Math.random() > 0.6 ? 1 : -1;
      this.financialBase += direction * (4500 + Math.random() * 3000);
    }

    return Math.max(10000, this.financialBase);
  }

  static generateSecurityEvent(): SecurityEvent | null {
    if (Math.random() > 0.95) {
      const types: SecurityEvent['type'][] = ['MALWARE', 'UNAUTHORIZED_ACCESS', 'DDOS', 'FIREWALL_BREACH'];
      const severities: SecurityEvent['severity'][] = ['CRITICAL', 'HIGH', 'MEDIUM'];
      return {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type: types[Math.floor(Math.random() * types.length)],
        severity: severities[Math.floor(Math.random() * severities.length)],
        sourceIp: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        status: Math.random() > 0.2 ? 'BLOCKED' : 'MONITORING'
      };
    }
    return null;
  }

  static generateSystemLog(): SystemLog {
    const modules = ['KERNEL', 'AUTH', 'API_GATEWAY', 'STORAGE_MGR', 'NET_STACK'];
    const levels: SystemLog['level'][] = ['INFO', 'INFO', 'INFO', 'WARN', 'ERROR'];
    const messages = [
      'Handshake completed with node-882',
      'Memory cleanup successful (reclaimed 2.4GB)',
      'New inbound TLS connection initiated',
      'Cache invalidation triggered for region-west',
      'System heartbeat pulse detected',
      'Database connection pool adjusted'
    ];
    return {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      level: levels[Math.floor(Math.random() * levels.length)],
      module: modules[Math.floor(Math.random() * modules.length)],
      message: messages[Math.floor(Math.random() * messages.length)]
    };
  }
}
