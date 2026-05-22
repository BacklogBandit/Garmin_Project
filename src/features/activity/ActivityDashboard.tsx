import React from 'react';
import { 
  ResponsiveContainer, ComposedChart, Scatter, XAxis, YAxis, 
  Tooltip, Bar, Line, Cell
} from 'recharts';
import { 
  Activity, Route, Dumbbell, Navigation, ChevronLeft,
  Flame, Heart
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ActivityLog } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, CustomChartTooltip 
} from '../../components/UIComponents';
import { mockRacePredictions } from '../../mockData';

interface ActivityDashboardProps {
  mockActivityLogs: ActivityLog[];
  selectedActivityId: string | null;
  setSelectedActivityId: (id: string | null) => void;
  renderSavedCharts: (section: string) => React.ReactNode;
  days: number;
}

export default function ActivityDashboard({
  mockActivityLogs, selectedActivityId, setSelectedActivityId, renderSavedCharts, days
}: ActivityDashboardProps) {
  const selectedActivity = mockActivityLogs.find(a => a.id === selectedActivityId);
  
  const formatTime = (mins: number) => {
    if (isNaN(mins)) return '0:00';
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60);
    const s = Math.round((mins * 60) % 60);
    return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}` : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const recentPredictions = mockRacePredictions.slice(-days);
  const avgPrediction = (key: 'raceTime5K'|'raceTime10K'|'raceTimeHalf'|'raceTimeMarathon') => {
    if (recentPredictions.length === 0) return 0;
    const sum = recentPredictions.reduce((acc, curr) => acc + curr[key], 0);
    return sum / recentPredictions.length;
  };

  const predictions = {
    fiveK: formatTime(avgPrediction('raceTime5K') / 60),
    tenK: formatTime(avgPrediction('raceTime10K') / 60),
    half: formatTime(avgPrediction('raceTimeHalf') / 60),
    marathon: formatTime(avgPrediction('raceTimeMarathon') / 60)
  };

  const renderActivityFeed = () => (
    <div className="space-y-10">
      {/* Top Row: Prediction Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <Card className="bg-sky-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-sky-600 uppercase tracking-[0.2em] mb-4">Predicted 5K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">{predictions.fiveK}</p>
          </div>
        </Card>
        <Card className="bg-green-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] mb-4">Predicted 10K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">{predictions.tenK}</p>
          </div>
        </Card>
        <Card className="bg-purple-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.2em] mb-4">Predicted Half</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">{predictions.half}</p>
          </div>
        </Card>
        <Card className="bg-orange-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-orange-600 uppercase tracking-[0.2em] mb-4">Predicted Marathon</p>
          <div className="flex items-baseline gap-2">
            <p className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tighter">{predictions.marathon}</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Performance Feed</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockActivityLogs.map(activity => (
              <Card 
                key={activity.id} 
                className="group cursor-pointer hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 p-6 bg-white border-slate-100 flex flex-col h-full"
                onClick={() => setSelectedActivityId(activity.id)}
              >
                <div className="flex justify-between items-start mb-6">
                  <div className={`p-4 rounded-2xl ${
                    activity.type === 'Running' ? 'bg-sky-50 text-sky-500' :
                    activity.type === 'Gym' ? 'bg-purple-50 text-purple-500' :
                    activity.type === 'Walking' ? 'bg-emerald-50 text-emerald-500' :
                    'bg-slate-50 text-slate-500'
                  }`}>
                    {activity.type === 'Running' ? <Route size={24} /> :
                     activity.type === 'Gym' ? <Dumbbell size={24} /> :
                     activity.type === 'Walking' ? <Navigation size={24} /> :
                     <Activity size={24} />}
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{activity.date}</p>
                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest mt-1 opacity-0 group-hover:opacity-100 transition-opacity">View Details →</p>
                  </div>
                </div>

                <h3 className="text-xl font-black text-slate-800 tracking-tight leading-tight mb-4">{activity.title}</h3>
                
                <div className="grid grid-cols-2 gap-4 mt-auto">
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Duration</p>
                    <p className="text-lg font-black text-slate-900 tracking-tighter leading-none">{activity.duration}</p>
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{activity.distance ? 'Distance' : 'Calories'}</p>
                    <p className="text-lg font-black text-slate-900 tracking-tighter leading-none">{activity.distance ? `${activity.distance.toFixed(2)}km` : `${Math.round(activity.kcal)}kcal`}</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">AVG HEART RATE</p>
                    <p className="text-lg font-black text-rose-500 tracking-tighter leading-none flex items-center gap-1">
                      {activity.avgHr} <span className="text-[10px]">bpm</span>
                    </p>
                  </div>
                  <div className="mt-2">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">CALORIES</p>
                    <p className="text-lg font-black text-orange-500 tracking-tighter leading-none">{activity.kcal}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
      {renderSavedCharts('Activity')}
    </div>
  );

  const renderActivityDetail = (activity: ActivityLog) => {
    const isRunning = activity.type === 'Running' || activity.type === 'Walking';
    const isCardioOrSwim = activity.type === 'Cardio' || activity.type === 'Swimming' || activity.type === 'Lap_swimming' || activity.type === 'Indoor_cardio';
    const showGraphs = !isCardioOrSwim;
    
    const zones = [
      { zone: 'Zone 6', label: 'Max (Anaerobic)', color: 'bg-black', time: activity.hrTimeInZone_6 || 0 },
      { zone: 'Zone 5', label: 'VO2 Max', color: 'bg-rose-900', time: activity.hrTimeInZone_5 || 0 },
      { zone: 'Zone 4', label: 'Threshold', color: 'bg-red-500', time: activity.hrTimeInZone_4 || 0 },
      { zone: 'Zone 3', label: 'Aerobic', color: 'bg-orange-500', time: activity.hrTimeInZone_3 || 0 },
      { zone: 'Zone 2', label: 'Easy', color: 'bg-green-500', time: activity.hrTimeInZone_2 || 0 },
      { zone: 'Zone 1', label: 'Warm Up', color: 'bg-sky-400', time: activity.hrTimeInZone_1 || 0 },
      { zone: 'Zone 0', label: 'Rest', color: 'bg-slate-400', time: activity.hrTimeInZone_0 || 0 },
    ].filter(z => z.time > 0);

    const totalZoneMins = zones.reduce((acc, curr) => acc + curr.time, 0) || 1;

    return (
      <div className="space-y-10 pb-20">
        {/* Detail Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setSelectedActivityId(null)}
              className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
            >
              <ChevronLeft size={24} strokeWidth={2.5} />
            </button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                   activity.type === 'Running' ? 'bg-sky-100 text-sky-600' :
                   activity.type === 'Gym' ? 'bg-purple-100 text-purple-600' :
                   'bg-slate-100 text-slate-600'
                }`}>
                  {activity.type}
                </span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{activity.date}</span>
              </div>
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{activity.title}</h2>
            </div>
          </div>
        </div>

        {isRunning && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Card className="bg-white border-2 border-slate-100 p-6 shadow-sm">
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Duration</p>
                <p className="text-5xl font-black text-slate-900 tracking-tighter">{activity.duration}</p>
             </Card>
             <Card className="bg-white border-2 border-slate-100 p-6 shadow-sm">
                <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Distance</p>
                <p className="text-5xl font-black text-slate-900 tracking-tighter">{activity.distance?.toFixed(2)}<span className="text-2xl ml-1 text-slate-400">km</span></p>
             </Card>
          </div>
        )}

        <div className={`grid ${showGraphs ? 'grid-cols-12 gap-8' : 'grid-cols-1 gap-6'}`}>
          {/* Main Column */}
          {showGraphs && (
            <div className="col-span-12 lg:col-span-8 space-y-8">

              {/* Dynamic Infographics */}
              <Card>
                <SectionHeader 
                  title="HR vs Distance" 
                  tooltip="Cross-analyzing heart rate response relative to physical progression."
                />
                <div className="h-[350px] mt-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={activity.timeSeries}>
                      <XAxis 
                        dataKey="distance" 
                        stroke="#475569" 
                        fontSize={12} 
                        tickFormatter={(v) => `${v}km`}
                        label={{ value: 'Distance (km)', position: 'insideBottom', offset: -10, fontSize: 12, fontWeight: 900, fill: '#1e293b' }}
                      />
                      <YAxis 
                        stroke="#475569" 
                        fontSize={12}
                        label={{ value: 'Heart Rate (bpm)', angle: -90, position: 'insideLeft', fontSize: 12, fontWeight: 900, fill: '#1e293b' }}
                      />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Line type="monotone" dataKey="hr" stroke="#22c55e" strokeWidth={3} dot={false} name="Avg Heart Rate" />
                      <Scatter dataKey="maxHr" fill="#ef4444" name="Max Heart Rate" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {isRunning && (
                <Card>
                  <SectionHeader title="Run Cadence & Pace vs Distance" tooltip="Mechanical rhythm and speed efficiency." />
                  <div className="h-[300px] mt-8">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={activity.timeSeries}>
                        <XAxis dataKey="distance" stroke="#475569" fontSize={12} tickFormatter={(v) => `${v}km`} />
                        <YAxis yAxisId="left" stroke="#475569" fontSize={12} label={{ value: 'Cadence (spm)', angle: -90, position: 'insideLeft', fontSize: 11, fontWeight: 900, fill: '#1e293b' }} />
                        <YAxis yAxisId="right" orientation="right" stroke="#475569" fontSize={12} label={{ value: 'Speed (km/h)', angle: 90, position: 'insideRight', fontSize: 11, fontWeight: 900, fill: '#1e293b' }} />
                        <Tooltip content={<CustomChartTooltip />} />
                        
                        <Line yAxisId="left" type="monotone" dataKey="cadence" stroke="#3b82f6" strokeWidth={2} dot={false} name="Avg Cadence" />
                        <Scatter yAxisId="left" dataKey="maxCadence" fill="#1d4ed8" name="Max Cadence" />

                        <Line yAxisId="right" type="monotone" dataKey="speed" stroke="#10b981" strokeWidth={2} dot={false} name="Avg Speed" />
                        <Scatter yAxisId="right" dataKey="maxSpeed" fill="#047857" name="Max Speed" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>
          )}

          <div className={showGraphs ? "col-span-12 lg:col-span-4 space-y-8" : "grid grid-cols-1 lg:grid-cols-3 gap-6"}>
            <Card className="bg-slate-900 border-none shadow-2xl p-5 text-white">
               <div className="flex items-center justify-between mb-5">
                  <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em]">Heart Rate Profile</h4>
                  <Heart size={14} className="text-rose-500/50" />
               </div>
               <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">MIN</p>
                    <p className="text-xl font-black text-yellow-500 leading-none">{activity.minHr}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-green-500/20 text-center ring-1 ring-green-500/30">
                    <p className="text-[8px] font-black text-green-500/70 uppercase tracking-widest mb-1">AVG</p>
                    <p className="text-3xl font-black text-green-500 leading-none">{activity.avgHr}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">MAX</p>
                    <p className="text-xl font-black text-red-500 leading-none">{activity.maxHr}</p>
                  </div>
               </div>
            </Card>

            <Card className="py-4">
              <div className="flex items-center justify-between">
                <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Calorie Burn Composition</p>
                   <p className="text-2xl font-black text-red-900">{activity.kcal} <span className="text-sm">kcal</span></p>
                </div>
                <Flame size={24} className="text-red-900/40" />
              </div>
            </Card>

            <Card>
              <SectionHeader title="Heart Rate Zones" tooltip="Time spent in intensity bands." />
              <div className="space-y-4 mt-6">
                {zones.map(z => {
                  const pct = Math.round((z.time / totalZoneMins) * 100);
                  return (
                    <div key={z.zone} className="space-y-1">
                      <div className="flex justify-between items-center text-[9px] font-black uppercase">
                        <span>{z.zone} • {z.label}</span>
                        <span className="text-slate-400">{z.time} min ({pct}%)</span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} className={`h-full ${z.color}`} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return selectedActivity ? renderActivityDetail(selectedActivity) : renderActivityFeed();
}
