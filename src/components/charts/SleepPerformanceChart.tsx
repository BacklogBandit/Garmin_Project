import React from 'react';
import { ResponsiveContainer, ComposedChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Line } from 'recharts';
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
          <Tooltip content={<CustomChartTooltip />} />
          <Bar 
            yAxisId="score" 
            name="Sleep Duration" 
            dataKey="sleepDuration" 
            fill={COLORS.blue} 
            opacity={0.2} 
            radius={[4, 4, 0, 0]} 
          />
          <Line 
            yAxisId="score" 
            name="Sleep Score" 
            type="monotone" 
            dataKey="sleepScore" 
            stroke={COLORS.blue} 
            strokeWidth={4} 
            dot={{ r: 5 }} 
            label={showHabits ? <BeerMugLabel data={data} offset={40} /> : undefined}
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
