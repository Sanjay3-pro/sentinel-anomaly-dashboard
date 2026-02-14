import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../types';

interface AlertHistoryProps {
  alerts: Alert[];
}

const AlertHistory: React.FC<AlertHistoryProps> = ({ alerts }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const recentAlerts = [...alerts].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [recentAlerts.length]);

  const severityMeta = {
    HIGH: { border: 'border-red-500/40', bg: 'bg-red-500/10', tag: 'bg-red-500 text-white' },
    MEDIUM: { border: 'border-orange-500/40', bg: 'bg-orange-500/10', tag: 'bg-orange-500 text-white' },
    LOW: { border: 'border-yellow-500/40', bg: 'bg-yellow-500/10', tag: 'bg-yellow-500 text-black' }
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700 rounded-2xl flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800/60 flex justify-between items-center">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-slate-400 flex items-center gap-2">
          <i className="fa-solid fa-bell text-amber-500"></i>
          Incident Response Log
        </h3>
        <span className="bg-slate-700 px-2 py-0.5 rounded text-[10px] text-slate-300">
          Last 5 Detected
        </span>
      </div>

      <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {recentAlerts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 py-10 opacity-50">
            <i className="fa-solid fa-shield-check text-5xl mb-4"></i>
            <p className="text-xs font-bold uppercase tracking-widest">System Perimeter Secure</p>
          </div>
        ) : (
          recentAlerts.map((alert) => {
            const meta = severityMeta[alert.severity];
            return (
              <div
                key={alert.id}
                className={`p-3 rounded-xl border flex flex-col gap-1 transition-all animate-in slide-in-from-right-4 duration-300 ${meta.bg} ${meta.border}`}
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${meta.tag}`}>
                      {alert.severity}
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-tighter ${
                      alert.metric === 'CPU' ? 'text-cyan-400' : alert.metric === 'SECURITY' ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                      {alert.metric} INFRA
                    </span>
                  </div>
                  <span className="text-[9px] text-slate-500 mono font-bold">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <p className="text-[11px] font-semibold text-slate-100 mt-1 line-clamp-2">
                  {alert.message}
                </p>

                {alert.suggestedSolution && (alert.severity === 'MEDIUM' || alert.severity === 'HIGH') && (
                  <div className="mt-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-1">
                      <i className="fa-solid fa-wrench text-amber-500 text-[8px]"></i>
                      <span className="text-[9px] font-bold text-amber-400 uppercase">Suggested Fix</span>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-tight">
                      {alert.suggestedSolution}
                    </p>
                  </div>
                )}

                <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/5">
                  <span className="text-[9px] text-slate-500 uppercase font-black">
                    Value: <span className="text-slate-300 font-mono">
                      {alert.metric === 'FINANCIAL' ? '\u20B9' : ''}{alert.value.toLocaleString()}
                      {alert.metric === 'CPU' ? '%' : ''}
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/incident/${alert.id}`, { state: { alert } })}
                      className="text-[9px] font-bold uppercase tracking-wide text-indigo-300 hover:text-indigo-200 transition-colors"
                    >
                      View Details
                    </button>
                    {alert.deliveryStatus && (
                      <span className={`text-[8px] font-black px-1 py-0.5 rounded uppercase ${
                        alert.deliveryStatus === 'SENT' ? 'bg-emerald-500/20 text-emerald-400' :
                        alert.deliveryStatus === 'FAILED' ? 'bg-red-500/20 text-red-400' :
                        alert.deliveryStatus === 'ERROR' ? 'bg-red-500/20 text-red-400' :
                        alert.deliveryStatus === 'SIMULATED' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-amber-500/20 text-amber-400'
                      }`}>
                        {alert.deliveryStatus}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AlertHistory;
