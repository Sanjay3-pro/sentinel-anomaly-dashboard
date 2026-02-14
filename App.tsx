
import React, { useState, useEffect, useCallback, useRef } from 'react';
import AnomalyChart from './components/AnomalyChart';
import AlertHistory from './components/AlertHistory';
import SummaryStats from './components/SummaryStats';
import Sidebar from './components/Sidebar';
import ToastNotification from './components/ToastNotification';
import { DataGenerator, AnomalyDetector } from './services/dataService';
import { DataPoint, MetricState, Alert, MetricType, DashboardView, SecurityEvent, SystemLog, AlertSeverity } from './types';

// Notification service
const sendAlertNotification = async (alert: Alert) => {
  try {
    const response = await fetch('http://localhost:3001/api/notifications/send-alert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: alert.message,
        severity: alert.severity,
      }),
    });
    const result = await response.json();
    return result.deliveryStatus || 'ERROR';
  } catch (error) {
    console.error('Failed to send notification:', error);
    return 'ERROR';
  }
};

const WINDOW_SIZE = 60;
const UPDATE_INTERVAL = 2000;

const App: React.FC = () => {
  const [view, setView] = useState<DashboardView>('OVERVIEW');
  const [cpu, setCpu] = useState<MetricState>({
    currentValue: 0,
    history: [],
    anomalyCount: 0,
    avgValue: 0,
    maxValue: 0,
  });

  const [fin, setFin] = useState<MetricState>({
    currentValue: 0,
    history: [],
    anomalyCount: 0,
    avgValue: 0,
    maxValue: 0,
  });

  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>(() => {
    // Load alerts from localStorage on initial render
    const stored = localStorage.getItem('sentinel_alerts');
    return stored ? JSON.parse(stored) : [];
  });
  const [activeToasts, setActiveToasts] = useState<Alert[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const cpuRef = useRef(cpu);
  const finRef = useRef(fin);
  const audioCtx = useRef<AudioContext | null>(null);

  // Save alerts to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('sentinel_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    cpuRef.current = cpu;
    finRef.current = fin;
  }, [cpu, fin]);

  const playBeep = useCallback((frequency: number = 440, duration: number = 0.2) => {
    if (isMuted) return;
    try {
      if (!audioCtx.current) {
        audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const oscillator = audioCtx.current.createOscillator();
      const gainNode = audioCtx.current.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, audioCtx.current.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.current.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.current.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.current.destination);

      oscillator.start();
      oscillator.stop(audioCtx.current.currentTime + duration);
    } catch (e) {
      console.warn('Audio playback failed', e);
    }
  }, [isMuted]);

  const handleViewChange = (newView: DashboardView) => {
    setView(newView);
    if (newView === 'INFRASTRUCTURE') {
      document.getElementById('cpu-chart')?.scrollIntoView({ behavior: 'smooth' });
    } else if (newView === 'MARKETS') {
      document.getElementById('fin-chart')?.scrollIntoView({ behavior: 'smooth' });
    } else if (newView === 'SECURITY') {
      document.getElementById('security-section')?.scrollIntoView({ behavior: 'smooth' });
    } else if (newView === 'LOGS') {
      document.getElementById('logs-section')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const updateMetrics = useCallback(() => {
    if (isPaused) return;

    const timestamp = Date.now();
    const newCpuVal = DataGenerator.generateCPU();
    const newFinVal = DataGenerator.generateFinancial();
    const newSecEvent = DataGenerator.generateSecurityEvent();
    const newLog = DataGenerator.generateSystemLog();

    const cpuZ = AnomalyDetector.calculateZScore(newCpuVal, cpuRef.current.history);
    const finZ = AnomalyDetector.calculateZScore(newFinVal, finRef.current.history);

    const isCpuAnomaly = newCpuVal > 90 || cpuZ > 3.0;
    const isFinAnomaly = finZ > 4.0;

    setCpu(prev => {
      const newHistory = [...prev.history, { timestamp, value: newCpuVal, isAnomaly: isCpuAnomaly, zScore: cpuZ }].slice(-WINDOW_SIZE);
      const totalAnomalies = newHistory.filter(d => d.isAnomaly).length;
      return {
        currentValue: newCpuVal,
        history: newHistory,
        anomalyCount: totalAnomalies,
        avgValue: newHistory.reduce((a, b) => a + b.value, 0) / newHistory.length,
        maxValue: Math.max(prev.maxValue, newCpuVal)
      };
    });

    setFin(prev => {
      const newHistory = [...prev.history, { timestamp, value: newFinVal, isAnomaly: isFinAnomaly, zScore: finZ }].slice(-WINDOW_SIZE);
      const totalAnomalies = newHistory.filter(d => d.isAnomaly).length;
      return {
        currentValue: newFinVal,
        history: newHistory,
        anomalyCount: totalAnomalies,
        avgValue: newHistory.reduce((a, b) => a + b.value, 0) / newHistory.length,
        maxValue: Math.max(prev.maxValue, newFinVal)
      };
    });

    // Handle Security Alerts
    if (newSecEvent && newSecEvent.severity === 'CRITICAL' && AnomalyDetector.canTriggerAlert('SECURITY')) {
      const alert: Alert = {
        id: `sec-${timestamp}`,
        metric: 'SECURITY',
        value: 0,
        timestamp,
        severity: 'HIGH',
        message: `ALERT: Critical security breach detected (${newSecEvent.type}) from ${newSecEvent.sourceIp} at ${new Date(timestamp).toLocaleTimeString()}`,
        suggestedSolution: AnomalyDetector.generateSolution('SECURITY', 'HIGH'),
        deliveryStatus: 'PENDING'
      };

      // Send notification for HIGH severity security alerts
      sendAlertNotification(alert).then(status => {
        setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, deliveryStatus: status } : a));
      });

      setAlerts(prev => [alert, ...prev].slice(0, 30));
      setActiveToasts(prev => [...prev, alert]);
      playBeep(880, 0.4);
    }

    if (newSecEvent) setSecurityEvents(prev => [newSecEvent, ...prev].slice(0, 50));
    setSystemLogs(prev => [newLog, ...prev].slice(0, 100));

    // Handle Metric Alerts with Cooldown
    if ((isCpuAnomaly || isFinAnomaly)) {
      if (isCpuAnomaly && AnomalyDetector.canTriggerAlert('CPU')) {
        const sev = AnomalyDetector.getSeverity(cpuZ, newCpuVal, MetricType.CPU);
        const alert: Alert = {
          id: `cpu-${timestamp}`,
          metric: 'CPU',
          value: newCpuVal,
          zScore: cpuZ,
          timestamp,
          severity: sev,
          message: `ALERT: High CPU usage detected (${newCpuVal.toFixed(1)}%) on system at ${new Date(timestamp).toLocaleTimeString()}`,
          suggestedSolution: sev === 'LOW' ? undefined : AnomalyDetector.generateSolution('CPU', sev, newCpuVal),
          deliveryStatus: sev === 'HIGH' ? 'PENDING' : undefined
        };

        // Send notification for HIGH severity CPU alerts
        if (sev === 'HIGH') {
          sendAlertNotification(alert).then(status => {
            setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, deliveryStatus: status } : a));
          });
        }

        setAlerts(prev => [alert, ...prev].slice(0, 5));
        setActiveToasts(prev => [...prev, alert]);
        if (sev === 'HIGH') playBeep(660, 0.3);
      }

      if (isFinAnomaly && AnomalyDetector.canTriggerAlert('FINANCIAL')) {
        const sev = AnomalyDetector.getSeverity(finZ, newFinVal, MetricType.FINANCIAL);
        const alert: Alert = {
          id: `fin-${timestamp}`,
          metric: 'FINANCIAL',
          value: newFinVal,
          zScore: finZ,
          timestamp,
          severity: sev,
          message: `ALERT: High financial anomaly detected (${newFinVal.toFixed(2)}) on system at ${new Date(timestamp).toLocaleTimeString()}`,
          suggestedSolution: AnomalyDetector.generateSolution('FINANCIAL', sev),
          deliveryStatus: sev === 'HIGH' ? 'PENDING' : undefined
        };

        // Send notification for HIGH severity financial alerts
        if (sev === 'HIGH') {
          sendAlertNotification(alert).then(status => {
            setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, deliveryStatus: status } : a));
          });
        }

        setAlerts(prev => [alert, ...prev].slice(0, 5));
        setActiveToasts(prev => [...prev, alert]);
        if (sev === 'HIGH') playBeep(550, 0.3);
      }
    }
  }, [isPaused, isMuted, playBeep]);

  useEffect(() => {
    const interval = setInterval(updateMetrics, UPDATE_INTERVAL);
    return () => clearInterval(interval);
  }, [updateMetrics]);

  return (
    <div className="flex bg-[#020617] min-h-screen text-slate-200">
      <Sidebar currentView={view} onViewChange={handleViewChange} />
      
      {/* Toast Portal */}
      <div className="fixed top-0 right-0 z-[100] flex flex-col gap-2 p-4 mt-16 pointer-events-none">
        {activeToasts.slice(-3).map(toast => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastNotification 
              alert={toast} 
              onClose={(id) => setActiveToasts(prev => prev.filter(t => t.id !== id))} 
            />
          </div>
        ))}
      </div>

      <main className="flex-grow flex flex-col min-w-0">
        <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Sentinel System Console</h2>
            <div className="h-3 w-px bg-slate-800"></div>
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">{view}</p>
          </div>

          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 text-slate-400 hover:text-white transition-colors"
              title={isMuted ? "Unmute Alerts" : "Mute Alerts"}
            >
              <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'}`}></i>
            </button>
            <button 
              onClick={() => setIsPaused(!isPaused)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black transition-all border ${
                isPaused 
                ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' 
                : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <i className={`fa-solid ${isPaused ? 'fa-play' : 'fa-pause'}`}></i>
              {isPaused ? 'RESUME STREAM' : 'PAUSE ENGINE'}
            </button>
            <div className="w-px h-6 bg-slate-800"></div>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="text-[10px] font-bold text-slate-500 uppercase">Live Connectivity</span>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-[1600px] mx-auto w-full space-y-8">
          <SummaryStats cpu={cpu} fin={fin} />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 space-y-8">
              {(view === 'OVERVIEW' || view === 'INFRASTRUCTURE') && (
                <div id="cpu-chart" className="scroll-mt-24">
                  <AnomalyChart 
                    id="cpu-utilization"
                    title="Compute Node Alpha: CPU Utilization"
                    type={MetricType.CPU}
                    data={cpu.history}
                    color="#06b6d4"
                  />
                </div>
              )}

              {(view === 'OVERVIEW' || view === 'MARKETS') && (
                <div id="fin-chart" className="scroll-mt-24">
                  <AnomalyChart 
                    id="financial-index"
                    title="Global Automatic Anomaly Detection System Index: Financial Value"
                    type={MetricType.FINANCIAL}
                    data={fin.history}
                    color="#10b981"
                  />
                </div>
              )}

              {(view === 'OVERVIEW' || view === 'SECURITY') && (
                <div id="security-section" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 scroll-mt-24">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    Security Center: Real-time Threat Analysis
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {securityEvents.length === 0 ? (
                      <p className="text-xs text-slate-500 italic py-10 text-center">No security events logged in current session.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-[10px] text-left">
                          <thead>
                            <tr className="border-b border-slate-800 text-slate-500 uppercase">
                              <th className="pb-3 px-2">Timestamp</th>
                              <th className="pb-3 px-2">Event Type</th>
                              <th className="pb-3 px-2">Severity</th>
                              <th className="pb-3 px-2">Source IP</th>
                              <th className="pb-3 px-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {securityEvents.map(event => (
                              <tr key={event.id} className="hover:bg-slate-800/20 transition-colors">
                                <td className="py-3 px-2 font-mono text-slate-400">{new Date(event.timestamp).toLocaleTimeString()}</td>
                                <td className="py-3 px-2 font-bold">{event.type}</td>
                                <td className="py-3 px-2">
                                  <span className={`px-2 py-0.5 rounded ${
                                    event.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-500' : 
                                    event.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-700 text-slate-300'
                                  }`}>
                                    {event.severity}
                                  </span>
                                </td>
                                <td className="py-3 px-2 font-mono text-indigo-400">{event.sourceIp}</td>
                                <td className="py-3 px-2">
                                  <span className={`px-2 py-0.5 rounded-full border border-current text-[8px] font-black ${
                                    event.status === 'BLOCKED' ? 'text-emerald-500 bg-emerald-500/5' : 'text-amber-500 bg-amber-500/5'
                                  }`}>
                                    {event.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {(view === 'OVERVIEW' || view === 'LOGS') && (
                <div id="logs-section" className="bg-slate-950 border border-slate-800 rounded-2xl p-6 scroll-mt-24 h-[500px] flex flex-col">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-3">
                    <i className="fa-solid fa-terminal text-indigo-500"></i>
                    System Log Stream
                  </h3>
                  <div className="flex-grow overflow-y-auto font-mono text-[10px] space-y-1 custom-scrollbar">
                    {systemLogs.map(log => (
                      <div key={log.id} className="flex gap-4 opacity-80 hover:opacity-100 py-0.5 border-b border-white/5">
                        <span className="text-slate-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className={`font-bold w-12 ${
                          log.level === 'ERROR' ? 'text-red-500' : log.level === 'WARN' ? 'text-amber-500' : 'text-indigo-400'
                        }`}>{log.level}</span>
                        <span className="text-slate-500 w-24">[{log.module}]</span>
                        <span className="text-slate-300">{log.message}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {view === 'SETTINGS' && (
                <div id="settings-section" className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 scroll-mt-24">
                  <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                    <i className="fa-solid fa-gear text-indigo-500"></i>
                    Settings
                  </h3>

                </div>
              )}
            </div>

            <div className="space-y-8 flex flex-col h-full">
              <div className="flex-grow min-h-[500px]">
                 <AlertHistory alerts={alerts} />
              </div>
            </div>
          </div>

          {/* Solutions Section */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
              <i className="fa-solid fa-wrench text-amber-500"></i>
              Active Solutions
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {alerts.filter(alert => alert.suggestedSolution && (alert.severity === 'MEDIUM' || alert.severity === 'HIGH')).length === 0 ? (
                <div className="col-span-full text-center py-8 text-slate-500">
                  <i className="fa-solid fa-check-circle text-3xl mb-2"></i>
                  <p className="text-sm">No active solutions required</p>
                </div>
              ) : (
                alerts.filter(alert => alert.suggestedSolution && (alert.severity === 'MEDIUM' || alert.severity === 'HIGH')).map(alert => (
                  <div key={alert.id} className="bg-slate-800/50 border border-slate-700/50 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                          alert.severity === 'HIGH' ? 'bg-red-500/20 text-red-500' :
                          'bg-amber-500/20 text-amber-500'
                        }`}>
                          {alert.severity}
                        </span>
                        <span className="text-[9px] text-slate-400 uppercase font-bold">{alert.metric}</span>
                      </div>
                      <span className="text-[8px] text-slate-500 font-mono">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 font-medium mb-3 line-clamp-2">
                      {alert.message}
                    </p>
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <i className="fa-solid fa-wrench text-amber-500 text-[10px]"></i>
                        <span className="text-[10px] font-bold text-amber-400 uppercase">Solution</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-tight">
                        {alert.suggestedSolution}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
