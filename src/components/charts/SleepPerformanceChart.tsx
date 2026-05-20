import React from 'react';
import { ResponsiveContainer, ComposedChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Line, Area } from 'recharts';
import { WellnessData } from '../../../shared/types';
import { COLORS } from '../../constants';
import { CustomChartTooltip, BeerMugLabel } from '../UIComponents';

interface SleepPerformanceChartProps {
  data: WellnessData[];
  showHabits?: boolean;
  showRHR?: boolean;
  showHRV?: boolean;
  height?: string | number;
}

export default function SleepPerformanceChart({
  data,
  showHabits = false,
  showRHR = false,
  showHRV = false,
  height = '100%'
}: SleepPerformanceChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
          <XAxis 
            dataKey="day" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700 }} 
          />
          <YAxis 
            yAxisId="score" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700 }} 
          />
          <YAxis 
            yAxisId="hr" 
            orientation="right" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fontWeight: 700 }} 
            unit="h"
          />
          <defs>
            <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS.blue} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={COLORS.blue} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Tooltip content={<CustomChartTooltip />} />
          <Area 
            yAxisId="score" 
            name="Sleep Score" 
            type="monotone" 
            dataKey="sleepScore" 
            stroke={COLORS.blue} 
            strokeWidth={4} 
            fillOpacity={1} 
            fill="url(#colorScore)"
            dot={{ r: 5, fill: COLORS.blue, strokeWidth: 2, stroke: '#fff' }}
          />
          
          {showRHR && (
            <Line 
              yAxisId="hr" 
              name="Resting HR" 
              type="monotone" 
              dataKey="rhr" 
              stroke={COLORS.rose} 
              strokeWidth={3} 
              dot={false} 
              strokeDasharray="5 5" 
            />
          )}
          {showHRV && (
            <Line 
              yAxisId="hr" 
              name="HRV" 
              type="monotone" 
              dataKey="hrv" 
              stroke={COLORS.purple} 
              strokeWidth={3} 
              dot={false} 
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
