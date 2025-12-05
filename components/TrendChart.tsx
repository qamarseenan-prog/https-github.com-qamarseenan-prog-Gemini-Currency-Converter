import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { TrendPoint } from '../types';

interface TrendChartProps {
  data: TrendPoint[];
  fromCode: string;
  toCode: string;
  isLoading: boolean;
}

const TrendChart: React.FC<TrendChartProps> = ({ data, fromCode, toCode, isLoading }) => {
  if (isLoading) {
    return (
      <div className="h-64 w-full bg-gray-100 rounded-lg animate-pulse flex items-center justify-center text-gray-400">
        Loading Chart Data...
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-64 w-full bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 border border-dashed border-gray-300">
        No trend data available
      </div>
    );
  }

  return (
    <div className="w-full h-64 mt-6">
      <h3 className="text-sm font-medium text-gray-500 mb-4">
        {fromCode} to {toCode} (Last 7 Days)
      </h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 10, fill: '#6b7280' }} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => {
              const date = new Date(value);
              return `${date.getMonth() + 1}/${date.getDate()}`;
            }}
          />
          <YAxis 
            domain={['auto', 'auto']} 
            tick={{ fontSize: 10, fill: '#6b7280' }} 
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            labelStyle={{ color: '#374151', fontWeight: 600, marginBottom: '0.25rem' }}
          />
          <Area 
            type="monotone" 
            dataKey="rate" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorRate)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;
