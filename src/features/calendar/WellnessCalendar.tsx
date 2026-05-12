import React from 'react';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from 'recharts';
import { 
  Calendar as CalendarIcon, Activity, Sparkles, Filter, Info, ChevronLeft, ChevronRight
} from 'lucide-react';
import { WellnessData } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, AIInsightCard, CustomChartTooltip 
} from '../../components/UIComponents';
import ActivityMixChart from '../../components/charts/ActivityMixChart';

interface WellnessCalendarProps {
  mockWellnessData: WellnessData[];
  selectedDay: WellnessData | null;
  setSelectedDay: (day: WellnessData | null) => void;
  monthlyStats: any;
  togglePin: (id: string) => void;
  pinnedItems: string[];
  handleEditSystemItem: (id: string) => void;
  handleHideItem: (id: string) => void;
  activeMenuId: number | null;
  setActiveMenuId: (id: number | null) => void;
  activityCounts: any[];
  renderDayDetails: (day: WellnessData) => React.ReactNode;
  renderSavedCharts: (section: string) => React.ReactNode;
}

export default function WellnessCalendar({
  mockWellnessData, selectedDay, setSelectedDay, monthlyStats,
  togglePin, pinnedItems, handleEditSystemItem, handleHideItem,
  activeMenuId, setActiveMenuId, activityCounts, renderDayDetails,
  renderSavedCharts
}: WellnessCalendarProps) {

  const isPinned = (id: string) => pinnedItems.includes(id);

  return (
    <div className="space-y-12 pb-24">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-6">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter">April 2026</h2>
            <div className="flex bg-white border border-slate-200 rounded-2xl p-1 shadow-sm">
               <button className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 transition-all"><ChevronLeft size={20} /></button>
               <button className="p-3 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 transition-all"><ChevronRight size={20} /></button>
            </div>
         </div>
         <div className="flex items-center gap-4">
            <button className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center gap-2">
               <Filter size={14} /> Filter Activity
            </button>
         </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Main Calendar Grid */}
        <div className="col-span-12 lg:col-span-8">
          <Card className="p-0 overflow-hidden border-none shadow-2xl bg-white rounded-[40px]">
            <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="py-6 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: 30 }).map((_, i) => {
                const dayData = mockWellnessData.find(d => parseInt(d.day) === i + 1);
                const isSelected = selectedDay?.day === (i + 1).toString();
                
                return (
                  <div 
                    key={i} 
                    onClick={() => dayData && setSelectedDay(dayData)}
                    className={`h-32 p-4 border-r border-b border-slate-50 transition-all cursor-pointer group relative ${!dayData ? 'bg-slate-50/20' : 'hover:bg-blue-50/30'} ${isSelected ? 'bg-blue-50 ring-2 ring-blue-500 ring-inset z-10' : ''}`}
                  >
                    <span className={`text-xs font-black ${dayData ? (isSelected ? 'text-blue-600' : 'text-slate-900') : 'text-slate-300'}`}>{i + 1}</span>
                    {dayData && (
                      <div className="mt-2 space-y-1.5">
                        <div className={`h-1 rounded-full ${dayData.sleepScore > 85 ? 'bg-emerald-400' : dayData.sleepScore > 70 ? 'bg-blue-400' : 'bg-rose-400'}`} style={{ width: `${dayData.sleepScore}%` }} />
                        <div className="flex items-center gap-1">
                           {dayData.activityType === 'Running' && <div className="w-1.5 h-1.5 rounded-full bg-sky-500" />}
                           {dayData.activityType === 'Gym' && <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />}
                           <span className="text-[8px] font-black text-slate-400 uppercase truncate">{dayData.activityType || 'Rest'}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Sidebar: Selection Insights */}
        <div className="col-span-12 lg:col-span-4 space-y-8">
           {selectedDay ? (
             renderDayDetails(selectedDay)
           ) : (
             <AIInsightCard 
               title="Select a Day"
               insight="Click on any date in the calendar to see deep biometric performance and activity logs."
               icon={Info}
               colorClass="bg-slate-900"
             />
           )}

           <Card className="bg-white border-slate-100 shadow-xl p-8 rounded-[40px]">
              <SectionHeader 
                title="Monthly Activity Mix" 
                tooltip="Distribution of session types for April."
              />
              <div className="h-[250px] mt-6">
                 <ActivityMixChart activityCounts={activityCounts} />
              </div>
              <div className="mt-8 flex flex-col gap-3">
                 {activityCounts.map((a, i) => (
                   <div key={a.type} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: [COLORS.run, COLORS.gym, COLORS.walk, COLORS.other][i % 4] }} />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{a.type}</span>
                      </div>
                      <span className="text-xs font-black text-slate-900">{a.count} Sessions</span>
                   </div>
                 ))}
              </div>
           </Card>
        </div>
      </div>
      {renderSavedCharts('Calendar')}
    </div>
  );
}
