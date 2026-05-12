import React from 'react';
import { ResponsiveContainer, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, Area } from 'recharts';
import { SleepDayComparison } from '../../../shared/types';
import { COLORS } from '../../constants';
import { CustomChartTooltip } from '../UIComponents';

interface SleepComparisonChartProps {
  data: SleepDayComparison[];
  comparisonBaseline: string;
  comparisonCurrent: string;
  height?: string | number;
}

export default function SleepComparisonChart({
  data,
  comparisonBaseline,
  comparisonCurrent,
  height = '100%'
}: SleepComparisonChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="maroonGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.maroon} stopOpacity={0.8}/>
              <stop offset="95%" stopColor={COLORS.maroon} stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.brightRed} stopOpacity={0.9}/>
              <stop offset="95%" stopColor={COLORS.brightRed} stopOpacity={0.2}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
          <XAxis 
            dataKey="day" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700 }} 
          />
          <YAxis 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700 }} 
            domain={[0, 100]} 
          />
          <Tooltip content={<CustomChartTooltip />} />
          <Area 
            type="monotone" 
            dataKey={comparisonBaseline.toLowerCase()} 
            stroke={COLORS.maroon} 
            strokeWidth={3} 
            fill="url(#maroonGradient)" 
            name={`${comparisonBaseline} (Historical)`}
          />
          <Area 
            type="monotone" 
            dataKey={comparisonCurrent.toLowerCase()} 
            stroke={COLORS.brightRed} 
            strokeWidth={4} 
            fill="url(#redGradient)" 
            name={`${comparisonCurrent} (Current)`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
