import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Legend } from 'recharts';
import { ActivityStacked } from '../../../shared/types';
import { COLORS } from '../../constants';
import { CustomChartTooltip } from '../UIComponents';

interface ActivityStackedChartProps {
  data: ActivityStacked[];
  height?: string | number;
}

export default function ActivityStackedChart({ data, height = '100%' }: ActivityStackedChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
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
            unit="m" 
          />
          <Tooltip content={<CustomChartTooltip />} />
          <Bar dataKey="Running" stackId="a" fill={COLORS.blue} radius={[0, 0, 0, 0]} />
          <Bar dataKey="Cycling" stackId="a" fill={COLORS.cycling} radius={[0, 0, 0, 0]} />
          <Bar dataKey="Gym" stackId="a" fill={COLORS.gym} radius={[0, 0, 0, 0]} />
          <Bar dataKey="Swimming" stackId="a" fill={COLORS.swimming} radius={[0, 0, 0, 0]} />
          <Bar dataKey="Walking" stackId="a" fill={COLORS.walking} radius={[4, 4, 0, 0]} />
          <Legend iconType="circle" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
