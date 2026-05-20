import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, ReferenceLine } from 'recharts';
import { COLORS, formatTickTime } from '../../constants';

interface SleepConsistencyChartProps {
  data: any[];
  avgBedtime?: number;
  avgWakeTime?: number;
  avgConsistency?: any;
  height?: string | number;
  showAverages?: boolean;
}

export default function SleepConsistencyChart({
  data,
  avgBedtime,
  avgWakeTime,
  height = '100%',
  showAverages = false
}: SleepConsistencyChartProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: showAverages ? 100 : 10, left: 0, bottom: 0 }}>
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
            domain={[33, 21]} // 9 PM at top, 9 AM at bottom
            ticks={[21, 23, 25, 27, 29, 31, 33]}
            tickFormatter={formatTickTime}
          />
          <Tooltip 
            content={({ active, payload, label }: any) => {
              if (active && payload && payload.length) {
                const dayData = payload[0].payload;
                return (
                  <div className="p-4 rounded-2xl border shadow-2xl bg-white border-slate-200 text-slate-900 z-50">
                    <p className="text-[10px] font-black uppercase text-slate-400 mb-2">{label} - {dayData.date}</p>
                    <div className="space-y-4">
                       <div className="flex items-center gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase">Bedtime</p>
                             <p className="text-sm font-black text-slate-900">{dayData.bedtimeStr}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-3">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                          <div>
                             <p className="text-[10px] font-black text-slate-400 uppercase">Wake Time</p>
                             <p className="text-sm font-black text-slate-900">{dayData.wakeTimeStr}</p>
                          </div>
                       </div>
                    </div>
                  </div>
                );
              }
              return null;
            }} 
          />
          <Bar 
            dataKey="range" 
            fill={COLORS.blue}
            radius={[8, 8, 8, 8]} 
            barSize={showAverages ? 40 : 20}
            name="Sleep Times"
          />
          {showAverages && avgBedtime && (
            <ReferenceLine y={avgBedtime} stroke="#000" strokeWidth={2} label={{ position: 'right', value: 'Avg Bedtime', fill: '#000', fontSize: 10, fontWeight: 900, offset: 10 }} />
          )}
          {showAverages && avgWakeTime && (
            <ReferenceLine y={avgWakeTime} stroke="#000" strokeWidth={2} strokeDasharray="3 3" label={{ position: 'right', value: 'Avg Wake', fill: '#64748b', fontSize: 10, fontWeight: 900, offset: 10 }} />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
