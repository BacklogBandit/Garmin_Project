import React from 'react';
import { 
  ResponsiveContainer, AreaChart, BarChart, XAxis, YAxis, 
  Tooltip, Area, Bar, Legend, Cell 
} from 'recharts';
import { 
  Moon, Zap, Sparkles, TrendingUp, Filter, ChevronDown, Check,
  Clock, Activity, Heart, Eye
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WellnessData } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, AIInsightCard, CustomChartTooltip 
} from '../../components/UIComponents';
import SleepPerformanceChart from '../../components/charts/SleepPerformanceChart';
import SleepConsistencyChart from '../../components/charts/SleepConsistencyChart';

interface SleepDashboardProps {
  pinnedItems: string[];
  hiddenItems: string[];
  activeMenuId: number | null;
  setActiveMenuId: (id: number | null) => void;
  togglePin: (id: string) => void;
  handleEditSystemItem: (id: string) => void;
  handleHideItem: (id: string) => void;
  showHabits: boolean;
  setShowHabits: (v: boolean) => void;
  showRHR: boolean;
  setShowRHR: (v: boolean) => void;
  showHRV: boolean;
  setShowHRV: (v: boolean) => void;
  mockWellnessData: WellnessData[];
  comparisonType: 'Month' | 'Week';
  setComparisonType: (t: 'Month' | 'Week') => void;
  basePeriod: string;
  setBasePeriod: (p: string) => void;
  currPeriod: string;
  setCurrPeriod: (p: string) => void;
  baseYear: string;
  setBaseYear: (y: string) => void;
  currYear: string;
  setCurrYear: (y: string) => void;
  activeSelectionList: string[];
  years: string[];
  mockSleepComparison: any[];
  comparisonBaseline: string;
  comparisonCurrent: string;
  monthlyStats: any;
  sleepConsistencyData: any[];
  avgConsistency: any;
  renderSavedCharts: (section: string) => React.ReactNode;
}

export default function SleepDashboard({
  pinnedItems, hiddenItems, activeMenuId, setActiveMenuId, togglePin,
  handleEditSystemItem, handleHideItem, showHabits, setShowHabits,
  showRHR, setShowRHR, showHRV, setShowHRV, mockWellnessData,
  comparisonType, setComparisonType, basePeriod, setBasePeriod,
  currPeriod, setCurrPeriod, baseYear, setBaseYear, currYear, setCurrYear,
  activeSelectionList, years, mockSleepComparison, comparisonBaseline,
  comparisonCurrent, monthlyStats, sleepConsistencyData, avgConsistency,
  renderSavedCharts
}: SleepDashboardProps) {

  const isPinned = (id: string) => pinnedItems.includes(id);
  const isHidden = (id: string) => hiddenItems.includes(id);

  return (
    <div className="space-y-12 pb-24">
      {/* Quick Analysis Toggles */}
      <div className="flex flex-wrap items-center gap-4 bg-white border border-slate-100 p-6 rounded-[32px] shadow-sm">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-4">Smart Filters</p>
        {[
          { label: 'Show Habits', active: showHabits, setter: setShowHabits, icon: Eye },
          { label: 'HRV Overlay', active: showHRV, setter: setShowHRV, icon: Activity },
          { label: 'RHR Baseline', active: showRHR, setter: setShowRHR, icon: Heart }
        ].map(t => (
          <button 
            key={t.label}
            onClick={() => t.setter(!t.active)}
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-tight transition-all ${t.active ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
          >
            <t.icon size={14} />
            {t.label}
            {t.active && <Check size={14} className="ml-1" />}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* PERIOD COMPARISON */}
        {!isHidden('sleep-compare') && (
          <Card className={`col-span-12 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('sleep-compare') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                <SectionHeader 
                  title="Period Comparison" 
                  tooltip="Contrast recovery metrics between two distinct timeframes."
                  pinned={isPinned('sleep-compare')}
                  onPin={() => togglePin('sleep-compare')}
                  onEdit={() => handleEditSystemItem('sleep-compare')}
                />
                
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                   <div className="flex bg-white rounded-xl shadow-sm p-1 border border-slate-200">
                      <button onClick={() => setComparisonType('Month')} className={`px-4 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${comparisonType === 'Month' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Month</button>
                      <button onClick={() => setComparisonType('Week')} className={`px-4 py-2 text-[9px] font-black uppercase rounded-lg transition-all ${comparisonType === 'Week' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>Week</button>
                   </div>
                   <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-blue-300">
                         <span className="text-[9px] font-black text-slate-400">{comparisonBaseline}</span>
                         <ChevronDown size={12} className="text-slate-300" />
                      </div>
                      <span className="text-[9px] font-black text-slate-300">VS</span>
                      <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-blue-300">
                         <span className="text-[9px] font-black text-slate-900">{comparisonCurrent}</span>
                         <ChevronDown size={12} className="text-slate-300" />
                      </div>
                   </div>
                </div>
             </div>

             <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={mockSleepComparison} barGap={8}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}} domain={[0, 100]} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Legend verticalAlign="top" align="right" height={36} iconType="circle" />
                      <Bar dataKey="baseline" name={comparisonBaseline} fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={24} />
                      <Bar dataKey="current" name={comparisonCurrent} fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={24} />
                   </BarChart>
                </ResponsiveContainer>
             </div>
          </Card>
        )}

        {/* RECOVERY CORRELATION */}
        {!isHidden('sleep-recovery') && (
          <Card className={`col-span-12 lg:col-span-8 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('sleep-recovery') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Recovery Correlation" 
               tooltip="Cross-analyzing Sleep Score with Resting Heart Rate trends."
               pinned={isPinned('sleep-recovery')}
               onPin={() => togglePin('sleep-recovery')}
               onEdit={() => handleEditSystemItem('sleep-recovery')}
             />
             <div className="h-[300px] mt-8">
               <SleepPerformanceChart data={mockWellnessData.slice(0, 14)} showHRV={showHRV} />
             </div>
          </Card>
        )}

        <div className="col-span-12 lg:col-span-4 space-y-8">
           <AIInsightCard 
             title="Sleep Logic"
             insight="Late caffeine intake (after 4PM) is correlating with a 15% reduction in REM sleep depth."
             icon={Sparkles}
             colorClass="bg-gradient-to-br from-indigo-700 to-slate-900 shadow-xl"
           />
           <Card className="bg-slate-50 border-none p-6">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Correlation Matrix</p>
              <div className="space-y-4">
                 {[
                   { factor: 'Steps vs Sleep', correlation: '+0.82', status: 'Strongly Positive' },
                   { factor: 'RHR vs REM', correlation: '-0.45', status: 'Moderate Negative' },
                   { factor: 'HRV vs Recovery', correlation: '+0.91', status: 'Critical Match' }
                 ].map(f => (
                   <div key={f.factor} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100">
                      <span className="text-[10px] font-black text-slate-900 uppercase">{f.factor}</span>
                      <div className="text-right">
                         <p className={`text-xs font-black ${f.correlation.startsWith('+') ? 'text-emerald-500' : 'text-rose-500'}`}>{f.correlation}</p>
                         <p className="text-[8px] font-bold text-slate-400 uppercase">{f.status}</p>
                      </div>
                   </div>
                 ))}
              </div>
           </Card>
        </div>

        {/* CIRCADIAN CONSISTENCY */}
        {!isHidden('sleep-circadian') && (
          <Card className={`col-span-12 lg:col-span-12 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('sleep-circadian') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Circadian Consistency" 
               tooltip="Mapping bedtime and wake-up variance over the week."
               pinned={isPinned('sleep-circadian')}
               onPin={() => togglePin('sleep-circadian')}
               onEdit={() => handleEditSystemItem('sleep-circadian')}
             />
             <div className="h-[300px] mt-8">
                <SleepConsistencyChart data={sleepConsistencyData} avgConsistency={avgConsistency} />
             </div>
             <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900 p-6 rounded-3xl text-white">
                   <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Avg Bedtime</p>
                   <p className="text-3xl font-black tracking-tighter">{avgConsistency.bedtimeStr}</p>
                </div>
                <div className="bg-blue-600 p-6 rounded-3xl text-white">
                   <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Avg Wake Time</p>
                   <p className="text-3xl font-black tracking-tighter">{avgConsistency.wakeTimeStr}</p>
                </div>
                <div className="bg-emerald-500 p-6 rounded-3xl text-white">
                   <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Stability Index</p>
                   <p className="text-3xl font-black tracking-tighter">92%</p>
                </div>
             </div>
          </Card>
        )}

        {/* SAVED CUSTOM CHARTS */}
        {renderSavedCharts('Sleep')}
      </div>
    </div>
  );
}
