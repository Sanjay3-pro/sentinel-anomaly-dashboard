
import React from 'react';
import { DashboardView } from '../types';

interface SidebarProps {
  currentView: DashboardView;
  onViewChange: (view: DashboardView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: 'OVERVIEW', icon: 'fa-gauge-high', label: 'Overview' },
    { id: 'INFRASTRUCTURE', icon: 'fa-microchip', label: 'Infrastructure' },
    { id: 'MARKETS', icon: 'fa-chart-line', label: 'Markets' },
    { id: 'SECURITY', icon: 'fa-shield-halved', label: 'Security Center' },
    { id: 'LOGS', icon: 'fa-clock-rotate-left', label: 'System Logs' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800 bg-slate-900/40 backdrop-blur-xl h-screen sticky top-0 shrink-0">
      <div className="p-6 border-b border-slate-800 flex items-center gap-2">
        <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
          <i className="fa-solid fa-bolt-lightning text-xs"></i>
        </div>
        <span className="font-bold text-sm tracking-tight">AUTOMATIC ANOMALY DETECTION SYSTEM<span className="text-indigo-500">.ai</span></span>
      </div>
      
      <nav className="flex-grow p-4 space-y-2 mt-4">
        <p className="text-[10px] font-bold text-slate-500 uppercase px-3 mb-4 tracking-widest">Navigation</p>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id as DashboardView)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-semibold transition-all ${
              currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <i className={`fa-solid ${item.icon} w-5`}></i>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] font-bold">
               AD
            </div>
            <div className="flex-grow min-w-0">
              <p className="text-[11px] font-bold truncate">Admin Console</p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <p className="text-[9px] text-emerald-500 font-bold uppercase">Secure</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
