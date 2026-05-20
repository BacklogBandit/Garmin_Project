import React from 'react';
import { ResponsiveContainer, BarChart, XAxis, YAxis, Tooltip, Bar, LabelList } from 'recharts';
import { COLORS } from '../../constants';
import { CustomChartTooltip } from '../UIComponents';

interface ActivityMixChartProps {
  activityCounts: any[];
  height?: string | number;
}

export default function ActivityMixChart({ activityCounts, height = '100%' }: ActivityMixChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={activityCounts} layout="vertical" margin={{ left: 0, right: 40, top: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis 
            dataKey="type" 
            type="category" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            width={70} 
            tick={{ fontSize: 9, fontWeight: 700 }} 
          />
          <Tooltip cursor={{ fill: 'transparent' }} content={<CustomChartTooltip />} />
          <Bar dataKey="count" fill={COLORS.gym} radius={[0, 4, 4, 0]} barSize={16}>
            <LabelList dataKey="count" position="right" style={{ fill: COLORS.text, fontSize: '10px', fontWeight: '900' }} offset={8} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
