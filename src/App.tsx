import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, Cell, ComposedChart, LabelList, ReferenceLine,
  PieChart, Pie, Scatter
} from 'recharts';
import { 
  Activity, Moon, Coffee, Heart, Sun, Layers, 
  Filter, Plus, Zap, CheckSquare, MoreHorizontal,
  TrendingUp, TrendingDown, Clock, Calendar, Home, Info, Sparkles, User, ChevronDown, ListFilter, Pin,
  ArrowLeft, Download, Save, MousePointer2, MoreVertical, Pencil, Trash2,
  Dumbbell, MapPin, Navigation, Timer, Route, ChevronLeft, Locate
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WellnessData, ActivityStacked, Segment, SleepDayComparison, ActivityLog, InfographicConfig } from './types';
import { mockWellnessData, mockActivityStacked, mockSleepComparison, mockActivityLogs } from './mockData';
import { 
  METRIC_OPTIONS, 
  CHART_TYPES, 
  TIME_HORIZONS, 
  SYSTEM_CHARTS_CONFIG, 
  DEFAULT_CONFIG,
  METRIC_KEY_MAP,
  COLORS,
  getActivityColor,
  formatTime,
  formatTickTime
} from './constants';
import { CATEGORIES, CATEGORY_METRICS } from './categories';
import { 
  TooltipIcon, 
  SectionHeader, 
  DeltaTicker, 
  Card, 
  AIInsightCard, 
  BeerMugLabel, 
  CustomChartTooltip 
} from './components/UIComponents';

// --- Main App ---

export default function App() {
  const [activeSegment, setActiveSegment] = useState<Segment>('Home');
  const [selectedActivityId, setSelectedActivityId] = useState<string | null>(null);
  const [prevSegment, setPrevSegment] = useState<Segment>('Home');
  const [timeFilter, setTimeFilter] = useState('7D');
  const [pinnedItems, setPinnedItems] = useState<string[]>(['home-cardiac', 'home-intensity', 'home-sleep', 'home-activity']);

  // Infographic Designer State
  const [infographicConfig, setInfographicConfig] = useState<InfographicConfig>(DEFAULT_CONFIG);
  
  const [editingChartId, setEditingChartId] = useState<number | null>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenuId(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const [savedCharts, setSavedCharts] = useState<Record<string, any[]>>({
    Home: [],
    Sleep: [],
    Activity: [],
    Calendar: []
  });

  const handleSaveInfographic = () => {
    if (editingChartId) {
      setSavedCharts(prev => ({
        ...prev,
        [prevSegment]: prev[prevSegment].map(c => c.id === editingChartId ? { ...infographicConfig, id: editingChartId } : c),
        Home: infographicConfig.pinToHome 
          ? (prev.Home.some(c => c.id === editingChartId) 
              ? prev.Home.map(c => c.id === editingChartId ? { ...infographicConfig, id: editingChartId } : c)
              : [...prev.Home, { ...infographicConfig, id: editingChartId }])
          : prev.Home.filter(c => c.id !== editingChartId)
      }));
      setEditingChartId(null);
    } else {
      const newChart = { ...infographicConfig, id: Date.now() };
      setSavedCharts(prev => {
        const next = {
          ...prev,
          [prevSegment]: [...prev[prevSegment || 'Home'], newChart]
        };
        if (infographicConfig.pinToHome && prevSegment !== 'Home') {
          next.Home = [...prev.Home, newChart];
        }
        return next;
      });
    }
    setActiveSegment(prevSegment);
  };

  const handleCreateInfographic = () => {
    let initialConfig = { ...DEFAULT_CONFIG };
    
    // Smart defaults based on segment
    if (activeSegment === 'Sleep') {
      initialConfig.primaryMetric = 'Sleep Score';
      initialConfig.secondaryMetric = 'Resting Heart Rate';
      initialConfig.category = 'Sleep Stages';
    } else if (activeSegment === 'Activity') {
      initialConfig.primaryMetric = 'Avg Heart Rate';
      initialConfig.secondaryMetric = 'Calories Burned';
      initialConfig.category = 'Intensity Distribution';
    } else if (activeSegment === 'Calendar') {
      initialConfig.primaryMetric = 'Steps';
      initialConfig.category = 'Activity Mix';
      initialConfig.xAxis = '30D';
    }

    setInfographicConfig(initialConfig);
    setEditingChartId(null);
    setPrevSegment(activeSegment);
    setActiveSegment('Infographic');
  };

  const handleDeleteInfographic = (id: number, segment: string) => {
    setSavedCharts(prev => ({
      ...prev,
      [segment]: prev[segment].filter(c => c.id !== id)
    }));
  };

  const handleEditInfographic = (chart: any, segment: string) => {
    setInfographicConfig({
      title: chart.title,
      chartType: chart.chartType,
      xAxis: chart.xAxis,
      primaryMetric: chart.primaryMetric,
      secondaryMetric: chart.secondaryMetric,
      overlayMode: chart.overlayMode,
      category: chart.category || 'Activity Mix',
      pinToHome: savedCharts.Home.some(c => c.id === chart.id)
    });
    setEditingChartId(chart.id);
    setPrevSegment(segment as Segment);
    setActiveSegment('Infographic');
  };

  const handlePinToHome = (e: React.MouseEvent, chart: any, segment: string) => {
    e.stopPropagation();
    
    if (segment === 'Home') {
      // Unpinning from Home screen directly
      setSavedCharts(prev => ({
        ...prev,
        Home: prev.Home.filter(c => c.id !== chart.id)
      }));
      return;
    }
    
    const isAlreadyPinned = savedCharts.Home.some(c => c.id === chart.id);
    if (isAlreadyPinned) {
      // Unpin
      setSavedCharts(prev => ({
        ...prev,
        Home: prev.Home.filter(c => c.id !== chart.id)
      }));
    } else {
      // Pin
      setSavedCharts(prev => ({
        ...prev,
        Home: [...prev.Home, { ...chart }]
      }));
    }
  };
  
  // Sleep page toggles
  const [showRHR, setShowRHR] = useState(true);
  const [showHRV, setShowHRV] = useState(true);
  const [showHabits, setShowHabits] = useState(true);

  const [comparisonBaseline, setComparisonBaseline] = useState('March');
  const [comparisonCurrent, setComparisonCurrent] = useState('April');
  const [comparisonType, setComparisonType] = useState<'Month' | 'Week'>('Month');

  const months = ['January', 'February', 'March', 'April', 'May'];
  const weeks = ['Week 14', 'Week 15', 'Week 16', 'Week 17', 'Week 18'];
  const activeSelectionList = comparisonType === 'Month' ? months : weeks;

  const activityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    mockWellnessData.forEach(day => {
      if (day.activityType) {
        counts[day.activityType] = (counts[day.activityType] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }, [mockWellnessData]);

  const monthlyStats = useMemo(() => {
    const totalSteps = mockWellnessData.reduce((acc, day) => acc + day.steps, 0);
    const totalCalories = mockWellnessData.reduce((acc, day) => acc + day.caloriesBurned, 0);
    const totalDistance = mockWellnessData.reduce((acc, day) => acc + (day.distance || 0), 0);
    const avgHRV = Math.round(mockWellnessData.reduce((acc, day) => acc + day.hrv, 0) / mockWellnessData.length);
    const avgSleepScore = Math.round(mockWellnessData.reduce((acc, day) => acc + day.sleepScore, 0) / mockWellnessData.length);
    const avgRHR = Math.round(mockWellnessData.reduce((acc, day) => acc + day.rhr, 0) / mockWellnessData.length);
    return { totalSteps, totalCalories, avgHRV, totalDistance, avgSleepScore, avgRHR };
  }, [mockWellnessData]);

  const sleepConsistencyData = useMemo(() => {
    return mockWellnessData.slice(0, 7).map(day => {
      // Normalize bedtime to be >= 18 (6 PM)
      // If bedtime is 1 AM (1.0), it becomes 25.0
      const bedtime = day.bedtimeHour < 12 ? day.bedtimeHour + 24 : day.bedtimeHour;
      const wakeTime = day.wakeTimeHour + 24;
      return {
        day: day.day,
        date: day.date,
        range: [bedtime, wakeTime],
        bedtime,
        wakeTime,
        bedtimeStr: formatTime(day.bedtimeHour),
        wakeTimeStr: formatTime(day.wakeTimeHour)
      };
    });
  }, [mockWellnessData]);

  const avgConsistency = useMemo(() => {
    const totalBedtime = sleepConsistencyData.reduce((acc, d) => acc + d.bedtime, 0);
    const totalWakeTime = sleepConsistencyData.reduce((acc, d) => acc + d.wakeTime, 0);
    return {
      bedtime: totalBedtime / sleepConsistencyData.length,
      wakeTime: totalWakeTime / sleepConsistencyData.length,
      bedtimeStr: formatTime(totalBedtime / sleepConsistencyData.length),
      wakeTimeStr: formatTime(totalWakeTime / sleepConsistencyData.length)
    };
  }, [sleepConsistencyData]);

  const [selectedDay, setSelectedDay] = useState<WellnessData | null>(mockWellnessData[10]);
  
  const [hiddenItems, setHiddenItems] = useState<string[]>([]);
  
  const togglePin = (id: string) => {
    setPinnedItems(prev => {
      const isPinned = prev.includes(id);
      const newItems = isPinned ? prev.filter(item => item !== id) : [...prev, id];
      return newItems;
    });
  };

  const handleHideItem = (id: string) => {
    setHiddenItems(prev => [...prev, id]);
  };

  const handleEditSystemItem = (id: string) => {
    const systemConfig = SYSTEM_CHARTS_CONFIG[id] || {};
    
    setInfographicConfig({
      ...DEFAULT_CONFIG,
      ...systemConfig,
      pinToHome: pinnedItems.includes(id)
    });
    
    setPrevSegment(activeSegment);
    setActiveSegment('Infographic');
    setEditingChartId(null); // It's a "New" chart based on a system one
  };

  const navItems = [
    { id: 'Home', icon: Home },
    { id: 'Sleep', icon: Moon },
    { id: 'Activity', icon: Activity },
    { id: 'Calendar', icon: Calendar },
  ];

  // --- CONTENT RENDERERS ---

  const renderPlaceholderChart = (config: any) => {
    const isCircular = config.chartType === 'Donut' || config.chartType === 'Pie';
    const primaryKey = METRIC_KEY_MAP[config.primaryMetric] || 'steps';
    const secondaryKey = METRIC_KEY_MAP[config.secondaryMetric] || 'rhr';

    return (
      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
           {isCircular ? (
             <PieChart>
               <Pie 
                 data={
                   config.category === 'Activity Mix' ? [
                     { name: 'Running', value: 45, fill: '#bae6fd' },
                     { name: 'Strength', value: 35, fill: '#fecaca' },
                     { name: 'Cycling', value: 20, fill: '#ddd6fe' }
                   ] : config.category === 'Sleep Stages' ? [
                     { name: 'Deep', value: 25, fill: '#6366f1' },
                     { name: 'Light', value: 50, fill: '#818cf8' },
                     { name: 'REM', value: 25, fill: '#c7d2fe' }
                   ] : [
                     { name: 'Zone 1', value: 30, fill: '#86efac' },
                     { name: 'Zone 2', value: 40, fill: '#fde047' },
                     { name: 'Zone 3', value: 30, fill: '#fbbf24' }
                   ]
                 }
                 innerRadius={config.chartType === 'Donut' ? 60 : 0}
                 outerRadius={100}
                 paddingAngle={5}
                 dataKey="value"
                 stroke="none"
               />
               <Tooltip content={<CustomChartTooltip />} />
               <Legend verticalAlign="bottom" height={36} iconType="circle" />
             </PieChart>
           ) : (
             <ComposedChart data={mockWellnessData.slice(0, 10)}>
                <XAxis 
                  dataKey="day" 
                  stroke={COLORS.text} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 700 }} 
                />
                <YAxis 
                  yAxisId="left" 
                  stroke={COLORS.text} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 700 }} 
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right" 
                  stroke={COLORS.text} 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fontWeight: 700 }} 
                />
                <Tooltip content={<CustomChartTooltip />} />
                
                {config.chartType === 'Bar' && <Bar yAxisId="left" dataKey={primaryKey} fill="#bae6fd" radius={[4, 4, 0, 0]} />}
                {config.chartType === 'Line' && <Line yAxisId="left" type="monotone" dataKey={primaryKey} stroke="#bae6fd" strokeWidth={3} dot={{ r: 4 }} />}
                {config.chartType === 'Area' && <Area yAxisId="left" type="monotone" dataKey={primaryKey} fill="#bae6fd" fillOpacity={0.3} stroke="#bae6fd" strokeWidth={2} />}

                {config.secondaryMetric && config.overlayMode === 'Line' && <Line yAxisId="right" type="monotone" dataKey={secondaryKey} stroke="#fda4af" strokeWidth={2} dot={{ r: 3 }} />}
                {config.secondaryMetric && config.overlayMode === 'Bar' && <Bar yAxisId="right" dataKey={secondaryKey} fill="#fda4af" radius={[2, 2, 0, 0]} />}
                {config.secondaryMetric && config.overlayMode === 'Scatter' && <Scatter yAxisId="right" dataKey={secondaryKey} fill="#fda4af" />}
             </ComposedChart>
           )}
        </ResponsiveContainer>
      </div>
    );
  };

  const renderSavedCharts = (section: string) => {
    const charts = savedCharts[section] || [];
    if (charts.length === 0) return null;
    
    return (
      <div className="grid grid-cols-12 gap-6 mt-10">
        {charts.map((chart) => {
          const isPinnedToHome = section !== 'Home' && savedCharts.Home.some(c => c.id === chart.id);
          const isMenuOpen = activeMenuId === chart.id;
          
          return (
            <Card key={chart.id} className="col-span-12 lg:col-span-6 bg-white border-slate-100 shadow-xl p-8 rounded-[32px] group relative overflow-visible">
              <SectionHeader 
                title={chart.title} 
                tooltip={`Saved ${chart.chartType} infographic.`}
                pinned={isPinnedToHome || section === 'Home'}
                onPin={(e) => handlePinToHome(e, chart, section)}
                onEdit={() => handleEditInfographic(chart, section)}
                onDelete={() => handleDeleteInfographic(chart.id, section)}
                isMenuOpen={isMenuOpen}
                onMenuToggle={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(isMenuOpen ? null : chart.id);
                }}
              />
              {renderPlaceholderChart(chart)}
              <div className="mt-4 flex justify-between items-center bg-slate-50 p-4 rounded-2xl">
               <div className="flex gap-4">
                  {chart.chartType !== 'Donut' && chart.chartType !== 'Pie' ? (
                    <>
                      <div className="flex items-center gap-1.5 font-black text-[9px] text-slate-400 uppercase">
                         <div className="w-1.5 h-1.5 rounded-full bg-sky-300" /> {chart.primaryMetric}
                      </div>
                      {chart.secondaryMetric && (
                        <div className="flex items-center gap-1.5 font-black text-[9px] text-slate-400 uppercase">
                           <div className="w-1.5 h-1.5 rounded-full bg-rose-300" /> {chart.secondaryMetric}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 font-black text-[9px] text-slate-400 uppercase">
                       <div className="w-1.5 h-1.5 rounded-full bg-indigo-300" /> {chart.category}
                    </div>
                  )}
               </div>
               {chart.chartType !== 'Donut' && chart.chartType !== 'Pie' && (
                 <div className="text-[9px] font-black text-blue-500 uppercase tracking-widest">{chart.xAxis}</div>
               )}
            </div>
          </Card>
        );
      })}
    </div>
  );
};

  const renderHomeContent = () => (
    <div className="space-y-10 pb-20">
      {/* Saved infographics */}
      {renderSavedCharts('Home')}
      <div className="grid grid-cols-12 gap-6">
         {pinnedItems.includes('home-cardiac') && !hiddenItems.includes('home-cardiac') && (
           <Card className="col-span-12 lg:col-span-7 overflow-visible">
              <SectionHeader 
                title="Cardiac Efficiency (7D)" 
                tooltip="Comprehensive view of heart rate biometrics over the last week."
                onPin={() => togglePin('home-cardiac')}
                pinned={true}
                onEdit={() => handleEditSystemItem('home-cardiac')}
                onDelete={() => togglePin('home-cardiac')}
                isMenuOpen={activeMenuId === -103}
                onMenuToggle={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === -103 ? null : -103);
                }}
              />
              <div className="grid grid-cols-4 gap-4">
                 {[
                   { label: 'Average', value: '72', trend: '-2 bpm', good: true },
                   { label: 'Resting', value: '58', trend: '-4 bpm', good: true },
                   { label: 'Maximum', value: '185', trend: '+12 bpm', good: false },
                   { label: 'Minimum', value: '52', trend: '-1 bpm', good: true }
                 ].map((hr, i) => (
                   <div key={i} className="p-4 rounded-2xl bg-slate-50">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{hr.label}</p>
                      <div className="flex items-baseline gap-1">
                         <span className="text-2xl font-black text-slate-900">{hr.value}</span>
                         <span className="text-[10px] font-bold text-slate-500">BPM</span>
                      </div>
                      <DeltaTicker value={hr.trend} label="" isGood={hr.good} />
                   </div>
                 ))}
              </div>
           </Card>
         )}
         
         {pinnedItems.includes('home-intensity') && !hiddenItems.includes('home-intensity') && (
           <Card className="col-span-12 lg:col-span-5 relative overflow-visible group">
              <div className="relative z-10 h-full flex flex-col">
                 <SectionHeader 
                   title="Intensity Minutes" 
                   tooltip="Goal achievement and load trends."
                   onPin={() => togglePin('home-intensity')}
                   pinned={true}
                   onEdit={() => handleEditSystemItem('home-intensity')}
                   onDelete={() => togglePin('home-intensity')}
                   isMenuOpen={activeMenuId === -105}
                   onMenuToggle={(e) => {
                    e.stopPropagation();
                    setActiveMenuId(activeMenuId === -105 ? null : -105);
                  }}
                   extraControls={
                     <div className="px-3 py-1 bg-blue-100 text-blue-600 text-[10px] font-black rounded-full uppercase w-fit">Target Met</div>
                   }
                 />

               <div className="flex-1 flex flex-row items-center gap-8 px-2">
                  {/* Activity Ring Style Progress */}
                  <div className="relative w-32 h-32 flex-shrink-0">
                    <svg className="w-full h-full transform -rotate-90">
                      {/* Background Circle */}
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke="#f1f5f9"
                        strokeWidth="12"
                        fill="transparent"
                      />
                      {/* Progress Circle (Main Ring) */}
                      <circle
                        cx="64"
                        cy="64"
                        r="54"
                        stroke={COLORS.blue}
                        strokeWidth="12"
                        fill="transparent"
                        strokeDasharray={339.292}
                        strokeDashoffset={339.292 * (1 - Math.min(1, 213/150))}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                      {/* Secondary Ring (For > 100% completion) */}
                      {213 > 150 && (
                        <circle
                          cx="64"
                          cy="64"
                          r="54"
                          stroke="#0ea5e9"
                          strokeWidth="12"
                          fill="transparent"
                          strokeDasharray={339.292}
                          strokeDashoffset={339.292 * (1 - Math.min(1, (213-150)/150))}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out delay-500"
                        />
                      )}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap size={24} className="text-blue-400 opacity-20" />
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-1.5 mb-1">
                       <span className="text-6xl font-black italic tracking-tighter text-[#0ea5e9]">213</span>
                       <span className="text-xl font-bold text-slate-300">/ 150</span>
                    </div>
                    <p className="text-sm font-bold text-slate-800 leading-snug">
                      Goal achievement is <span className="text-blue-600 font-black">42% higher</span> than the baseline.
                    </p>
                    <div className="mt-3 flex flex-col gap-1">
                       <div className="flex items-center gap-2">
                          <TrendingUp size={12} className="text-emerald-500" />
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">+15% vs last week</span>
                       </div>
                       <div className="flex items-center gap-2">
                          <TrendingUp size={12} className="text-emerald-500" />
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">+22% vs last month</span>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
         </Card>
       )}
      </div>

      {/* Cumulative Metrics Row */}
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-6 bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
           <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-emerald-500/10 rounded-lg">
                <Zap size={14} className="text-emerald-600" />
              </div>
              <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Total Distance (Monthly)</h4>
           </div>
           <div className="flex items-end justify-between">
              <div>
                <p className="text-5xl font-black text-slate-900 tracking-tighter">{monthlyStats.totalDistance.toFixed(1)} <span className="text-lg font-bold text-slate-400 uppercase tracking-widest ml-1">km</span></p>
                <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-wider">Accumulated path across all runs</p>
              </div>
              <div className="text-right">
                <DeltaTicker value="+12.4%" label="vs goal" isGood={true} />
              </div>
           </div>
        </Card>
        <Card className="col-span-12 lg:col-span-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-blue-100">
           <div className="flex items-center gap-2 mb-4">
              <div className="p-1.5 bg-blue-500/10 rounded-lg">
                <Activity size={14} className="text-blue-600" />
              </div>
              <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Cumulative Steps (Monthly)</h4>
           </div>
           <div className="flex items-end justify-between">
              <div>
                <p className="text-5xl font-black text-slate-900 tracking-tighter">{monthlyStats.totalSteps.toLocaleString()} <span className="text-lg font-bold text-slate-400 uppercase tracking-widest ml-1">steps</span></p>
                <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-wider">Total activity volume logged</p>
              </div>
              <div className="text-right">
                <DeltaTicker value="+5.8%" label="vs target" isGood={true} />
              </div>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-6 items-stretch">
        {pinnedItems.includes('home-sleep') && !hiddenItems.includes('home-sleep') && (
          <>
            <div className="col-span-12 lg:col-span-8">
            <Card className="h-full overflow-visible">
              <SectionHeader 
                title="Sleep Performance" 
                tooltip="Daily overview of sleep quality and duration trends."
                pinned={true}
                onPin={() => togglePin('home-sleep')}
                onEdit={() => handleEditSystemItem('home-sleep')}
                onDelete={() => togglePin('home-sleep')}
                isMenuOpen={activeMenuId === -101}
                onMenuToggle={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === -101 ? null : -101);
                }}
              />
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-12 lg:col-span-3 flex flex-col justify-center border-r border-slate-100 pr-8 md:pr-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 text-center lg:text-left">Weekly Status</h4>
                <span className="text-3xl font-black text-emerald-500 mb-2 text-center lg:text-left">EXCELLENT</span>
                <p className="text-xs font-bold text-slate-500 leading-relaxed text-center lg:text-left">
                  Your recovery score is 12% higher than your 30-day baseline. Keep it up!
                </p>
                <div className="flex justify-center lg:justify-start">
                  <DeltaTicker value="+5.2%" label="vs last week" isGood={true} />
                </div>
              </div>
              <div className="col-span-12 lg:col-span-9 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={mockWellnessData.slice(0, 7)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                    <XAxis dataKey="day" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis yAxisId="left" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis yAxisId="right" orientation="right" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} unit="h" />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Bar yAxisId="right" name="Sleep Duration" dataKey="sleepDuration" fill={COLORS.blue} opacity={0.3} radius={[4, 4, 0, 0]} />
                    <Line 
                      yAxisId="left" 
                      name="Sleep Score" 
                      type="monotone" 
                      dataKey="sleepScore" 
                      stroke={COLORS.blue} 
                      strokeWidth={4} 
                      dot={{ r: 4, fill: COLORS.blue }} 
                      label={showHabits ? <BeerMugLabel data={mockWellnessData} offset={25} /> : undefined}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-4">
          <AIInsightCard 
            title="Performance Insight"
            insight="Elevated Sleep Scores correlate with your lower RHR on Wednesday. This suggests your gym session was well-timed for recovery."
            icon={Sparkles}
            colorClass="bg-gradient-to-br from-blue-600 to-indigo-700 h-full"
          />
        </div>
      </>
    )}
    </div>

      {pinnedItems.includes('home-activity') && !hiddenItems.includes('home-activity') && (
        <Card className="overflow-visible">
           <SectionHeader 
            title="Activity Dynamics" 
            tooltip="Stacked distribution of workout activities measured in minutes/kilometers."
            pinned={true}
            onPin={() => togglePin('home-activity')}
            onEdit={() => handleEditSystemItem('home-activity')}
            onDelete={() => togglePin('home-activity')}
            isMenuOpen={activeMenuId === -102}
            onMenuToggle={(e) => {
              e.stopPropagation();
              setActiveMenuId(activeMenuId === -102 ? null : -102);
            }}
          />
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-12 lg:col-span-9 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockActivityStacked}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                <XAxis dataKey="day" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                <YAxis stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} unit="m" />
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
          <div className="col-span-12 lg:col-span-3 flex flex-col justify-center pl-8 border-l border-slate-100">
             <div className="space-y-6">
                {[
                  { label: 'Running', color: 'bg-[#7dd3fc]', val: '95m' },
                  { label: 'Cycling', color: 'bg-[#fda4af]', val: '50m' },
                  { label: 'Gym', color: 'bg-[#93c5fd]', val: '105m' },
                  { label: 'Walking', color: 'bg-[#bef264]', val: '120m' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                       <div className={`w-2 h-2 rounded-full ${item.color}`} />
                       <span className="text-[10px] font-black text-slate-500 uppercase">{item.label}</span>
                    </div>
                    <span className="text-xs font-black text-slate-800">{item.val}</span>
                  </div>
                ))}
                <div className="pt-4 mt-4 border-t border-slate-100">
                   <DeltaTicker value="+18%" label="Weekly Load" isGood={true} />
                </div>
             </div>
          </div>
        </div>
      </Card>
      )}

      {/* --- Pinned System Items from other pages --- */}
      <div className="grid grid-cols-12 gap-6 mt-6">
        {pinnedItems.filter(id => !id.startsWith('home-')).map(id => {
          if (id === 'sleep-tracker') {
            return (
              <Card key={id} className="col-span-12 overflow-visible">
                <SectionHeader 
                  title="Sleep Tracker (Pinned)" 
                  tooltip="Pinned view of your sleep correlations."
                  pinned={true}
                  onPin={() => togglePin('sleep-tracker')}
                  onEdit={() => handleEditSystemItem('sleep-tracker')}
                  onDelete={() => togglePin('sleep-tracker')}
                  isMenuOpen={activeMenuId === -1044}
                  onMenuToggle={(e) => {
                    e.stopPropagation();
                    setActiveMenuId(activeMenuId === -1044 ? null : -1044);
                  }}
                />
                <div className="h-[280px]">
                   <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={mockWellnessData.slice(0, 7)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                    <XAxis 
                      dataKey="day" 
                      stroke={COLORS.text} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 700 }} 
                    />
                    <YAxis 
                      yAxisId="score" 
                      stroke={COLORS.text} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 700 }} 
                    />
                    <YAxis 
                      yAxisId="hr" 
                      orientation="right" 
                      stroke={COLORS.text} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fontWeight: 700 }} 
                    />
                    <Tooltip content={<CustomChartTooltip />} />
                        <Bar yAxisId="score" name="Sleep Duration" dataKey="sleepDuration" fill={COLORS.blue} opacity={0.2} radius={[4, 4, 0, 0]} />
                        <Line yAxisId="score" name="Sleep Score" type="monotone" dataKey="sleepScore" stroke={COLORS.blue} strokeWidth={3} dot={{ r: 4 }} />
                      </ComposedChart>
                   </ResponsiveContainer>
                </div>
              </Card>
            );
          }
          if (id === 'sleep-consistency') {
            return (
              <Card key={id} className="col-span-12 lg:col-span-6 overflow-visible">
                <SectionHeader 
                  title="Sleep Consistency (Pinned)" 
                  tooltip="Pinned view of your sleep routine."
                  pinned={true}
                  onPin={() => togglePin('sleep-consistency')}
                  onEdit={() => handleEditSystemItem('sleep-consistency')}
                  onDelete={() => togglePin('sleep-consistency')}
                  isMenuOpen={activeMenuId === -1077}
                  onMenuToggle={(e) => {
                    e.stopPropagation();
                    setActiveMenuId(activeMenuId === -1077 ? null : -1077);
                  }}
                />
                <div className="h-[150px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sleepConsistencyData.slice(0, 7)}>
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
                        domain={[33, 21]} 
                        tickFormatter={formatTickTime}
                      />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar dataKey="range" fill={COLORS.blue} radius={[4, 4, 4, 4]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            );
          }
          if (id === 'calendar-activity') {
            return (
              <Card key={id} className="col-span-12 lg:col-span-6 overflow-visible">
                <SectionHeader 
                  title="Activity Mix (Pinned)" 
                  tooltip="Pinned view of your activity types."
                  pinned={true}
                  onPin={() => togglePin('calendar-activity')}
                  onEdit={() => handleEditSystemItem('calendar-activity')}
                  onDelete={() => togglePin('calendar-activity')}
                  isMenuOpen={activeMenuId === -1088}
                  onMenuToggle={(e) => {
                    e.stopPropagation();
                    setActiveMenuId(activeMenuId === -1088 ? null : -1088);
                  }}
                />
                 <div className="h-[150px]">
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
                        <Bar dataKey="count" fill={COLORS.gym} radius={[0, 4, 4, 0]} barSize={12}>
                          <LabelList dataKey="count" position="right" style={{ fill: COLORS.text, fontSize: '10px', fontWeight: '900' }} offset={8} />
                        </Bar>
                      </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            );
          }
          if (id === 'sleep-comparison') {
            return (
              <Card key={id} className="col-span-12 overflow-visible">
                <SectionHeader 
                  title="Weekly Comparison (Pinned)" 
                  tooltip="Pinned view of your sleep comparisons."
                  pinned={true}
                  onPin={() => togglePin('sleep-comparison')}
                  onEdit={() => handleEditSystemItem('sleep-comparison')}
                  onDelete={() => togglePin('sleep-comparison')}
                  isMenuOpen={activeMenuId === -1066}
                  onMenuToggle={(e) => {
                    e.stopPropagation();
                    setActiveMenuId(activeMenuId === -1066 ? null : -1066);
                  }}
                />
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                     <AreaChart data={mockSleepComparison}>
                         <defs>
                          <linearGradient id="maroonGradientPinned" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.maroon} stopOpacity={0.8}/>
                            <stop offset="95%" stopColor={COLORS.maroon} stopOpacity={0.1}/>
                          </linearGradient>
                          <linearGradient id="redGradientPinned" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={COLORS.brightRed} stopOpacity={0.9}/>
                            <stop offset="95%" stopColor={COLORS.brightRed} stopOpacity={0.2}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                        <XAxis dataKey="day" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                        <YAxis stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} domain={[0, 100]} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area 
                          type="monotone" 
                          dataKey="march" 
                          stroke={COLORS.maroon} 
                          strokeWidth={3} 
                          fill="url(#maroonGradientPinned)" 
                          name="Historical Baseline"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="april" 
                          stroke={COLORS.brightRed} 
                          strokeWidth={4} 
                          fill="url(#redGradientPinned)" 
                          name="Current Period"
                        />
                     </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            );
          }
          return null;
        })}
      </div>

    </div>
  );

  const renderSleepContent = () => (
    <div className="space-y-10 pb-20">
      {/* Saved infographics */}
      {renderSavedCharts('Sleep')}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        <div className="col-span-12 lg:col-span-9">
          <Card className="h-full overflow-visible">
            <SectionHeader 
              title="Sleep Tracker" 
              tooltip="Overlay vital signals of habits, RHR, and HRV to find correlations with sleep quality." 
              pinned={pinnedItems.includes('sleep-tracker')}
              onPin={() => togglePin('sleep-tracker')}
              onEdit={() => handleEditSystemItem('sleep-tracker')}
              onDelete={() => handleHideItem('sleep-tracker')}
              isMenuOpen={activeMenuId === -104}
              onMenuToggle={(e) => {
                e.stopPropagation();
                setActiveMenuId(activeMenuId === -104 ? null : -104);
              }}
              extraControls={
                <div className="flex flex-wrap gap-3 my-4">
                  {[
                    { id: 'habits', label: 'Alcohol Tracking', active: showHabits, setter: setShowHabits, color: 'bg-amber-500' },
                    { id: 'rhr', label: 'Resting HR', active: showRHR, setter: setShowRHR, color: 'bg-rose-500' },
                    { id: 'hrv', label: 'HRV (Stress)', active: showHRV, setter: setShowHRV, color: 'bg-purple-500' }
                  ].map(btn => (
                    <button
                      key={btn.id}
                      onClick={() => btn.setter(!btn.active)}
                      className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all transition-all duration-300 flex items-center gap-2 ${
                        btn.active 
                        ? `${btn.color} text-white shadow-lg` 
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${btn.active ? 'bg-white' : btn.color}`} />
                      {btn.label}
                    </button>
                  ))}
                </div>
              }
            />

            <div className="h-[350px]">
               <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={mockWellnessData.slice(0, 7)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                    <XAxis dataKey="day" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis yAxisId="score" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis yAxisId="hr" orientation="right" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Bar yAxisId="score" name="Sleep Duration" dataKey="sleepDuration" fill={COLORS.blue} opacity={0.2} radius={[4, 4, 0, 0]} />
                    <Line 
                      yAxisId="score" 
                      name="Sleep Score" 
                      type="monotone" 
                      dataKey="sleepScore" 
                      stroke={COLORS.blue} 
                      strokeWidth={4} 
                      dot={{ r: 5 }} 
                      label={showHabits ? <BeerMugLabel data={mockWellnessData} offset={40} /> : undefined}
                    />
                    
                    {showRHR && <Line yAxisId="hr" name="Resting HR" type="monotone" dataKey="rhr" stroke={COLORS.rose} strokeWidth={3} dot={false} strokeDasharray="5 5" />}
                    {showHRV && <Line yAxisId="hr" name="HRV" type="monotone" dataKey="hrv" stroke={COLORS.purple} strokeWidth={3} dot={false} />}
                  </ComposedChart>
               </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="col-span-12 lg:col-span-3">
          <AIInsightCard 
            title="Recovery Analysis"
            insight="Your Alcohol consumption on Thursday lead to a 15% drop in sleep quality and a 12% spike in Resting HR. Consider a 'dry' weekend for max performance."
            icon={Coffee}
            colorClass="bg-gradient-to-br from-rose-600 to-pink-700 h-full p-5"
          />
        </div>
      </div>

      {/* ROW 2: Weekly Comparison + Averages */}
      <div className="grid grid-cols-12 gap-6 items-stretch">
        <div className="col-span-12 lg:col-span-8">
          <Card className="h-full overflow-visible">
            <SectionHeader 
              title="Weekly Comparison" 
              tooltip="Compare two time periods to see how external factors influenced sleep quality." 
              onPin={() => togglePin('sleep-comparison')}
              pinned={pinnedItems.includes('sleep-comparison')}
              onEdit={() => handleEditSystemItem('sleep-comparison')}
              onDelete={() => handleHideItem('sleep-comparison')}
              isMenuOpen={activeMenuId === -106}
              onMenuToggle={(e) => {
               e.stopPropagation();
               setActiveMenuId(activeMenuId === -106 ? null : -106);
              }}
              extraControls={
                <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-[20px] shadow-inner w-fit my-2">
                  <button 
                    onClick={() => setComparisonType('Month')}
                    className={`px-4 py-2 text-[10px] font-black rounded-xl transition-all ${comparisonType === 'Month' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                  >MONTHLY</button>
                  <button 
                    onClick={() => setComparisonType('Week')}
                    className={`px-4 py-2 text-[10px] font-black rounded-xl transition-all ${comparisonType === 'Week' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
                  >WEEKLY</button>
                </div>
              }
            />

            <div className="flex items-center gap-4 mb-8">
              <div className="flex-1">
                 <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Baseline Period</p>
                 <select 
                   value={comparisonBaseline}
                   onChange={(e) => setComparisonBaseline(e.target.value)}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                 >
                   {activeSelectionList.map(m => <option key={m} value={m}>{m}</option>)}
                 </select>
              </div>
              <div className="w-8 h-8 flex items-center justify-center text-slate-300 mt-5">
                 <TrendingUp size={20} />
              </div>
              <div className="flex-1">
                 <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Compare To</p>
                 <select 
                   value={comparisonCurrent}
                   onChange={(e) => setComparisonCurrent(e.target.value)}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                 >
                   {activeSelectionList.map(m => <option key={m} value={m}>{m}</option>)}
                 </select>
              </div>
            </div>

            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={mockSleepComparison}>
                     <defs>
                      <linearGradient id="maroonGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.maroon} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={COLORS.maroon} stopOpacity={0.1}/>
                      </linearGradient>
                      <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.brightRed} stopOpacity={0.9}/>
                        <stop offset="95%" stopColor={COLORS.brightRed} stopOpacity={0.2}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                    <XAxis dataKey="day" stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                    <YAxis stroke={COLORS.text} axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} domain={[0, 100]} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area 
                      type="monotone" 
                      dataKey="march" 
                      stroke={COLORS.maroon} 
                      strokeWidth={3} 
                      fill="url(#maroonGradient)" 
                      name={`${comparisonBaseline} (Historical)`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="april" 
                      stroke={COLORS.brightRed} 
                      strokeWidth={4} 
                      fill="url(#redGradient)" 
                      name={`${comparisonCurrent} (Current)`}
                    />
                 </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-6">
          <Card className="bg-slate-900 border-none text-white">
            <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-4">Period Averages</h4>
            <div className="space-y-4">
              {[
                { label: 'Sleep Score', val: '82', unit: '/100', color: 'text-blue-400' },
                { label: 'Duration', val: '7.5', unit: 'h', color: 'text-emerald-400' },
                { label: 'REM Sleep', val: '1h 45m', unit: '', color: 'text-purple-400' }
              ].map((avg, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400">{avg.label}</span>
                  <div className="text-right">
                    <span className={`text-xl font-black ${avg.color}`}>{avg.val}</span>
                    <span className="text-[10px] font-bold text-slate-500 ml-1">{avg.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border-blue-100">
            <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4">Metric Focus: HRV</h4>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-4xl font-black text-slate-900">{monthlyStats.avgHRV}</p>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Avg Monthly HRV (ms)</p>
              </div>
              <div className="text-right">
                <DeltaTicker value="+8%" label="vs Baseline" isGood={true} />
              </div>
            </div>
          </Card>

          <Card>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Respiration (7D)</h4>
            <div className="flex items-center justify-between mb-2">
              <div className="text-center">
                <p className="text-3xl font-black text-slate-900">14.2</p>
                <p className="text-[8px] font-black text-slate-400 uppercase">Avg BRPM</p>
              </div>
              <div className="flex flex-col gap-1">
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[9px] font-black text-slate-500 uppercase">Low: 11.0</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    <span className="text-[9px] font-black text-slate-500 uppercase">High: 19.5</span>
                 </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* ROW 3: Sleep Consistency Chart */}
      <Card className="overflow-visible">
        <SectionHeader 
          title="Sleep Consistency" 
          tooltip="Visualizing your bedtime and wake-up patterns over the last 7 days." 
          onPin={() => togglePin('sleep-consistency')}
          pinned={pinnedItems.includes('sleep-consistency')}
          onEdit={() => handleEditSystemItem('sleep-consistency')}
          onDelete={() => handleHideItem('sleep-consistency')}
          isMenuOpen={activeMenuId === -107}
          onMenuToggle={(e) => {
            e.stopPropagation();
            setActiveMenuId(activeMenuId === -107 ? null : -107);
          }}
          extraControls={
            <div className="flex gap-4 mt-2">
               <div className="text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Avg Bedtime</p>
                  <p className="text-lg font-black text-slate-900">{avgConsistency.bedtimeStr}</p>
               </div>
               <div className="text-left border-l border-slate-100 pl-4">
                  <p className="text-[10px] font-black text-slate-400 uppercase">Avg Wake</p>
                  <p className="text-lg font-black text-slate-900">{avgConsistency.wakeTimeStr}</p>
               </div>
            </div>
          }
        />

        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sleepConsistencyData} margin={{ top: 10, right: 100, left: 0, bottom: 0 }}>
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
                    const data = payload[0].payload;
                    return (
                      <div className="p-4 rounded-2xl border shadow-2xl bg-white border-slate-200 text-slate-900 z-50">
                        <p className="text-[10px] font-black uppercase text-slate-400 mb-2">{label} - {data.date}</p>
                        <div className="space-y-4">
                           <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                              <div>
                                 <p className="text-[10px] font-black text-slate-400 uppercase">Bedtime</p>
                                 <p className="text-sm font-black text-slate-900">{data.bedtimeStr}</p>
                              </div>
                           </div>
                           <div className="flex items-center gap-3">
                              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                              <div>
                                 <p className="text-[10px] font-black text-slate-400 uppercase">Wake Time</p>
                                 <p className="text-sm font-black text-slate-900">{data.wakeTimeStr}</p>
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
                barSize={40}
                name="Sleep Times"
              />
              <ReferenceLine y={avgConsistency.bedtime} stroke="#000" strokeWidth={2} label={{ position: 'right', value: 'Avg Bedtime', fill: '#000', fontSize: 10, fontWeight: 900, offset: 10 }} />
              <ReferenceLine y={avgConsistency.wakeTime} stroke="#000" strokeWidth={2} strokeDasharray="3 3" label={{ position: 'right', value: 'Avg Wake', fill: '#64748b', fontSize: 10, fontWeight: 900, offset: 10 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center flex-wrap gap-6 mt-6">
           <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-blue-500" />
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Sleep Interval</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-6 h-0.5 bg-slate-900" />
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Average Routine</span>
           </div>
        </div>
      </Card>
    </div>
  );

  const renderCalendarContent = () => {
    const calendarRows = [];
    let currentRow = [];
    
    const emptySlots = Array(5).fill(null);
    const fullCalendar = [...emptySlots, ...mockWellnessData];
    
    for (let i = 0; i < fullCalendar.length; i++) {
      currentRow.push(fullCalendar[i]);
      if (currentRow.length === 7 || i === fullCalendar.length - 1) {
        while (currentRow.length < 7) currentRow.push(null);
        calendarRows.push(currentRow);
        currentRow = [];
      }
    }

    return (
      <div className="space-y-10 pb-20">
        <div className="grid grid-cols-12 gap-8 items-start">
          {/* LEFT: Calendar */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <Card className="p-0 overflow-hidden border-slate-200">
              <div className="grid grid-cols-8 divide-x divide-slate-100 border-b border-slate-100 bg-white">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Weekly Totals'].map((d, i) => (
                  <div key={i} className={`text-center text-[9px] font-black py-3 uppercase tracking-widest ${i === 7 ? 'bg-slate-50 text-slate-400' : 'text-slate-400'}`}>
                    {d}
                  </div>
                ))}
              </div>
              
              {calendarRows.map((row, rowIndex) => {
                const validDays = row.filter(d => d !== null) as WellnessData[];
                const rowStats = {
                  distance: validDays.reduce((acc, d) => acc + (d.distance || 0), 0),
                  sleepScore: validDays.length > 0 ? Math.round(validDays.reduce((acc, d) => acc + d.sleepScore, 0) / validDays.length) : 0,
                  calories: Math.round(validDays.reduce((acc, d) => acc + d.caloriesBurned, 0))
                };

                return (
                  <div key={rowIndex} className="grid grid-cols-8 divide-x divide-slate-100 border-b border-slate-100 last:border-b-0 min-h-[120px]">
                    {row.map((day, dayIndex) => (
                      <div key={dayIndex} className="p-1 relative">
                        {day? (
                          <button 
                            onClick={() => setSelectedDay(day)}
                            className={`w-full h-full p-2 rounded-lg transition-all flex flex-col text-left relative group ${
                              selectedDay?.date === day.date ? 'bg-blue-50/50 ring-1 ring-blue-500/20' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span className="text-xl font-black text-blue-600 mb-1 leading-none">{day.date.split(' ')[1]}</span>
                            <div className="space-y-1 mt-auto">
                              {day.activityType && (
                                <div className="mb-1">
                                    <div className="px-1 py-0 rounded bg-white shadow-sm text-[7px] font-black uppercase text-slate-500 border border-slate-100 flex items-center gap-1 w-fit">
                                      <div className="w-1 h-1 rounded-full bg-blue-500" />
                                      {day.activityType}
                                    </div>
                                </div>
                              )}
                              <div className="flex flex-col gap-0.5">
                                <span className={`text-[8px] font-bold tracking-tight ${day.sleepScore < 65 ? 'text-rose-600 font-black' : 'text-slate-400'}`}>
                                  SLP {day.sleepScore}
                                </span>
                                <span className={`text-[8px] font-bold tracking-tight ${day.rhr > 60 ? 'text-rose-600 font-black' : 'text-slate-400'}`}>
                                  RHR {day.rhr}
                                </span>
                              </div>
                            </div>
                            {day.hasAlcohol && <div className="absolute top-2 right-2 text-[10px]">🍺</div>}
                            {day.sleepScore > 85 && <div className="absolute top-2 right-6 w-1 h-1 rounded-full bg-emerald-400" />}
                          </button>
                        ) : null}
                      </div>
                    ))}
                    {/* Summary Column */}
                    <div className="p-3 bg-slate-50 flex flex-col justify-center space-y-3">
                      <div>
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Distance:</p>
                        <p className="text-[9px] font-black text-slate-800">{rowStats.distance.toFixed(2)} km</p>
                      </div>
                      <div>
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Calories:</p>
                        <p className="text-[9px] font-black text-slate-800">{rowStats.calories.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-[7px] font-black text-slate-400 uppercase tracking-widest mb-1">Sleep Score Average:</p>
                        <p className="text-[9px] font-black text-slate-800">{rowStats.sleepScore}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </Card>

            <Card className="bg-white border-2 border-slate-100 p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Monthly Steps</p>
                    <div className="flex items-baseline gap-2 mb-3">
                        <p className="text-5xl font-black text-slate-900 tracking-tighter">{monthlyStats.totalSteps.toLocaleString()}</p>
                        <span className="text-xs font-bold text-slate-400 uppercase">Steps</span>
                    </div>
                    <div className="space-y-2">
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 w-[78%]" />
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black text-slate-400">PROGRESS</span>
                          <span className="text-[10px] font-black text-slate-900">78%</span>
                        </div>
                    </div>
                  </div>
                  
                  <div className="md:border-l md:pl-12 border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Energy Burned</p>
                    <div className="flex items-baseline gap-2 mb-3">
                        <p className="text-5xl font-black text-slate-900 tracking-tighter">{monthlyStats.totalCalories.toLocaleString()}</p>
                        <span className="text-xs font-bold text-slate-400 uppercase">kcal</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-wide flex items-center gap-1">
                        <Zap size={12} className="text-rose-500" /> Metabolized this month
                    </p>
                  </div>
              </div>
            </Card>
          </div>

          {/* RIGHT: Stats Column */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <AIInsightCard 
              title="Performance Projection"
              insight="May data shows a strong correlation between 'Cycling' days and higher HRV recovery. Expect your aerobic floor to lift by 4.2% if you maintain this volume."
              icon={Sparkles}
              colorClass="bg-gradient-to-br from-blue-600 to-indigo-700 h-full"
            />

            {selectedDay && renderDayDetails(selectedDay)}
            
            <Card className="overflow-visible">
              <SectionHeader 
                title="Monthly Activity Mix" 
                tooltip="Count of different activity types recorded this month." 
                onPin={() => togglePin('calendar-activity')}
                pinned={pinnedItems.includes('calendar-activity')}
                onEdit={() => handleEditSystemItem('calendar-activity')}
                onDelete={() => handleHideItem('calendar-activity')}
                isMenuOpen={activeMenuId === -108}
                onMenuToggle={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === -108 ? null : -108);
                }}
              />
              <div className="h-[220px] mt-4">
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
            </Card>
          </div>
        </div>
        {renderSavedCharts('Calendar')}
      </div>
    );
  };

  const renderActivityFeed = () => (
    <div className="space-y-10">
      {/* Top Row: Prediction Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-sky-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-sky-600 uppercase tracking-[0.2em] mb-4">Predicted 5K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">22:45</p>
            <span className="text-[10px] font-black text-sky-500 uppercase">Top 12%</span>
          </div>
        </Card>
        <Card className="bg-green-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-green-600 uppercase tracking-[0.2em] mb-4">Predicted 10K</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">48:10</p>
            <span className="text-[10px] font-black text-green-500 uppercase">-1.2 min</span>
          </div>
        </Card>
        <Card className="bg-purple-50 border-none shadow-sm group hover:shadow-md transition-all">
          <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.2em] mb-4">Predicted Half</p>
          <div className="flex items-baseline gap-2">
            <p className="text-4xl font-black text-slate-900 tracking-tighter">1:48:30</p>
            <span className="text-[10px] font-black text-purple-500 uppercase">Steady PR</span>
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
                    <p className="text-lg font-black text-slate-900 tracking-tighter leading-none">{activity.distance ? `${activity.distance}km` : `${activity.kcal}kcal`}</p>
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

  const renderDayDetails = (day: WellnessData) => (
    <Card className="bg-white border-2 border-slate-100 text-slate-900 overflow-hidden relative mb-0 p-5">
      <div className="relative z-10 text-left">
        <div className="flex justify-between items-center mb-5">
          <h4 className="text-[10px] font-black tracking-widest uppercase text-slate-400">Snapshot</h4>
          <Calendar size={14} className="text-slate-300" />
        </div>
        
        <div className="grid grid-cols-2 gap-y-5 gap-x-6">
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Sleep Score</p>
            <p className="text-4xl font-black text-slate-900 mb-1 leading-none">{day.sleepScore}</p>
            <p className="text-[9px] font-black text-blue-500 uppercase tracking-tight">Month Avg: {monthlyStats.avgSleepScore}</p>
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Heart Rate (RHR)</p>
            <div className="flex items-baseline gap-1 mb-1">
              <p className="text-4xl font-black text-rose-500 font-sans leading-none">{day.rhr}</p>
              <span className="text-[10px] font-black text-slate-400 uppercase">bpm</span>
            </div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">Month Avg: {monthlyStats.avgRHR} BPM</p>
          </div>
          <div className="col-span-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Steps</p>
            <p className="text-4xl font-black text-emerald-500 font-sans leading-none mb-1">{day.steps.toLocaleString()}</p>
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-tight">{Math.round((day.steps / day.stepGoal) * 100)}% of Daily Goal</p>
          </div>
        </div>
      </div>
    </Card>
  );

  const renderActivityDetail = (activity: ActivityLog) => {
    const isRunning = activity.type === 'Running' || activity.type === 'Walking';
    const isGym = activity.type === 'Gym' || activity.type === 'Strength';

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
            
            {/* Map Section (Realistic Mockup) */}
            {isRunning && (
              <Card className="p-0 h-[450px] overflow-hidden relative border-none ring-1 ring-slate-200 shadow-2xl group">
                {/* Map UI Overlays */}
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
                  {/* High-fidelity background pattern to simulate a real map viewport */}
                  <div className="absolute inset-0 opacity-60 bg-[url('https://api.mapbox.com/styles/v1/mapbox/outdoors-v11/static/77.5946,12.9716,14,0/800x600?access_token=pk.placeholder')] bg-cover mix-blend-multiply" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 to-transparent pointer-events-none" />
                  
                  {/* Realistic GPS path with SVG filters for 'glow' and depth */}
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
                    {/* Directional markers */}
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

            {/* Run Cadence vs Distance + Pace */}
            {isRunning && (
              <Card>
                <SectionHeader title="Run Cadence & Pace vs Distance" tooltip="Mechanical rhythm and speed efficiency." />
                <div className="h-[300px] mt-8">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={activity.timeSeries}>
                      <XAxis 
                        dataKey="distance" 
                        stroke="#475569" 
                        fontSize={12} 
                        tickFormatter={(v) => `${v}km`}
                      />
                      <YAxis 
                        yAxisId="left" 
                        stroke="#475569" 
                        fontSize={12}
                        label={{ value: 'Cadence (spm)', angle: -90, position: 'insideLeft', fontSize: 11, fontWeight: 900, fill: '#1e293b' }}
                      />
                      <YAxis 
                        yAxisId="right" 
                        orientation="right" 
                        stroke="#475569" 
                        fontSize={12}
                        label={{ value: 'Pace (min/km)', angle: 90, position: 'insideRight', fontSize: 11, fontWeight: 900, fill: '#1e293b' }}
                      />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar yAxisId="left" dataKey="cadence" fill={COLORS.gym} radius={[2, 2, 0, 0]} name="Cadence" />
                      <Line yAxisId="right" type="monotone" dataKey="pace" stroke="#10b981" strokeWidth={3} dot={false} name="Pace" />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>

          {/* Side Column */}
          <div className="col-span-12 lg:col-span-4 space-y-8">
            <AIInsightCard 
              title="Activity Impact"
              insight={`This workout generated high training stress (${activity.relativeEffort}). Your projected recovery time is 24 hours. Consider a low-intensity foam rolling session.`}
              icon={Sparkles}
              colorClass="bg-gradient-to-br from-purple-600 to-rose-600 shadow-xl"
            />

            <Card className="bg-slate-900 border-none shadow-2xl p-5">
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
              <SectionHeader title="Calorie Composition" tooltip="Breakdown of active calories vs metabolic baseline during activity." />
              <div className="h-[200px] mt-6 flex items-center">
                <ResponsiveContainer width="60%" height="100%">
                  <PieChart>
                    <Pie
                      data={calorieData}
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {calorieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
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
              <SectionHeader title="Heart Rate Zones" tooltip="Time spent in different intensity bands." />
              <div className="space-y-5 mt-6">
                {[
                  { zone: 'Zone 5', label: 'Maximum', color: 'bg-rose-500', width: '2%', time: '0:16' },
                  { zone: 'Zone 4', label: 'Threshold', color: 'bg-orange-500', width: '69%', time: '25:09' },
                  { zone: 'Zone 3', label: 'Aerobic', color: 'bg-emerald-500', width: '15%', time: '5:33' },
                  { zone: 'Zone 2', label: 'Easy', color: 'bg-blue-500', width: '12%', time: '4:37' },
                  { zone: 'Zone 1', label: 'Warm Up', color: 'bg-slate-300', width: '2%', time: '0:41' },
                ].map(z => (
                  <div key={z.zone} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <p className="text-[9px] font-black text-slate-800 uppercase tracking-widest">{z.zone} • {z.label}</p>
                      <span className="text-[9px] font-bold text-slate-400">{z.time} ({z.width})</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: z.width }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full ${z.color}`} 
                      />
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

  const renderActivityContent = () => {
    const selectedActivity = mockActivityLogs.find(a => a.id === selectedActivityId);

    if (selectedActivity) {
      return renderActivityDetail(selectedActivity);
    }

    return renderActivityFeed();
  };

  const renderInfographicCreator = () => {
    const isCircular = infographicConfig.chartType === 'Donut' || infographicConfig.chartType === 'Pie';

    const primaryKey = METRIC_KEY_MAP[infographicConfig.primaryMetric] || 'steps';
    const secondaryKey = METRIC_KEY_MAP[infographicConfig.secondaryMetric] || 'rhr';

    return (
      <div className="fixed inset-0 z-50 bg-slate-50 flex flex-col md:flex-row overflow-hidden">
        {/* Left Panel: Configuration */}
        <div className="w-full md:w-[400px] bg-white border-r border-slate-200 overflow-y-auto p-10 scrollbar-none shadow-2xl relative z-10 font-[Inter]">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3 text-slate-400 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => setActiveSegment(prevSegment)}>
              <ArrowLeft size={18} />
              <span className="text-[10px] font-black uppercase tracking-widest">Exit Editor</span>
            </div>
          </div>
          
          <div className="mb-8">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none mb-2">Infographic Designer</h2>
            <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">Biometric Mapping Utility</p>
          </div>
          
          <div className="space-y-6">
            {/* Chart Title */}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Chart Title</label>
              <input 
                type="text" 
                value={infographicConfig.title}
                onChange={(e) => setInfographicConfig({...infographicConfig, title: e.target.value})}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-[20px] px-5 py-3 text-sm font-black text-slate-900 outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all placeholder:text-slate-200"
                placeholder="Study Name..."
              />
            </div>

            {/* Chart Type */}
            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Chart Type</label>
              <div className="grid grid-cols-2 gap-2">
                {CHART_TYPES.map(type => (
                  <button
                    key={type}
                    onClick={() => setInfographicConfig({...infographicConfig, chartType: type})}
                    className={`py-3 rounded-[16px] text-[10px] font-black uppercase tracking-widest transition-all ${
                      infographicConfig.chartType === type 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                      : 'bg-slate-50 text-slate-500 hover:bg-white hover:shadow-md border-2 border-transparent'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {!isCircular ? (
              <>
                {/* X-Axis */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">X-Axis Horizon</label>
                  <div className="flex bg-slate-100 p-1 rounded-[16px]">
                    {TIME_HORIZONS.map(t => (
                      <button
                        key={t}
                        onClick={() => setInfographicConfig({...infographicConfig, xAxis: t})}
                        className={`flex-1 py-2.5 rounded-[12px] text-[10px] font-black uppercase transition-all ${
                          infographicConfig.xAxis === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Y-Axis */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Primary Y-Axis (Metric)</label>
                  <select 
                    value={infographicConfig.primaryMetric}
                    onChange={(e) => setInfographicConfig({...infographicConfig, primaryMetric: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-xs font-black text-slate-900 outline-none focus:border-blue-500 appearance-none uppercase tracking-widest"
                  >
                    {METRIC_OPTIONS.map(m => <option key={m.label} value={m.label}>{m.label}</option>)}
                  </select>
                </div>

                {/* Overlay */}
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Secondary Y-Axis (Overlay)</label>
                  <select 
                    value={infographicConfig.secondaryMetric}
                    onChange={(e) => setInfographicConfig({...infographicConfig, secondaryMetric: e.target.value})}
                    className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-xs font-black text-slate-900 outline-none focus:border-blue-500 appearance-none uppercase tracking-widest"
                  >
                    <option value="">None</option>
                    {METRIC_OPTIONS.map(m => <option key={m.label} value={m.label}>{m.label}</option>)}
                  </select>
                </div>

                {/* Rep Mode */}
                {infographicConfig.secondaryMetric && (
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Overlay Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                       {['Line', 'Bar', 'Scatter'].map(mode => (
                         <button
                          key={mode}
                          onClick={() => setInfographicConfig({...infographicConfig, overlayMode: mode})}
                          className={`py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border-2 transition-all ${
                            infographicConfig.overlayMode === mode ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'
                          }`}
                         >
                           {mode}
                         </button>
                       ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Data Category (Composition)</label>
                <select 
                  value={infographicConfig.category}
                  onChange={(e) => setInfographicConfig({...infographicConfig, category: e.target.value as any})}
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3 text-xs font-black text-slate-900 outline-none focus:border-blue-500 appearance-none uppercase tracking-widest"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <p className="text-[9px] font-bold text-slate-400 mt-3 leading-relaxed uppercase tracking-wide">
                  Circular charts represent a snapshot of the current month's aggregate data for the selected category.
                </p>
              </div>
            )}

            {/* Pin to Home Toggle */}
            <div className="pt-4 border-t border-slate-100">
               <label className="flex items-center justify-between cursor-pointer group">
                  <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-lg transition-all ${infographicConfig.pinToHome ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}>
                        <Pin size={14} fill={infographicConfig.pinToHome ? 'currentColor' : 'none'} />
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Pin to Home</p>
                        <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tight">Display on dashboard</p>
                     </div>
                  </div>
                  <input 
                    type="checkbox" 
                    className="hidden" 
                    checked={infographicConfig.pinToHome}
                    onChange={(e) => setInfographicConfig({...infographicConfig, pinToHome: e.target.checked})}
                  />
                  <div className={`w-10 h-5 rounded-full relative transition-all ${infographicConfig.pinToHome ? 'bg-blue-600' : 'bg-slate-200'}`}>
                    <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${infographicConfig.pinToHome ? 'right-1' : 'left-1'}`} />
                  </div>
               </label>
            </div>

            <div className="pt-6">
              <button 
                onClick={handleSaveInfographic}
                className="w-full bg-blue-600 text-white rounded-[24px] py-6 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-[0_15px_30px_rgba(37,99,235,0.2)] hover:bg-blue-700 active:scale-95 transition-all"
              >
                <Save size={20} />
                Save to {prevSegment}
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Live Preview */}
        <div className="flex-1 p-10 overflow-y-auto bg-slate-50 relative scrollbar-none flex flex-col justify-center">
          <div className="max-w-4xl w-full mx-auto space-y-10">
            <Card className="p-12 border-none shadow-[0_30px_60px_rgba(0,0,0,0.06)] bg-white rounded-[40px] relative overflow-visible group">
              <SectionHeader 
                title={infographicConfig.title} 
                tooltip="Real-time biometric data projection based on Garmin health markers."
                onPin={() => {}}
                onEdit={() => {}}
                onDelete={() => {}}
                onMenuToggle={(e) => {
                  e.stopPropagation();
                  setActiveMenuId(activeMenuId === -999 ? null : -999);
                }}
                isMenuOpen={activeMenuId === -999}
              />
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-12">
                  <div className="space-y-4">
                    <div className="flex gap-8">
                       {!isCircular ? (
                         <>
                           <div className="flex flex-col gap-1">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Metric</span>
                              <div className="flex items-center gap-2">
                                 <div className="w-2.5 h-2.5 rounded-full bg-sky-200" />
                                 <span className="text-xs font-black text-slate-800">{infographicConfig.primaryMetric}</span>
                              </div>
                           </div>
                           {infographicConfig.secondaryMetric && (
                             <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Overlay ({infographicConfig.overlayMode})</span>
                                <div className="flex items-center gap-2">
                                   <div className="w-2.5 h-2.5 rounded-full bg-rose-200" />
                                   <span className="text-xs font-black text-slate-800">{infographicConfig.secondaryMetric}</span>
                                </div>
                             </div>
                           )}
                         </>
                       ) : (
                         <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Composition Mode</span>
                            <div className="flex items-center gap-2">
                               <div className="w-2.5 h-2.5 rounded-full bg-indigo-200" />
                               <span className="text-xs font-black text-slate-800">{infographicConfig.category}</span>
                            </div>
                         </div>
                       )}
                    </div>
                  </div>
                  {!isCircular && (
                    <div className="px-6 py-3 bg-slate-900 text-white rounded-2xl shadow-lg">
                       <p className="text-[9px] font-black uppercase tracking-widest opacity-60 mb-0.5">Timeline</p>
                       <p className="text-base font-black">{infographicConfig.xAxis}</p>
                    </div>
                  )}
                </div>

                <div className="h-[400px]">
                   <ResponsiveContainer width="100%" height="100%">
                      {isCircular ? (
                        <PieChart>
                          <Pie 
                           data={CATEGORY_METRICS[infographicConfig.category].map((m, i) => ({
                             name: m.label,
                             value: 20 + (i * 15), 
                             fill: m.color.includes('[') ? m.color.match(/\[(.*)\]/)?.[1] : '#bae6fd'
                           }))}
                           innerRadius={infographicConfig.chartType === 'Donut' ? 100 : 0}
                           outerRadius={160}
                           paddingAngle={8}
                           dataKey="value"
                           stroke="none"
                          />
                          <Tooltip content={<CustomChartTooltip />} />
                          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '30px' }} />
                        </PieChart>
                      ) : (
                        <ComposedChart data={mockWellnessData.slice(0, 10)}>
                           <defs>
                             <linearGradient id="livePrimary" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#bae6fd" stopOpacity={0.8}/>
                               <stop offset="95%" stopColor="#bae6fd" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
                           <XAxis dataKey="day" stroke="#cbd5e1" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                           <YAxis yAxisId="left" stroke="#cbd5e1" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                           <YAxis yAxisId="right" orientation="right" stroke="#cbd5e1" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900 }} />
                           <Tooltip content={<CustomChartTooltip />} />
                           
                           {infographicConfig.chartType === 'Bar' && <Bar yAxisId="left" name={infographicConfig.primaryMetric} dataKey={primaryKey} fill="#bae6fd" radius={[10, 10, 0, 0]} barSize={28} />}
                           {infographicConfig.chartType === 'Line' && <Line yAxisId="left" name={infographicConfig.primaryMetric} type="monotone" dataKey={primaryKey} stroke="#bae6fd" strokeWidth={5} dot={{ r: 6, fill: '#bae6fd' }} />}
                           {infographicConfig.chartType === 'Area' && <Area yAxisId="left" name={infographicConfig.primaryMetric} type="monotone" dataKey={primaryKey} fill="url(#livePrimary)" stroke="#bae6fd" strokeWidth={4} />}

                           {infographicConfig.secondaryMetric && (
                             <>
                               {infographicConfig.overlayMode === 'Line' && <Line yAxisId="right" name={infographicConfig.secondaryMetric} type="monotone" dataKey={secondaryKey} stroke="#fda4af" strokeWidth={4} dot={{ r: 5, fill: '#fda4af' }} />}
                               {infographicConfig.overlayMode === 'Bar' && <Bar yAxisId="right" name={infographicConfig.secondaryMetric} dataKey={secondaryKey} fill="#fda4af" radius={[4, 4, 0, 0]} barSize={12} />}
                               {infographicConfig.overlayMode === 'Scatter' && <Scatter yAxisId="right" name={infographicConfig.secondaryMetric} dataKey={secondaryKey} fill="#fda4af" />}
                             </>
                           )}
                           
                           <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ paddingTop: '50px' }} />
                        </ComposedChart>
                      )}
                   </ResponsiveContainer>
                </div>
              </div>

              <div className="mt-16 border-t border-slate-50 pt-6 flex items-center justify-between opacity-30">
                 <div className="flex items-center gap-2">
                    <Sparkles size={12} />
                    <span className="text-[9px] font-black uppercase tracking-[0.2em]">PulseSync Analytics Engine</span>
                 </div>
                 <span className="text-[9px] font-black uppercase tracking-[0.2em]">{new Date().toLocaleDateString()}</span>
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`flex h-screen overflow-hidden bg-slate-50 font-sans`}>
      
      {/* SIDEBAR */}
      <aside className={`w-72 ${activeSegment === 'Infographic' ? 'hidden' : 'hidden md:flex'} flex-col border-r transition-all duration-300 overflow-y-auto bg-white border-slate-200 scrollbar-none`}>
        <div className="p-8 flex items-center gap-3 mb-4">
           <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
              <Zap size={22} fill="white" />
           </div>
           <div>
              <span className={`text-xl font-black block tracking-tighter leading-none text-slate-900`}>PulseSync</span>
              <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest mt-1.5 flex items-center gap-1">
                <Sparkles size={10} /> Pro Insight
              </span>
           </div>
        </div>

        <div className="px-6 mb-8">
           <div className={`p-4 rounded-[24px] flex items-center gap-4 bg-slate-50 border border-slate-100`}>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex-shrink-0 p-0.5 shadow-md">
                 <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                    <User size={20} className="text-slate-500" />
                 </div>
              </div>
              <div className="overflow-hidden">
                 <p className="text-xs font-black truncate text-slate-900">Samarjeet G.</p>
                 <p className="text-[10px] text-slate-500 font-bold tracking-tight">Personalized Engine Active</p>
              </div>
           </div>
        </div>

        <nav className="flex-1 px-6 space-y-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4 mb-4">Core Dimensions</p>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSegment(item.id as Segment)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-[20px] transition-all group ${
                activeSegment === item.id 
                ? 'bg-blue-600 text-white shadow-2xl shadow-blue-500/30 font-black' 
                : `text-slate-500 hover:bg-white hover:shadow-lg hover:text-blue-600`
              }`}
            >
              <item.icon size={20} className={activeSegment === item.id ? 'text-white' : 'group-hover:scale-110 transition-transform duration-300'} />
              <span className="text-sm font-bold tracking-tight">{item.id}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN VIEW */}
      <main className={`flex-1 flex flex-col min-w-0 overflow-hidden`}>
        
        {/* HEADER */}
        <header className={`h-24 ${activeSegment === 'Infographic' ? 'hidden' : 'flex'} border-b items-center justify-between px-10 shrink-0 bg-white border-slate-200 backdrop-blur-3xl z-20`}>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-2">{activeSegment} Control</h1>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-none">Garmin Live Bridge Active</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl shadow-inner">
              {['7D', '30D', '3M'].map(f => (
                <button 
                  key={f}
                  onClick={() => setTimeFilter(f)}
                  className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all duration-300 ${timeFilter === f ? 'bg-white text-blue-600 shadow-md transform scale-105' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            
            <div className="h-8 w-px bg-slate-200" />

            <button 
              onClick={handleCreateInfographic}
              className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-2xl shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition-all"
            >
              <Zap size={18} className="text-yellow-400" fill="currentColor" />
              Create infographic
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-12 relative scrollbar-none">
           <AnimatePresence mode="wait">
              <motion.div 
                key={activeSegment}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {activeSegment === 'Home' ? renderHomeContent() : 
                 activeSegment === 'Sleep' ? renderSleepContent() : 
                 activeSegment === 'Activity' ? renderActivityContent() :
                 activeSegment === 'Calendar' ? renderCalendarContent() :
                 renderInfographicCreator()}
              </motion.div>
           </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
