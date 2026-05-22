import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, ComposedChart, CartesianGrid, XAxis, YAxis, 
  Tooltip, Bar, Line, Scatter, BarChart
} from 'recharts';
import { 
  Zap, TrendingUp, Sparkles, Heart, Moon, Activity, Clock, Footprints
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WellnessData, ActivityLog } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, CustomChartTooltip, CustomVerticalXAxisTick
} from '../../components/UIComponents';
import { mockWellnessData as allWellnessData, mockActivityLogs as allActivityLogs } from '../../mockData';

interface HomeDashboardProps {
  pinnedItems: string[];
  hiddenItems: string[];
  activeMenuId: number | null;
  setActiveMenuId: (id: number | null) => void;
  togglePin: (id: string) => void;
  handleEditSystemItem: (id: string) => void;
  monthlyStats: any;
  mockWellnessData: WellnessData[];
  showHabits: boolean;
  mockActivityStacked: any[];
  sleepConsistencyData: any[];
  activityCounts: any[];
  mockSleepComparison: any[];
  comparisonBaseline: string;
  comparisonCurrent: string;
  renderSavedCharts: (section: string) => React.ReactNode;
}

const ACTIVITY_COLORS: Record<string, string> = {
  Running: '#f43f5e',
  Cycling: '#f59e0b',
  Gym: '#8b5cf6',
  Walking: '#10b981',
  Cardio: '#06b6d4',
  Swimming: '#3b82f6'
};

export default function HomeDashboard({
  pinnedItems, hiddenItems, activeMenuId, setActiveMenuId, togglePin,
  handleEditSystemItem, monthlyStats, mockWellnessData, showHabits,
  mockActivityStacked, sleepConsistencyData, activityCounts,
  mockSleepComparison, comparisonBaseline, comparisonCurrent,
  renderSavedCharts
}: HomeDashboardProps) {
  
  const isPinned = (id: string) => pinnedItems.includes(id);
  const isHidden = (id: string) => hiddenItems.includes(id);

  // Timeframe calculation
  const days = mockWellnessData.length; // 7, 30, or 90
  const currentPeriod = mockWellnessData;
  const startIdx = Math.max(0, allWellnessData.length - 2 * days);
  const endIdx = allWellnessData.length - days;
  const previousPeriod = allWellnessData.slice(startIdx, endIdx);

  // --- KPI Card 1: Total Steps (Monthly window) ---
  const currentMonthData = allWellnessData.slice(-30);
  const previousMonthData = allWellnessData.slice(-60, -30);
  
  const currentMonthSteps = currentMonthData.reduce((acc, d) => acc + (d.totalSteps || 0), 0);
  const previousMonthSteps = previousMonthData.reduce((acc, d) => acc + (d.totalSteps || 0), 0);
  const stepsDiffPercent = previousMonthSteps > 0 
    ? ((currentMonthSteps - previousMonthSteps) / previousMonthSteps) * 100 
    : 0;

  // --- KPI Card 3: Intensity Minutes (Selected timeframe) ---
  const totalMod = currentPeriod.reduce((acc, d) => acc + (d.moderateIntensityMinutes || 0), 0);
  const totalVig = currentPeriod.reduce((acc, d) => acc + (d.vigorousIntensityMinutes || 0), 0);
  const totalIntensityAchieved = totalMod + totalVig;

  const latestGoal = currentPeriod[currentPeriod.length - 1]?.userIntensityMinutesGoal || 150;
  const scaledGoal = days === 7 ? latestGoal : days === 30 ? Math.round(latestGoal * 4.3) : Math.round(latestGoal * 13);
  const intensityProgress = scaledGoal > 0 ? Math.min(totalIntensityAchieved / scaledGoal, 1.5) : 0;

  // --- KPI Card 2: Cardiac Efficiency (Selected timeframe) ---
  const getAverage = (data: WellnessData[], key: keyof WellnessData) => {
    const valid = data.filter(d => d[key] !== null && d[key] !== undefined && typeof d[key] === 'number');
    if (valid.length === 0) return 0;
    return Math.round(valid.reduce((acc, d) => acc + (d[key] as number), 0) / valid.length);
  };

  const hrMetricsList = [
    { label: 'Resting HR', key: 'restingHeartRate' as keyof WellnessData },
    { label: 'Max HR', key: 'maxHeartRate' as keyof WellnessData },
    { label: 'Min HR', key: 'minHeartRate' as keyof WellnessData },
    { label: 'Max Avg HR', key: 'maxAvgHeartRate' as keyof WellnessData },
    { label: 'Min Avg HR', key: 'minAvgHeartRate' as keyof WellnessData }
  ].map(m => {
    const avgCurrent = getAverage(currentPeriod, m.key);
    const avgPrevious = getAverage(previousPeriod, m.key);
    const pctChange = avgPrevious > 0 ? ((avgCurrent - avgPrevious) / avgPrevious) * 100 : 0;
    return {
      label: m.label,
      value: avgCurrent,
      pctChange,
      isIncrease: pctChange > 0,
      formattedChange: `${pctChange > 0 ? '+' : ''}${pctChange.toFixed(1)}%`
    };
  });

  // --- Graph 1: Sleep Performance Data ---
  const sleepChartData = useMemo(() => {
    if (days === 90) {
      // 3M: Aggregate weekly
      const weeks: any[] = [];
      for (let i = 0; i < currentPeriod.length; i += 7) {
        const slice = currentPeriod.slice(i, i + 7);
        if (slice.length === 0) continue;
        const validScores = slice.filter(d => d.overallScore !== null && d.overallScore !== undefined);
        const avgScore = validScores.length > 0 
          ? Math.round(validScores.reduce((acc, d) => acc + (d.overallScore || 0), 0) / validScores.length)
          : null;
        
        const totalDuration = slice.reduce((acc, d) => acc + (d.sleepDuration || 0), 0);
        const avgDuration = Number((totalDuration / slice.length).toFixed(1));
        
        const hasAlcohol = slice.some(d => d.alcoholConsumed === true);
        const weekNum = Math.floor(i / 7) + 1;
        
        const firstDate = new Date(slice[0].date);
        
        let displayX = `W${weekNum}`;
        if (days === 90) {
          // Explicit date labels for 3M view
          displayX = firstDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        } else {
          const lastDate = new Date(slice[slice.length - 1].date);
          const crossesMonth = firstDate.getMonth() !== lastDate.getMonth();
          if (crossesMonth) {
            const monthStr = lastDate.toLocaleDateString('en-US', { month: 'short' });
            displayX += ` (${monthStr})`;
          }
        }
        
        weeks.push({
          displayX,
          overallScore: avgScore,
          sleepDuration: avgDuration,
          alcoholConsumed: hasAlcohol,
          alcoholY: hasAlcohol && avgScore !== null ? avgScore + 6 : (hasAlcohol ? 25 : null)
        });
      }
      return weeks;
    } else {
      // 7D or 30D
      return currentPeriod.map(d => {
        const displayX = days === 7 
          ? d.dayOfWeek || '' 
          : new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        return {
          displayX,
          overallScore: d.overallScore,
          sleepDuration: d.sleepDuration || 0,
          alcoholConsumed: d.alcoholConsumed === true,
          alcoholY: d.alcoholConsumed === true && d.overallScore !== null ? d.overallScore + 6 : (d.alcoholConsumed === true ? 25 : null)
        };
      });
    }
  }, [currentPeriod, days]);

  const renderBeerMug = (props: any) => {
    const { cx, cy } = props;
    if (!cx || !cy) return null;
    return (
      <g transform={`translate(${cx - 10}, ${cy - 12})`}>
        <text fontSize="18" y="15" x="2">🍺</text>
      </g>
    );
  };

  // --- Graph 2: Activity Dynamics Data ---
  const workoutLogs = useMemo(() => {
    const dates = new Set(currentPeriod.map(d => d.date));
    return allActivityLogs.filter(log => dates.has(log.date));
  }, [currentPeriod]);

  const activityTypes = ['Running', 'Cycling', 'Gym', 'Walking', 'Cardio', 'Swimming'];

  const activityChartData = useMemo(() => {
    if (days === 90) {
      // 3M: Aggregate weekly
      const weeks: any[] = [];
      for (let i = 0; i < currentPeriod.length; i += 7) {
        const slice = currentPeriod.slice(i, i + 7);
        if (slice.length === 0) continue;
        
        const dates = new Set(slice.map(d => d.date));
        const sliceLogs = allActivityLogs.filter(log => dates.has(log.date));
        
        const typeDurations: Record<string, number> = {};
        activityTypes.forEach(t => { typeDurations[t] = 0; });
        sliceLogs.forEach(log => {
          const matchedType = activityTypes.includes(log.type) ? log.type : 'Cardio';
          typeDurations[matchedType] += log.durationMinutes || 0;
        });
        
        const weekNum = Math.floor(i / 7) + 1;
        weeks.push({
          displayX: `W${weekNum}`,
          ...typeDurations
        });
      }
      return weeks;
    } else {
      // 7D or 30D
      return currentPeriod.map(d => {
        const dayLogs = workoutLogs.filter(log => log.date === d.date);
        const typeDurations: Record<string, number> = {};
        activityTypes.forEach(t => { typeDurations[t] = 0; });
        dayLogs.forEach(log => {
          const matchedType = activityTypes.includes(log.type) ? log.type : 'Cardio';
          typeDurations[matchedType] += log.durationMinutes || 0;
        });
        
        const displayX = days === 7 
          ? d.dayOfWeek || '' 
          : new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          
        return {
          displayX,
          ...typeDurations
        };
      });
    }
  }, [currentPeriod, workoutLogs, days]);

  const activityTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    activityTypes.forEach(t => { totals[t] = 0; });
    workoutLogs.forEach(log => {
      const matchedType = activityTypes.includes(log.type) ? log.type : 'Cardio';
      totals[matchedType] = (totals[matchedType] || 0) + (log.durationMinutes || 0);
    });
    
    return Object.entries(totals)
      .map(([name, duration]) => ({ name, duration: Math.round(duration) }))
      .filter(item => item.duration > 0)
      .sort((a, b) => b.duration - a.duration);
  }, [workoutLogs]);

  return (
    <div className="space-y-12 pb-24">
      {/* ROW 1: Steps KPI & Intensity Minutes */}
      <div className="grid grid-cols-12 gap-8">
        {/* KPI Card 1: Total Steps */}
        {!isHidden('home-steps') && (
          <Card className="col-span-12 lg:col-span-6 bg-gradient-to-br from-sky-50 to-blue-50 border-none shadow-xl p-10 rounded-[40px] transition-all">
            <div className="flex justify-between items-start mb-8">
              <SectionHeader 
                title="Total Steps" 
                tooltip="Sum of steps taken in a month."
                pinned={isPinned('home-steps')}
                onPin={() => togglePin('home-steps')}
                onEdit={() => handleEditSystemItem('home-steps')}
              />
              <div className="p-3 bg-sky-200/50 rounded-2xl text-sky-700">
                <Footprints size={24} />
              </div>
            </div>
            
            <div className="mt-6 flex flex-col justify-center">
              <p className="text-[10px] font-black text-sky-600/80 uppercase tracking-[0.2em] mb-2">Monthly Summation</p>
              <div className="flex items-baseline gap-3">
                <p className="text-6xl font-black text-slate-900 tracking-tighter">
                  {currentMonthSteps.toLocaleString()}
                </p>
                <span className="text-xs font-black text-slate-400 uppercase">Steps</span>
              </div>
              <div className="mt-6 flex items-center gap-2">
                <span className={`text-xs font-black px-3 py-1.5 rounded-full ${stepsDiffPercent >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {stepsDiffPercent >= 0 ? '↗' : '↘'} {Math.abs(stepsDiffPercent).toFixed(1)}%
                </span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">from last month</span>
              </div>
            </div>
          </Card>
        )}

        {/* KPI Card 3: Intensity Minutes Ring */}
        {!isHidden('home-intensity') && (
          <Card className="col-span-12 lg:col-span-6 bg-slate-50 border-none shadow-xl p-10 rounded-[40px] transition-all">
            <div className="flex justify-between items-start mb-8">
              <SectionHeader 
                title="Intensity Minutes" 
                tooltip="Vigorous activity tracking achieved vs goal."
                pinned={isPinned('home-intensity')}
                onPin={() => togglePin('home-intensity')}
                onEdit={() => handleEditSystemItem('home-intensity')}
              />
              <div className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-[9px] font-black uppercase tracking-widest">
                {totalIntensityAchieved >= scaledGoal ? 'Target Met' : 'Active'}
              </div>
            </div>
            
            <div className="flex items-center justify-between py-2">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-blue-100" />
                  <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={2 * Math.PI * 80} strokeDashoffset={2 * Math.PI * 80 * (1 - intensityProgress)} strokeLinecap="round" className="text-blue-600 shadow-lg shadow-blue-500/50" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="flex items-baseline gap-0.5">
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">{totalIntensityAchieved}</p>
                    <p className="text-lg font-black text-slate-300 tracking-tighter">/ {scaledGoal}</p>
                  </div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Minutes</p>
                </div>
              </div>
              
              <div className="space-y-4 pr-4">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vigorous</p>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">{totalVig}m</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Moderate</p>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">{totalMod}m</p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* ROW 2: Cardiac Efficiency */}
      {!isHidden('home-cardiac') && (
        <Card className="bg-white border-slate-100 shadow-xl p-10 rounded-[40px] transition-all">
          <SectionHeader 
            title={`Cardiac Efficiency (${days}D)`}
            tooltip="Averages and comparison of all 5 heart rate metrics over selected timeframe."
            pinned={isPinned('home-cardiac')}
            onPin={() => togglePin('home-cardiac')}
            onEdit={() => handleEditSystemItem('home-cardiac')}
          />
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mt-12">
            {hrMetricsList.map((metric, idx) => (
              <div key={idx} className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 flex flex-col justify-center">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mb-3">{metric.label}</p>
                <div className="flex items-baseline gap-1.5">
                  <p className="text-4xl font-black text-slate-900 tracking-tighter">{metric.value}</p>
                  <span className="text-[9px] font-black text-slate-400 uppercase">BPM</span>
                </div>
                <p className={`text-[10px] font-black uppercase tracking-widest mt-4 ${metric.isIncrease ? 'text-rose-500' : 'text-emerald-500'}`}>
                  {metric.isIncrease ? '↗' : '↘'} {metric.formattedChange}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ROW 3: Charts */}
      <div className="grid grid-cols-12 gap-8">
        {/* Graph 1: Sleep Performance */}
        {!isHidden('home-sleep') && (
          <Card className="col-span-12 bg-white border-slate-100 shadow-xl p-10 rounded-[40px] transition-all">
            <SectionHeader 
              title={`Sleep Performance (${days}D)`}
              tooltip="Sleep scores (bars, Y1) vs. Sleep duration (line, Y2) overlaying alcohol markers."
              pinned={isPinned('home-sleep')}
              onPin={() => togglePin('home-sleep')}
              onEdit={() => handleEditSystemItem('home-sleep')}
            />
            
            <div className="h-[300px] mt-8">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={sleepChartData} margin={{ top: 20, right: 0, left: 10, bottom: days > 7 ? 40 : 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="displayX" 
                    stroke="#64748b" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={days > 7 ? <CustomVerticalXAxisTick /> : { fontSize: 9, fontWeight: 900 }} 
                  />
                  <YAxis 
                    yAxisId="y1" 
                    orientation="left"
                    domain={[0, 100]} 
                    stroke="#64748b" 
                    width={30}
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fontWeight: 900 }}
                  />
                  <YAxis 
                    yAxisId="y2" 
                    orientation="right" 
                    domain={[0, 12]} 
                    stroke="#64748b" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 9, fontWeight: 900 }}
                    unit="h"
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  
                  {/* Score Bar */}
                  <Bar 
                    yAxisId="y1" 
                    name="Sleep Score" 
                    dataKey="overallScore" 
                    fill="#3b82f6" 
                    radius={[6, 6, 0, 0]} 
                    barSize={days === 7 ? 24 : days === 30 ? 8 : 16}
                  />
                  
                  {/* Duration Line */}
                  <Line 
                    yAxisId="y2" 
                    name="Duration" 
                    type="monotone" 
                    dataKey="sleepDuration" 
                    stroke="#f43f5e" 
                    strokeWidth={3} 
                    dot={{ r: 3, fill: '#f43f5e', strokeWidth: 1, stroke: '#fff' }} 
                  />

                  {/* Beer Mug Overlay */}
                  <Scatter 
                    yAxisId="y1" 
                    name="Alcohol Consumed" 
                    dataKey="alcoholY" 
                    fill="transparent" 
                    shape={renderBeerMug} 
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* Graph 2: Activity Dynamics & Summation Table */}
        {!isHidden('home-activity') && (
          <Card className="col-span-12 bg-white border-slate-100 shadow-xl p-10 rounded-[40px] transition-all">
            <SectionHeader 
              title={`Activity Dynamics (${days}D)`}
              tooltip="Stacked bar graph showing minutes spent per activity type alongside aggregate table."
              pinned={isPinned('home-activity')}
              onPin={() => togglePin('home-activity')}
              onEdit={() => handleEditSystemItem('home-activity')}
            />
            
            <div className="grid grid-cols-12 gap-6 mt-8">
              {/* Stacked Chart (Col 1-8) */}
              <div className="col-span-12 md:col-span-8 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityChartData} margin={{ top: 10, right: 0, left: -20, bottom: days > 7 ? 40 : 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="displayX" 
                      stroke="#64748b" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={days > 7 ? <CustomVerticalXAxisTick /> : { fontSize: 9, fontWeight: 900 }} 
                    />
                    <YAxis 
                      stroke="#64748b" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 9, fontWeight: 900 }}
                      unit="m"
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                    
                    {activityTypes.map(type => (
                      <Bar 
                        key={type}
                        dataKey={type}
                        stackId="activity"
                        fill={ACTIVITY_COLORS[type] || '#cbd5e1'}
                        radius={[2, 2, 0, 0]}
                        barSize={days === 7 ? 24 : days === 30 ? 8 : 16}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Adjacent Totals Table (Col 9-12) */}
              <div className="col-span-12 md:col-span-4 flex flex-col justify-between">
                <div className="border border-slate-100 rounded-3xl overflow-x-auto bg-slate-50/50 p-4 scrollbar-none">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-4 px-2">Duration Summary</p>
                  {activityTotals.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-xs font-black text-slate-300 uppercase">No Activity</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activityTotals.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-100/50 shadow-sm">
                          <div className="flex items-center gap-2">
                            <span 
                              className="w-2.5 h-2.5 rounded-full" 
                              style={{ backgroundColor: ACTIVITY_COLORS[item.name] || '#cbd5e1' }}
                            />
                            <span className="text-xs font-bold text-slate-700">{item.name}</span>
                          </div>
                          <span className="text-xs font-black text-slate-900">{item.duration}m</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* SAVED CUSTOM CHARTS */}
      {renderSavedCharts('Home')}
    </div>
  );
}
