import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardView } from '../types';

interface SidebarProps {
  currentView: DashboardView;
  onViewChange: (view: DashboardView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'OVERVIEW', label: 'Overview', icon: 'fa-chart-line' },
    { id: 'INFRASTRUCTURE', label: 'Infrastructure', icon: 'fa-server' },
    { id: 'MARKETS', label: 'Markets', icon: 'fa-chart-bar' },
    { id: 'SECURITY', label: 'Security', icon: 'fa-shield-alt' },
    { id: 'LOGS', label: 'Logs', icon: 'fa-terminal' },
    { id: 'SETTINGS', label: 'Settings', icon: 'fa-cog' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    navigate('/login');
  };

  return (
    <aside className="w-52 bg-slate-950/80 backdrop-blur-md border-r border-slate-800 flex flex-col">
      <div className="p-4 border-b border-slate-800">
        <h1 className="text-base font-bold text-slate-200">Sentinel</h1>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">Anomaly Detection</p>
      </div>

      <nav className="flex-1 p-3">
        <ul className="space-y-1">
          {menuItems.map(item => (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id as DashboardView)}
                className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left transition-all ${
                  currentView === item.id
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <i className={`fa-solid ${item.icon} w-4`}></i>
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-slate-400 hover:text-white hover:bg-red-600/20 transition-all"
        >
          <i className="fa-solid fa-sign-out-alt w-5"></i>
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
