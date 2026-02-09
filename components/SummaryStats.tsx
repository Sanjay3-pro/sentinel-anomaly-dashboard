
import React from 'react';
import { MetricState } from '../types';

interface SummaryStatsProps {
  cpu: MetricState;
  fin: MetricState;
}

const SummaryStats: React.FC<SummaryStatsProps> = ({ cpu, fin }) => {
  const getHealthStatus = (anomalies: number) => {
    if (anomalies === 0) return { label: 'HEALTHY', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    if (anomalies < 3) return { label: 'DEGRADED', color: 'text-amber-400', bg: 'bg-amber-500/10' };
    return { label: 'CRITICAL', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  const cpuHealth = getHealthStatus(cpu.anomalyCount);
  const finHealth = getHealthStatus(fin.anomalyCount);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Professional CPU Card */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-start gap-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <i className="fa-solid fa-microchip text-6xl text-cyan-500"></i>
        </div>
        
        <div className="w-14 h-14 shrink-0 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
          <i className="fa-solid fa-server text-xl text-cyan-400"></i>
        </div>

        <div className="flex-grow">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Compute Node Alpha</p>
              <h4 className="text-2xl font-bold tracking-tight text-white flex items-baseline gap-2">
                {cpu.currentValue.toFixed(1)}% <span className="text-xs font-normal text-slate-500">Utilization</span>
              </h4>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${cpuHealth.bg} ${cpuHealth.color} border-current/20`}>
              {cpuHealth.label}
            </span>
          </div>

          <div className="flex items-center gap-6 mt-4">
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Rolling Mean</p>
              <p className="text-sm font-semibold text-slate-300">{cpu.avgValue.toFixed(1)}%</p>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Peak Stress</p>
              <p className="text-sm font-semibold text-slate-300">{cpu.maxValue.toFixed(1)}%</p>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Anomalies</p>
              <p className={`text-sm font-semibold ${cpu.anomalyCount > 0 ? 'text-red-400' : 'text-slate-300'}`}>
                {cpu.anomalyCount} <span className="text-[10px] font-normal text-slate-500">/ 60s</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Professional Financial Card */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl flex items-start gap-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
          <i className="fa-solid fa-chart-line text-6xl text-emerald-500"></i>
        </div>

        <div className="w-14 h-14 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
          <i className="fa-solid fa-globe text-xl text-emerald-400"></i>
        </div>

        <div className="flex-grow">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">GSI Composite</p>
              <h4 className="text-2xl font-bold tracking-tight text-white flex items-baseline gap-2">
                ₹{fin.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                <span className="text-xs font-normal text-slate-500">INR</span>
              </h4>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${finHealth.bg} ${finHealth.color} border-current/20`}>
              {finHealth.label}
            </span>
          </div>

          <div className="flex items-center gap-6 mt-4">
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Market Mean</p>
              <p className="text-sm font-semibold text-slate-300">₹{Math.round(fin.avgValue).toLocaleString('en-IN')}</p>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Volatility</p>
              <p className="text-sm font-semibold text-slate-300">
                {(fin.anomalyCount * 1.5).toFixed(1)} <span className="text-[10px] font-normal text-slate-500">VIX</span>
              </p>
            </div>
            <div className="w-px h-8 bg-slate-800"></div>
            <div>
              <p className="text-[10px] font-bold text-slate-600 uppercase mb-0.5">Drift Index</p>
              <p className="text-sm font-semibold text-slate-300">
                {Math.abs((fin.currentValue - fin.avgValue) / fin.avgValue * 100).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryStats;
