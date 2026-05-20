import React from 'react';
import { 
  ResponsiveContainer, AreaChart, ComposedChart, XAxis, YAxis, 
  Tooltip, Area, Bar, Line, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Activity, Route, Dumbbell, Navigation, ChevronLeft, Locate, Layers, 
  Sparkles, Heart, Clock 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { ActivityLog } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, AIInsightCard, CustomChartTooltip 
} from '../../components/UIComponents';

interface ActivityDashboardProps {
  mockActivityLogs: ActivityLog[];
  selectedActivityId: string | null;
  setSelectedActivityId: (id: string | null) => void;
  renderSavedCharts: (section: string) => React.ReactNode;
}

export default function ActivityDashboard({
  mockActivityLogs, selectedActivityId, setSelectedActivityId, renderSavedCharts
}: ActivityDashboardProps) {
  const selectedActivity = mockActivityLogs.find(a => a.id === selectedActivityId);

  const runningLogs = mockActivityLogs.filter(a => a.type === 'Running' && a.distance && a.durationMinutes);
  const bestPace = runningLogs.length > 0 ? Math.min(...runningLogs.map(a => a.durationMinutes / a.distance!)) : 5.5; // default 5:30 pace
  
  const formatTime = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = Math.floor(mins % 60);
    const s = Math.round((mins * 60) % 60);
    return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}` : `${m}:${s.toString().padStart(2, '0')}`;
  };

  const predictions = {
    fiveK: formatTime(bestPace * 5),
    tenK: formatTime(bestPace * 10),
    half: formatTime(bestPace * 21.1)
  };

  const renderActivityFeed = () => (
    <div className="space-y-10">
      {/* Top Row: Prediction Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-sky-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-sky-600 uppercase tracking-[0.2em] mb-4">Predicted 5K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">{predictions.fiveK}</p>
            <span className="text-[10px] font-black text-sky-500 uppercase">Based on best pace</span>
          </div>
        </Card>
        <Card className="bg-green-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] mb-4">Predicted 10K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">{predictions.tenK}</p>
            <span className="text-[10px] font-black text-green-500 uppercase">Trend: Stable</span>
          </div>
        </Card>
        <Card className="bg-purple-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.2em] mb-4">Predicted Half</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">{predictions.half}</p>
            <span className="text-[10px] font-black text-purple-500 uppercase">Target Goal</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none">Performance Feed</h2>
            <div className="flex gap-4">
              <div className="flex items-center bg-white border border-slate-200 rounded-xl px-1 overflow-hidden">
                {['All', 'Running', 'Gym', 'Walking'].map(type => (
                  <button 
                    key={type}
                    className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest hover:bg-slate-50 transition-colors"
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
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
    
    const calorieData = [
      { name: 'Active', value: activity.activeKcal, color: '#f43f5e' },
      { name: 'Resting', value: activity.restingKcal, color: '#3b82f6' }
    ];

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

        <div className="grid grid-cols-12 gap-8">
          {/* Main Column */}
          <div className="col-span-12 lg:col-span-8 space-y-8">
            
            {/* Map Section */}
            {isRunning && (
              <Card className="p-0 h-[450px] overflow-hidden relative border-none ring-1 ring-slate-200 shadow-2xl group">
                <div className="absolute top-6 left-6 z-20 flex flex-col gap-3">
                   <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-white shadow-xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Route Surface</p>
                      <div className="flex items-center gap-2">
                        <Route size={12} className="text-blue-500" />
                        <p className="text-xs font-black text-slate-900 uppercase">Urban Trail • Asphalt</p>
                      </div>
                   </div>
                   <div className="flex gap-2">
                      <div className="bg-white/95 backdrop-blur-md p-2 rounded-xl border border-white shadow-lg text-slate-900 cursor-pointer hover:bg-slate-50">
                        <Locate size={14} />
                      </div>
                      <div className="bg-white/95 backdrop-blur-md p-2 rounded-xl border border-white shadow-lg text-slate-900 cursor-pointer hover:bg-slate-50">
                        <Layers size={14} />
                      </div>
                   </div>
                </div>

                <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-1">
                   <div className="bg-white/95 backdrop-blur-md w-10 h-10 flex items-center justify-center rounded-t-xl border border-white border-b-slate-100 shadow-lg text-slate-900 cursor-pointer hover:bg-slate-50 font-black">+</div>
                   <div className="bg-white/95 backdrop-blur-md w-10 h-10 flex items-center justify-center rounded-b-xl border border-white shadow-lg text-slate-900 cursor-pointer hover:bg-slate-50 font-black">-</div>
                </div>

                <div className="w-full h-full bg-[#e5e7eb] relative overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 opacity-60 bg-[url('https://api.mapbox.com/styles/v1/mapbox/outdoors-v11/static/77.5946,12.9716,14,0/800x600?access_token=pk.placeholder')] bg-cover mix-blend-multiply" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none" />
                  
                  <svg viewBox="0 0 200 120" className="w-[90%] h-[90%] relative z-10 drop-shadow-[0_8px_14px_rgba(59,130,246,0.5)]">
                    <defs>
                      <filter id="pathShadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" />
                        <feOffset dx="0" dy="2" result="offsetblur" />
                        <feComponentTransfer><feFuncA type="linear" slope="0.4"/></feComponentTransfer>
                        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
                      </filter>
                    </defs>
                    <path 
                      d="M20,90 C40,70 30,30 60,20 C90,10 110,60 140,40 C170,20 180,60 190,80" 
                      fill="none" 
                      stroke="white" 
                      strokeWidth="6" 
                      strokeLinecap="round"
                    />
                    <path 
                      d="M20,90 C40,70 30,30 60,20 C90,10 110,60 140,40 C170,20 180,60 190,80" 
                      fill="none" 
                      stroke="#3b82f6" 
                      strokeWidth="3.5" 
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path d="M60,20 L65,22 M110,48 L115,46" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
                    
                    <circle cx="20" cy="90" r="5" fill="#ef4444" stroke="white" strokeWidth="2.5" />
                    <circle cx="190" cy="80" r="5" fill="#10b981" stroke="white" strokeWidth="2.5" />
                  </svg>

                  <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-md px-4 py-2 rounded-2xl border border-white flex items-center gap-3 shadow-lg group-hover:scale-105 transition-transform">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">GARMIN GPS TRACKER • 1Hz</span>
                  </div>
                </div>
              </Card>
            )}

            {/* Dynamic Infographics */}
            <Card>
              <SectionHeader 
                title="HR vs Distance" 
                tooltip="Cross-analyzing heart rate response relative to physical progression."
              />
              <div className="h-[350px] mt-8">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activity.timeSeries}>
                    <defs>
                      <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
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
                    <Area type="monotone" dataKey="heartRate" stroke="#f87171" fillOpacity={1} fill="url(#colorHr)" strokeWidth={3} name="Heart Rate" />
                  </AreaChart>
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
                      <YAxis yAxisId="right" orientation="right" stroke="#475569" fontSize={12} label={{ value: 'Pace (min/km)', angle: 90, position: 'insideRight', fontSize: 11, fontWeight: 900, fill: '#1e293b' }} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar yAxisId="left" dataKey="cadence" fill={COLORS.gym} radius={[2, 2, 0, 0]} name="Cadence" />
                      <Line yAxisId="right" type="monotone" dataKey="pace" stroke="#10b981" strokeWidth={3} dot={false} name="Pace" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-8">
            <AIInsightCard 
              title="Activity Impact"
              insight={`This workout generated high training stress. Your projected recovery time is 24 hours. Consider a low-intensity foam rolling session.`}
              icon={Sparkles}
              colorClass="bg-gradient-to-br from-purple-600 to-rose-600 shadow-xl"
            />
            <Card className="bg-slate-900 border-none shadow-2xl p-5 text-white">
               <div className="flex items-center justify-between mb-5">
                  <h4 className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em]">Heart Rate Profile</h4>
                  <Heart size={14} className="text-rose-500/50" />
               </div>
               <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">MIN</p>
                    <p className="text-xl font-black text-sky-400 leading-none">{activity.minHr}</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-yellow-500/20 text-center ring-1 ring-yellow-500/30">
                    <p className="text-[8px] font-black text-yellow-500/70 uppercase tracking-widest mb-1">AVG</p>
                    <p className="text-3xl font-black text-yellow-400 leading-none">{activity.avgHr}</p>
                  </div>
                  <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                    <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1">MAX</p>
                    <p className="text-xl font-black text-rose-400 leading-none">{activity.maxHr}</p>
                  </div>
               </div>
            </Card>

            <Card>
              <SectionHeader title="Calorie Composition" tooltip="Breakdown of active calories vs metabolic baseline." />
              <div className="h-[200px] mt-6 flex items-center">
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie data={calorieData} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                      {calorieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="w-[40%] space-y-4">
                   {calorieData.map(d => (
                     <div key={d.name}>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{d.name}</p>
                        <p className="text-sm font-black text-slate-900">{d.value} kcal</p>
                     </div>
                   ))}
                </div>
              </div>
            </Card>

            <Card>
              <SectionHeader title="Heart Rate Zones" tooltip="Time spent in intensity bands." />
              <div className="space-y-5 mt-6">
                {[
                  { zone: 'Zone 5', label: 'Maximum', color: 'bg-rose-500', width: '2%', time: '0:16' },
                  { zone: 'Zone 4', label: 'Threshold', color: 'bg-orange-500', width: '69%', time: '25:09' },
                  { zone: 'Zone 3', label: 'Aerobic', color: 'bg-emerald-500', width: '15%', time: '5:33' },
                  { zone: 'Zone 2', label: 'Easy', color: 'bg-blue-500', width: '12%', time: '4:37' },
                  { zone: 'Zone 1', label: 'Warm Up', color: 'bg-slate-300', width: '2%', time: '0:41' },
                ].map(z => (
                  <div key={z.zone} className="space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase">
                      <span>{z.zone} • {z.label}</span>
                      <span className="text-slate-400">{z.time} ({z.width})</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: z.width }} transition={{ duration: 1 }} className={`h-full ${z.color}`} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="bg-white border-2 border-slate-100 p-6 shadow-xl">
              <div className="flex justify-between items-center">
                <div>
                   <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Required Recovery</p>
                   <p className="text-6xl font-black text-slate-900 tracking-tighter">24<span className="text-2xl ml-1 text-blue-500">HRS</span></p>
                </div>
                <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100">
                   <Clock className="text-blue-600" size={32} strokeWidth={2.5} />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return selectedActivity ? renderActivityDetail(selectedActivity) : renderActivityFeed();
}
