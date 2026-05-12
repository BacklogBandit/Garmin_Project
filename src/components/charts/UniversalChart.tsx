import React from 'react';
import { 
  ResponsiveContainer, ComposedChart, PieChart, Pie, XAxis, YAxis, 
  Tooltip, Bar, Line, Area, Scatter, Legend, Cell, CartesianGrid
} from 'recharts';
import { COLORS, METRIC_KEY_MAP } from '../../constants';
import { CustomChartTooltip } from '../UIComponents';

interface UniversalChartProps {
  config: {
    chartType: string;
    primaryMetric: string;
    secondaryMetric?: string;
    overlayMode?: string;
    category?: string;
    xAxis: string;
  };
  data?: any[];
  height?: string | number;
}

export default function UniversalChart({ config, data = [], height = 300 }: UniversalChartProps) {
  // --- UI HARDENING: EMPTY DATA CHECK ---
  if (!data || data.length === 0) {
    return (
      <div style={{ height }} className="flex flex-col items-center justify-center bg-slate-50/50 rounded-3xl border border-dashed border-slate-200">
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Insufficient Metric Data</p>
        <p className="text-[9px] text-slate-300 font-bold mt-1">Ingestion Script pending for this period</p>
      </div>
    );
  }

  const isCircular = config.chartType === 'Donut' || config.chartType === 'Pie';
  const primaryKey = METRIC_KEY_MAP[config.primaryMetric] || 'steps';
  const secondaryKey = config.secondaryMetric ? (METRIC_KEY_MAP[config.secondaryMetric] || 'rhr') : undefined;

  // --- UI HARDENING: CIRCULAR DISTRIBUTION HANDLING ---
  if (isCircular) {
    // Attempt to extract distribution from real data if available, else fallback to category mapping
    let pieData = [];
    if (config.category === 'Activity Mix') {
      const counts: Record<string, number> = {};
      data.forEach(d => { if (d.activityType) counts[d.activityType] = (counts[d.activityType] || 0) + 1; });
      pieData = Object.entries(counts).map(([name, value]) => ({ name, value }));
    } else if (config.category === 'Sleep Stages' && data[0]?.sleepDuration) {
      const latest = data[data.length - 1];
      pieData = [
        { name: 'Deep', value: latest.sleepDuration * 0.2 },
        { name: 'Light', value: latest.sleepDuration * 0.55 },
        { name: 'REM', value: latest.sleepDuration * 0.25 }
      ];
    } else {
      // Static defaults for designer preview
      pieData = [
        { name: 'Metric A', value: 40 },
        { name: 'Metric B', value: 35 },
        { name: 'Metric C', value: 25 }
      ];
    }

    const PIE_COLORS = [COLORS.blue, COLORS.rose, COLORS.amber, COLORS.purple, COLORS.green];

    return (
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie 
              data={pieData}
              innerRadius={config.chartType === 'Donut' ? '60%' : '0%'}
              outerRadius="85%"
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
               {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
            </Pie>
            <Tooltip content={<CustomChartTooltip />} />
            <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.05em' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // --- UI HARDENING: DYNAMIC DOMAIN SCALING ---
  const getYDomain = (key: string) => {
    const vals = data.map(d => d[key]).filter(v => typeof v === 'number');
    if (vals.length === 0) return [0, 100];
    const max = Math.max(...vals);
    const min = Math.min(...vals);
    return [Math.min(0, min), max * 1.15]; // Always include 0 and add 15% headroom
  };

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
          <XAxis 
            dataKey="date" 
            stroke={COLORS.text} 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 9, fontWeight: 900, fill: COLORS.text }} 
            dy={10}
          />
          <YAxis 
            yAxisId="left" 
            domain={getYDomain(primaryKey)}
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 9, fontWeight: 900, fill: COLORS.text }} 
          />
          {secondaryKey && (
            <YAxis 
              yAxisId="right" 
              orientation="right" 
              domain={getYDomain(secondaryKey)}
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 9, fontWeight: 900, fill: COLORS.text }} 
            />
          )}
          <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }} />
          
          {config.chartType === 'Bar' && (
            <Bar yAxisId="left" dataKey={primaryKey} fill={COLORS.blue} radius={[6, 6, 0, 0]} barSize={24} />
          )}
          {config.chartType === 'Line' && (
            <Line yAxisId="left" type="monotone" dataKey={primaryKey} stroke={COLORS.blue} strokeWidth={4} dot={{ r: 4, fill: COLORS.blue, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, strokeWidth: 0 }} />
          )}
          {config.chartType === 'Area' && (
            <Area yAxisId="left" type="monotone" dataKey={primaryKey} fill={COLORS.blue} fillOpacity={0.15} stroke={COLORS.blue} strokeWidth={4} />
          )}

          {secondaryKey && config.overlayMode === 'Line' && (
            <Line yAxisId="right" type="monotone" dataKey={secondaryKey} stroke={COLORS.rose} strokeWidth={3} dot={{ r: 3, fill: COLORS.rose, strokeWidth: 2, stroke: '#fff' }} />
          )}
          {secondaryKey && config.overlayMode === 'Bar' && (
            <Bar yAxisId="right" dataKey={secondaryKey} fill={COLORS.rose} radius={[4, 4, 0, 0]} barSize={20} fillOpacity={0.6} />
          )}
          {secondaryKey && config.overlayMode === 'Scatter' && (
            <Scatter yAxisId="right" dataKey={secondaryKey} fill={COLORS.rose} />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
