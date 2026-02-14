import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, AlertSeverity } from '../types';

interface IncidentLocationState {
  alert?: Alert;
}

// Helper functions
const getMetricLabel = (metric: Alert['metric']) => {
  if (metric === 'FINANCIAL') return 'Stock';
  if (metric === 'CPU') return 'CPU';
  return 'Security';
};

const getMetricIcon = (metric: Alert['metric']) => {
  if (metric === 'FINANCIAL') return 'fa-chart-line';
  if (metric === 'CPU') return 'fa-microchip';
  return 'fa-shield-halved';
};

const getMetricColor = (metric: Alert['metric']) => {
  if (metric === 'FINANCIAL') return { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', icon: 'text-emerald-400' };
  if (metric === 'CPU') return { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', icon: 'text-cyan-400' };
  return { bg: 'bg-red-500/10', border: 'border-red-500/20', icon: 'text-red-400' };
};

const getSeverityConfig = (severity: AlertSeverity) => {
  if (severity === 'HIGH') return { label: 'CRITICAL', bg: 'bg-red-500/10', border: 'border-red-500/20', text: 'text-red-400', dot: 'bg-red-500' };
  if (severity === 'MEDIUM') return { label: 'HIGH', bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', dot: 'bg-amber-500' };
  return { label: 'LOW', bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-500' };
};

const getDeliveryStatusConfig = (status: Alert['deliveryStatus']) => {
  if (status === 'SENT') return { label: 'Delivered', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  if (status === 'FAILED' || status === 'ERROR') return { label: 'Failed', color: 'text-red-400', bg: 'bg-red-500/10' };
  if (status === 'PENDING') return { label: 'Pending', color: 'text-amber-400', bg: 'bg-amber-500/10' };
  return { label: status || 'Simulated', color: 'text-slate-400', bg: 'bg-slate-500/10' };
};

const getExplanation = (alert: Alert) => {
  if (alert.metric === 'CPU') {
    return 'CPU usage deviated sharply from baseline, likely due to resource-heavy processes or sudden workload spikes.';
  }
  if (alert.metric === 'FINANCIAL') {
    return 'Stock movement exceeded expected statistical range, indicating unusual market volatility or a news-driven spike.';
  }
  return 'Security event patterns crossed anomaly thresholds and triggered a high-risk incident flag.';
};

const getRecommendedSolution = (alert: Alert) => {
  if (alert.metric === 'CPU' && alert.severity === 'HIGH') {
    return 'Check running processes, restart overloaded services, monitor memory usage.';
  }
  if (alert.metric === 'FINANCIAL' && alert.severity === 'HIGH') {
    return 'Pause trading temporarily, analyze volatility spike, verify market news.';
  }
  return alert.suggestedSolution ?? 'Continue monitoring, validate data integrity, and escalate if anomaly persists.';
};

const IncidentDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [alert, setAlert] = useState<Alert | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const loadAlert = () => {
      try {
        // First try to get from location state
        const locationState = window.history.state?.usr as IncidentLocationState | undefined;
        const stateAlert = locationState?.alert;

        if (stateAlert) {
          setAlert(stateAlert);
          setLoading(false);
          return;
        }

        // Then try localStorage
        const stored = localStorage.getItem('sentinel_alerts');
        if (stored) {
          const parsed = JSON.parse(stored);
          const alerts = Array.isArray(parsed) ? parsed : [];
          const found = alerts.find((a: Alert) => a.id === id);
          if (found) {
            setAlert(found);
            setLoading(false);
            return;
          }
        }

        setError('Alert not found');
      } catch (err) {
        setError('Failed to load incident data');
      } finally {
        setLoading(false);
      }
    };

    loadAlert();
  }, [id]);

  const handleCopyDetails = async () => {
    if (!alert) return;
    
    const details = `Incident Details
----------------
ID: ${alert.id}
Title: ${alert.message}
Metric: ${getMetricLabel(alert.metric)}
Severity: ${alert.severity}
Value: ${alert.value}
Z-Score: ${alert.zScore?.toFixed(2) || 'N/A'}
Timestamp: ${new Date(alert.timestamp).toLocaleString()}
Delivery Status: ${alert.deliveryStatus || 'N/A'}

Explanation: ${getExplanation(alert)}

Recommended Solution: ${getRecommendedSolution(alert)}`;

    try {
      await navigator.clipboard.writeText(details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleAction = async (action: string) => {
    setActionLoading(action);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    setActionLoading(null);
    
    if (action === 'resolve') {
      navigate('/dashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header skeleton */}
          <div className="flex items-center justify-between">
            <div className="h-8 w-48 bg-slate-800 rounded animate-pulse"></div>
            <div className="h-10 w-36 bg-slate-800 rounded animate-pulse"></div>
          </div>

          {/* Main card skeleton */}
          <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-6 md:p-8 space-y-4">
            <div className="h-6 w-64 bg-slate-800 rounded animate-pulse"></div>
            <div className="grid grid-cols-2 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-slate-800/50 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !alert) {
    return (
      <div className="min-h-screen bg-[#020617] text-slate-200 flex items-center justify-center p-6">
        <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900/50 p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
            <i className="fa-solid fa-triangle-exclamation text-2xl text-red-400"></i>
          </div>
          <h1 className="text-xl font-bold text-white mb-3">No incident data available</h1>
          <p className="text-slate-400 text-sm mb-6">
            {error || `We could not load incident #${id}. Open it again from Alert History.`}
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const metricConfig = getMetricColor(alert.metric);
  const severityConfig = getSeverityConfig(alert.severity);
  const deliveryConfig = getDeliveryStatusConfig(alert.deliveryStatus);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 transition-colors"
            >
              <i className="fa-solid fa-arrow-left"></i>
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-white">Incident Details</h1>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleAction('acknowledge')}
              disabled={actionLoading !== null}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {actionLoading === 'acknowledge' ? (
                <i className="fa-solid fa-circle-notch fa-spin text-xs"></i>
              ) : (
                <i className="fa-solid fa-check text-xs"></i>
              )}
              Acknowledge
            </button>
            <button
              onClick={() => handleAction('resolve')}
              disabled={actionLoading !== null}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {actionLoading === 'resolve' ? (
                <i className="fa-solid fa-circle-notch fa-spin text-xs"></i>
              ) : (
                <i className="fa-solid fa-check-circle text-xs"></i>
              )}
              Resolve
            </button>
            <button
              onClick={handleCopyDetails}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <i className={`fa-solid ${copied ? 'fa-check' : 'fa-copy'} text-xs`}></i>
              {copied ? 'Copied!' : 'Copy Details'}
            </button>
          </div>
        </div>

        {/* Main Info Card */}
        <div className="rounded-2xl border border-slate-700 bg-slate-900/50 p-6 md:p-8 space-y-6">
          {/* Title and Badges */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {/* Metric Icon */}
                <div className={`w-10 h-10 rounded-xl ${metricConfig.bg} border ${metricConfig.border} flex items-center justify-center`}>
                  <i className={`fa-solid ${getMetricIcon(alert.metric)} ${metricConfig.icon}`}></i>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">Alert Title</p>
                  <h2 className="text-lg md:text-xl font-semibold text-white">{alert.message}</h2>
                </div>
              </div>
            </div>
            
            {/* Badges */}
            <div className="flex flex-wrap gap-2">
              {/* Severity Badge */}
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${severityConfig.bg} ${severityConfig.border} ${severityConfig.text} flex items-center gap-2`}>
                <span className={`w-1.5 h-1.5 rounded-full ${severityConfig.dot} ${alert.severity === 'HIGH' ? 'animate-pulse' : ''}`}></span>
                {severityConfig.label}
              </span>
              
              {/* Delivery Status Badge */}
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${deliveryConfig.bg} ${deliveryConfig.color} border-current/20`}>
                {deliveryConfig.label}
              </span>
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Metric Type</p>
              <p className="text-white font-semibold">{getMetricLabel(alert.metric)}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Severity</p>
              <p className={`font-semibold ${severityConfig.text}`}>{alert.severity}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 col-span-2 sm:col-span-1">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Z-Score</p>
              <p className="text-white font-semibold">{alert.zScore !== undefined ? alert.zScore.toFixed(2) : 'N/A'}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Current Value</p>
              <p className="text-white font-semibold">
                {alert.metric === 'FINANCIAL' ? '₹' : ''}
                {alert.value.toLocaleString()}
                {alert.metric === 'CPU' ? '%' : ''}
              </p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50 col-span-2 sm:col-span-1">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 mb-1">Detected At</p>
              <p className="text-white font-semibold text-sm">{new Date(alert.timestamp).toLocaleString()}</p>
            </div>
          </div>

          {/* ID */}
          <div className="pt-4 border-t border-slate-700/50">
            <p className="text-xs text-slate-500">
              <span className="uppercase tracking-widest">Incident ID:</span> {alert.id}
            </p>
          </div>
        </div>

        {/* Timeline Mini Card */}
        <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-4">
            <i className="fa-solid fa-clock-rotate-left mr-2"></i>
            Timeline
          </h3>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
                <div>
                  <p className="text-xs text-slate-400">Anomaly Detected</p>
                  <p className="text-sm text-white font-medium">{new Date(alert.timestamp).toLocaleString()}</p>
                </div>
              </div>
            </div>
            <div className="w-8 h-px bg-slate-700"></div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                <div>
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="text-sm text-white font-medium">{alert.deliveryStatus === 'SENT' ? 'Alert Sent' : 'Pending'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Why Anomaly Happened */}
        <div className="rounded-2xl border border-slate-700 bg-slate-900/40 p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-300 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-circle-question text-indigo-400"></i>
            Why anomaly happened
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed">{getExplanation(alert)}</p>
        </div>

        {/* Recommended Solution */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest text-amber-300 mb-3 flex items-center gap-2">
            <i className="fa-solid fa-lightbulb"></i>
            Recommended solution
          </h3>
          <p className="text-amber-100 text-sm leading-relaxed">{getRecommendedSolution(alert)}</p>
        </div>

        {/* Footer Navigation */}
        <div className="pt-4 pb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-slate-400 hover:text-white text-sm font-medium transition-colors flex items-center gap-2"
          >
            <i className="fa-solid fa-arrow-left"></i>
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default IncidentDetails;
