
import React, { useEffect, useState } from 'react';
import { Alert } from '../types';

interface ToastNotificationProps {
  alert: Alert;
  onClose: (id: string) => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({ alert, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Small delay to trigger animation
    const timer = setTimeout(() => setIsVisible(true), 10);
    
    // Auto-dismiss after 6 seconds
    const dismissTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onClose(alert.id), 500);
    }, 6000);

    return () => {
      clearTimeout(timer);
      clearTimeout(dismissTimer);
    };
  }, [alert.id, onClose]);

  const severityStyles = {
    HIGH: {
      bg: 'bg-red-500/10',
      border: 'border-red-500',
      icon: 'fa-triangle-exclamation',
      color: 'text-red-500'
    },
    MEDIUM: {
      bg: 'bg-orange-500/10',
      border: 'border-orange-500',
      icon: 'fa-circle-exclamation',
      color: 'text-orange-500'
    },
    LOW: {
      bg: 'bg-yellow-500/10',
      border: 'border-yellow-500',
      icon: 'fa-info-circle',
      color: 'text-yellow-500'
    }
  };

  const style = severityStyles[alert.severity];

  return (
    <div 
      className={`fixed top-20 right-8 z-[100] w-80 transform transition-all duration-500 ease-out flex flex-col gap-2 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className={`p-4 rounded-xl border backdrop-blur-xl shadow-2xl ${style.bg} ${style.border}`}>
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.bg} border ${style.border}/30`}>
              <i className={`fa-solid ${style.icon} ${style.color}`}></i>
            </div>
            <div>
              <p className={`text-[10px] font-black uppercase tracking-widest ${style.color}`}>
                {alert.severity} PRIORITY
              </p>
              <p className="text-[9px] text-slate-500 font-bold mono">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              setIsVisible(false);
              setTimeout(() => onClose(alert.id), 500);
            }}
            className="text-slate-500 hover:text-white transition-colors"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        
        <div className="mt-4">
          <p className="text-xs font-semibold text-white leading-relaxed">
            {alert.message}
          </p>
          {alert.suggestedSolution && (alert.severity === 'MEDIUM' || alert.severity === 'HIGH') && (
            <div className="mt-3 p-2 bg-slate-800/50 rounded border border-slate-700/50">
              <div className="flex items-center gap-2 mb-1">
                <i className="fa-solid fa-wrench text-amber-500 text-[10px]"></i>
                <span className="text-[9px] font-bold text-amber-400 uppercase">Suggested Fix</span>
              </div>
              <p className="text-[10px] text-slate-300 leading-tight">
                {alert.suggestedSolution}
              </p>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              METRIC: {alert.metric}
            </span>
            <span className={`text-xs font-mono font-bold ${style.color}`}>
              {alert.metric === 'FINANCIAL' ? '₹' : ''}{alert.value.toLocaleString()}
              {alert.metric === 'CPU' ? '%' : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToastNotification;
