import React from 'react';
import { 
  ResponsiveContainer, AreaChart, ComposedChart, CartesianGrid, XAxis, YAxis, 
  Tooltip, Area, Bar, Line, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { 
  Zap, TrendingUp, Sparkles, AlertCircle, Heart, Moon, Activity, Clock
} from 'lucide-react';
import { motion } from 'framer-motion';
import { WellnessData, ActivityLog } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, AIInsightCard, CustomChartTooltip 
} from '../../components/UIComponents';
import SleepPerformanceChart from '../../components/charts/SleepPerformanceChart';
import ActivityMixChart from '../../components/charts/ActivityMixChart';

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

export default function HomeDashboard({
  pinnedItems, hiddenItems, activeMenuId, setActiveMenuId, togglePin,
  handleEditSystemItem, monthlyStats, mockWellnessData, showHabits,
  mockActivityStacked, sleepConsistencyData, activityCounts,
  mockSleepComparison, comparisonBaseline, comparisonCurrent,
  renderSavedCharts
}: HomeDashboardProps) {
  
  const isPinned = (id: string) => pinnedItems.includes(id);
  const isHidden = (id: string) => hiddenItems.includes(id);

  return (
    <div className="space-y-12 pb-24">
      {/* Top Level Intelligence Cards */}
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12 lg:col-span-8">
           <AIInsightCard 
             title="Automated Intelligence"
             insight="Your aerobic capacity is increasing. Current trend suggests a 1.2% improvement in VO2 Max over the next 14 days if consistency holds."
             icon={Sparkles}
             colorClass="bg-gradient-to-br from-blue-700 to-indigo-900 shadow-2xl"
           />
        </div>
        <div className="col-span-12 lg:col-span-4">
           <Card className="bg-rose-50 border-none flex items-center gap-6 p-6">
              <div className="p-4 bg-rose-500 rounded-2xl text-white shadow-lg shadow-rose-200">
                <AlertCircle size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Recovery Alert</p>
                <p className="text-sm font-black text-slate-900 leading-tight">Elevated RHR (+4 bpm). Suggesting rest day.</p>
              </div>
           </Card>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* CARDIAC DRIFT */}
        {!isHidden('home-cardiac') && (
          <Card className={`col-span-12 lg:col-span-6 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('home-cardiac') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Cardiac Efficiency" 
               tooltip="Mapping heart rate response against power/pace over time."
               pinned={isPinned('home-cardiac')}
               onPin={() => togglePin('home-cardiac')}
               onEdit={() => handleEditSystemItem('home-cardiac')}
             />
             <div className="h-[280px] mt-8">
               <ResponsiveContainer width="100%" height="100%">
                 <ScatterChart>
                   <XAxis type="number" dataKey="x" name="duration" unit="m" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                   <YAxis type="number" dataKey="y" name="hr" unit="bpm" axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                   <ZAxis type="number" range={[100, 1000]} />
                   <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomChartTooltip />} />
                   <Scatter name="Efficiency" data={[
                     {x: 10, y: 140}, {x: 20, y: 142}, {x: 30, y: 145}, {x: 40, y: 148}, {x: 50, y: 152}, {x: 60, y: 155}
                   ]} fill="#3b82f6" />
                 </ScatterChart>
               </ResponsiveContainer>
             </div>
             <div className="mt-6 flex items-center justify-between">
                <div className="flex gap-4">
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Line</span>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-rose-500" />
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Session</span>
                   </div>
                </div>
                <div className="px-4 py-2 bg-slate-50 rounded-xl text-[10px] font-black text-blue-600 uppercase">2.4% Drift</div>
             </div>
          </Card>
        )}

        {/* INTENSITY MINUTES RING */}
        {!isHidden('home-intensity') && (
          <Card className={`col-span-12 lg:col-span-6 bg-slate-900 border-none shadow-2xl p-8 rounded-[40px] text-white flex flex-col justify-between transition-all ${!isPinned('home-intensity') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Intensity Minutes" 
               tooltip="Weekly vigorous activity tracking."
               dark
               pinned={isPinned('home-intensity')}
               onPin={() => togglePin('home-intensity')}
               onEdit={() => handleEditSystemItem('home-intensity')}
             />
             <div className="flex flex-1 items-center justify-between py-6">
                <div className="relative w-48 h-48">
                   <svg className="w-full h-full transform -rotate-90">
                      <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                      <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={2 * Math.PI * 80} strokeDashoffset={2 * Math.PI * 80 * (1 - 185/150)} strokeLinecap="round" className="text-blue-500 shadow-lg" />
                      <circle cx="96" cy="96" r="60" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/5" />
                      <circle cx="96" cy="96" r="60" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={2 * Math.PI * 60} strokeDashoffset={2 * Math.PI * 60 * (1 - 75/75)} strokeLinecap="round" className="text-rose-500" />
                   </svg>
                   <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <p className="text-4xl font-black tracking-tighter">185</p>
                      <p className="text-[10px] font-black text-white/40 uppercase tracking-widest">Minutes</p>
                   </div>
                </div>
                <div className="space-y-6">
                   <div>
                      <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-2">Vigorous</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-blue-500 tracking-tighter">110</span>
                        <span className="text-xs text-white/20 font-black">/ 75m</span>
                      </div>
                   </div>
                   <div>
                      <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-2">Moderate</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-rose-500 tracking-tighter">75</span>
                        <span className="text-xs text-white/20 font-black">/ 75m</span>
                      </div>
                   </div>
                </div>
             </div>
             <div className="flex items-center gap-2 bg-white/5 p-4 rounded-2xl border border-white/5">
                <Clock size={16} className="text-blue-400" />
                <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Goal Exceeded by 23%</p>
             </div>
          </Card>
        )}

        {/* SLEEP PERFORMANCE */}
        {!isHidden('home-sleep') && (
          <Card className={`col-span-12 lg:col-span-6 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('home-sleep') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Sleep Performance" 
               tooltip="Nightly sleep score and recovery quality."
               pinned={isPinned('home-sleep')}
               onPin={() => togglePin('home-sleep')}
               onEdit={() => handleEditSystemItem('home-sleep')}
             />
             <div className="h-[280px] mt-8">
               <SleepPerformanceChart data={mockWellnessData.slice(0, 10)} />
             </div>
             <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg Score</p>
                   <p className="text-2xl font-black text-slate-900 leading-none">{monthlyStats.avgSleepScore}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                   <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Stability</p>
                   <p className="text-2xl font-black text-emerald-500 leading-none">High</p>
                </div>
             </div>
          </Card>
        )}

        {/* ACTIVITY MIX */}
        {!isHidden('home-activity') && (
          <Card className={`col-span-12 lg:col-span-6 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all ${!isPinned('home-activity') ? 'opacity-50 grayscale scale-[0.98]' : ''}`}>
             <SectionHeader 
               title="Activity Distribution" 
               tooltip="Breakdown of workout types over the period."
               pinned={isPinned('home-activity')}
               onPin={() => togglePin('home-activity')}
               onEdit={() => handleEditSystemItem('home-activity')}
             />
             <div className="h-[280px] mt-8">
                <ActivityMixChart activityCounts={activityCounts} />
             </div>
             <div className="mt-8 flex justify-center gap-8">
                {activityCounts.map((a, i) => (
                  <div key={a.type} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: [COLORS.run, COLORS.gym, COLORS.walk, COLORS.other][i % 4] }} />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{a.type}</span>
                  </div>
                ))}
             </div>
          </Card>
        )}

        {/* SAVED CUSTOM CHARTS */}
        {renderSavedCharts('Home')}
      </div>
    </div>
  );
}
