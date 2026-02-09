
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { DataPoint, MetricType } from '../types';

// Registering components globally for ChartJS
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface AnomalyChartProps {
  title: string;
  data: DataPoint[];
  type: MetricType;
  color: string;
  id: string;
}

const AnomalyChart: React.FC<AnomalyChartProps> = ({ title, data, type, color, id }) => {
  const chartData = {
    labels: data.map(d => new Date(d.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })),
    datasets: [
      {
        label: title,
        data: data.map(d => d.value),
        borderColor: color,
        borderWidth: 1.5,
        pointRadius: 0,
        pointHitRadius: 10,
        tension: 0.3,
        fill: false,
      },
      {
        label: 'Anomalies',
        data: data.map(d => (d.isAnomaly ? d.value : null)),
        borderColor: '#ef4444',
        backgroundColor: '#ef4444',
        pointRadius: 4,
        pointHoverRadius: 6,
        showLine: false,
      }
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 500,
    },
    scales: {
      x: {
        type: 'category', // Explicitly set to 'category' scale
        grid: {
          display: false,
        },
        ticks: {
          color: '#475569',
          font: { size: 10 },
          maxRotation: 0,
          autoSkip: true,
          maxTicksLimit: 8
        },
      },
      y: {
        type: 'linear', // Explicitly set to 'linear' scale
        min: type === MetricType.CPU ? 0 : undefined,
        max: type === MetricType.CPU ? 100 : undefined,
        grid: {
          color: 'rgba(30, 41, 59, 0.5)',
        },
        ticks: {
          color: '#475569',
          font: { size: 10 },
          callback: (value) => type === MetricType.FINANCIAL ? `₹${Number(value).toLocaleString()}` : `${value}%`
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(2, 6, 23, 0.95)',
        titleColor: '#94a3b8',
        bodyColor: '#f1f5f9',
        borderColor: 'rgba(30, 41, 59, 0.8)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context) => {
            const dataPoint = data[context.dataIndex];
            let label = ` Value: ${context.parsed.y.toFixed(2)}`;
            if (dataPoint?.isAnomaly) label += ' [CRITICAL ANOMALY]';
            return label;
          }
        }
      }
    },
  };

  return (
    <div id={id} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col h-[400px] transition-all hover:border-slate-700/50">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }}></span>
            {title}
          </h3>
        </div>
        <div className="flex gap-4 p-1.5 bg-slate-950/50 rounded-lg border border-slate-800">
           <div className="flex items-center gap-2 px-2">
             <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
             <span className="text-[9px] font-bold text-slate-500 uppercase">Detection Active</span>
           </div>
        </div>
      </div>
      
      <div className="flex-grow">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default AnomalyChart;
