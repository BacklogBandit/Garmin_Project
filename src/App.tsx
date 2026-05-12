import React, { useState, useEffect, useMemo } from 'react';
import { 
  Zap, User, Home, Moon, Activity, Calendar, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WellnessData, Segment, ActivityLog, InfographicConfig } from '../shared/types';
import { mockWellnessData, mockActivityStacked, mockSleepComparison, mockActivityLogs } from './mockData';
import { 
  SYSTEM_CHARTS_CONFIG, 
  DEFAULT_CONFIG,
  formatTime
} from './constants';
import { 
  Card, SectionHeader 
} from './components/UIComponents';

// Feature Components
import HomeDashboard from './features/dashboard/HomeDashboard';
import SleepDashboard from './features/sleep/SleepDashboard';
import ActivityDashboard from './features/activity/ActivityDashboard';
import WellnessCalendar from './features/calendar/WellnessCalendar';
import InfographicCreator from './features/infographic/InfographicCreator';
import UniversalChart from './components/charts/UniversalChart';
import AIInsightBox from './components/AIInsightBox';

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
      setSavedCharts(prev => ({
        ...prev,
        Home: prev.Home.filter(c => c.id !== chart.id)
      }));
      return;
    }
    const isAlreadyPinned = savedCharts.Home.some(c => c.id === chart.id);
    if (isAlreadyPinned) {
      setSavedCharts(prev => ({
        ...prev,
        Home: prev.Home.filter(c => c.id !== chart.id)
      }));
    } else {
      setSavedCharts(prev => ({
        ...prev,
        Home: [...prev.Home, { ...chart }]
      }));
    }
  };
  
  // Feature States
  const [showRHR, setShowRHR] = useState(true);
  const [showHRV, setShowHRV] = useState(true);
  const [showHabits, setShowHabits] = useState(true);

  const [basePeriod, setBasePeriod] = useState('March');
  const [baseYear, setBaseYear] = useState('2026');
  const [currPeriod, setCurrPeriod] = useState('April');
  const [currYear, setCurrYear] = useState('2026');
  const [comparisonType, setComparisonType] = useState<'Month' | 'Week'>('Month');

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const weeks = ['Week 14', 'Week 15', 'Week 16', 'Week 17', 'Week 18'];
  const years = ['2024', '2025', '2026'];
  const activeSelectionList = comparisonType === 'Month' ? months : weeks;

  const comparisonBaseline = `${basePeriod} ${baseYear}`;
  const comparisonCurrent = `${currPeriod} ${currYear}`;

  const [selectedDay, setSelectedDay] = useState<WellnessData | null>(mockWellnessData[10]);
  const [hiddenItems, setHiddenItems] = useState<string[]>([]);

  // --- GLOBAL FILTER ENGINE ---
  const filteredWellnessData = useMemo(() => {
    const days = timeFilter === '7D' ? 7 : timeFilter === '30D' ? 30 : 90;
    return mockWellnessData.slice(-days);
  }, [timeFilter]);

  const filteredActivityLogs = useMemo(() => {
    const days = timeFilter === '7D' ? 7 : timeFilter === '30D' ? 30 : 90;
    // Map activities to the same window as wellness data
    const lastWellnessDay = mockWellnessData[mockWellnessData.length - 1];
    if (!lastWellnessDay) return mockActivityLogs;
    
    const cutoff = new Date(lastWellnessDay.fullDate || '');
    cutoff.setDate(cutoff.getDate() - days);
    
    return mockActivityLogs.filter(log => new Date(log.date) >= cutoff);
  }, [timeFilter]);

  const filteredActivityCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredWellnessData.forEach(day => {
      if (day.activityType) {
        counts[day.activityType] = (counts[day.activityType] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredWellnessData]);

  const filteredMonthlyStats = useMemo(() => {
    const data = filteredWellnessData;
    if (data.length === 0) return { totalSteps: 0, totalCalories: 0, avgHRV: 0, totalDistance: 0, avgSleepScore: 0, avgRHR: 0 };
    const totalSteps = data.reduce((acc, day) => acc + day.steps, 0);
    const totalCalories = data.reduce((acc, day) => acc + (day.caloriesBurned || 0), 0);
    const totalDistance = data.reduce((acc, day) => acc + (day.distance || 0), 0);
    const avgHRV = Math.round(data.reduce((acc, day) => acc + (day.hrv || 0), 0) / data.length);
    const avgSleepScore = Math.round(data.reduce((acc, day) => acc + (day.sleepScore || 0), 0) / data.length);
    const avgRHR = Math.round(data.reduce((acc, day) => acc + (day.rhr || 0), 0) / data.length);
    return { totalSteps, totalCalories, avgHRV, totalDistance, avgSleepScore, avgRHR };
  }, [filteredWellnessData]);

  const togglePin = (id: string) => {
    setPinnedItems(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
  };

  const handleHideItem = (id: string) => {
    setHiddenItems(prev => [...prev, id]);
  };

  const handleEditSystemItem = (id: string) => {
    const systemConfig = SYSTEM_CHARTS_CONFIG[id] || {};
    setInfographicConfig({ ...DEFAULT_CONFIG, ...systemConfig, pinToHome: pinnedItems.includes(id) });
    setPrevSegment(activeSegment);
    setActiveSegment('Infographic');
    setEditingChartId(null);
  };

  const navItems = [
    { id: 'Home', icon: Home },
    { id: 'Sleep', icon: Moon },
    { id: 'Activity', icon: Activity },
    { id: 'Calendar', icon: Calendar },
  ];

  // --- CONTENT RENDERERS ---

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
              <UniversalChart config={chart} data={mockWellnessData.slice(0, 10)} height={280} />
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
        {charts.map(chart => (
           <div key={chart.id} className="col-span-12 md:col-span-6">
              <Card className="bg-white border-slate-200 p-8 rounded-[2.5rem]">
                <SectionHeader 
                  title={chart.title} 
                  id={chart.id.toString()}
                  isPinned={pinnedItems.includes(chart.id.toString())}
                  onPin={() => togglePin(chart.id.toString())}
                  onEdit={() => handleEditInfographic(chart, section)}
                  onDelete={() => handleDeleteInfographic(chart.id, section)}
                />
                <UniversalChart config={chart} data={filteredWellnessData} height={300} />
              </Card>
           </div>
        ))}
      </div>
    );
  };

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
            <p className="text-[9px] font-black text-blue-500 uppercase tracking-tight">Window Avg: {filteredMonthlyStats.avgSleepScore}</p>
          </div>
          <div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Heart Rate (RHR)</p>
            <div className="flex items-baseline gap-1 mb-1">
              <p className="text-4xl font-black text-rose-500 font-sans leading-none">{day.rhr}</p>
              <span className="text-[10px] font-black text-slate-400 uppercase">bpm</span>
            </div>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tight">Window Avg: {filteredMonthlyStats.avgRHR} BPM</p>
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

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      {/* SIDEBAR */}
      <aside className={`w-72 ${activeSegment === 'Infographic' ? 'hidden' : 'hidden md:flex'} flex-col border-r bg-white border-slate-200 overflow-y-auto scrollbar-none`}>
        <div className="p-8 flex items-center gap-3 mb-4">
           <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
              <Zap size={22} fill="white" />
           </div>
           <div>
              <span className="text-xl font-black block tracking-tighter leading-none text-slate-900">PulseSync</span>
              <span className="text-[9px] font-black uppercase text-blue-500 tracking-widest mt-1.5 flex items-center gap-1">
                <Sparkles size={10} /> Pro Insight
              </span>
           </div>
        </div>
        <div className="px-6 mb-8">
           <div className="p-4 rounded-[24px] flex items-center gap-4 bg-slate-50 border border-slate-100">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 p-0.5 shadow-md">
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
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSegment(item.id as Segment)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-[20px] transition-all group ${
                activeSegment === item.id 
                ? 'bg-blue-600 text-white shadow-2xl shadow-blue-500/30 font-black' 
                : 'text-slate-500 hover:bg-white hover:shadow-lg hover:text-blue-600'
              }`}
            >
              <item.icon size={20} />
              <span className="text-sm font-bold tracking-tight">{item.id}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* MAIN VIEW */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* HEADER */}
        <header className={`h-24 ${activeSegment === 'Infographic' ? 'flex' : 'flex'} border-b items-center justify-between px-10 bg-white border-slate-200 z-20`}>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-slate-900 tracking-tighter leading-none mb-2">{activeSegment} Control</h1>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
               <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-none">Garmin Live Bridge Active</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl">
              {['7D', '30D', '3M'].map(f => (
                <button key={f} onClick={() => setTimeFilter(f)} className={`px-6 py-2.5 text-[10px] font-black rounded-xl transition-all ${timeFilter === f ? 'bg-white text-blue-600 shadow-md transform scale-105' : 'text-slate-400 hover:text-slate-600'}`}>
                  {f}
                </button>
              ))}
            </div>
            <button onClick={handleCreateInfographic} className="flex items-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-2xl shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition-all">
              <Zap size={18} className="text-yellow-400" fill="currentColor" />
              Create infographic
            </button>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-12 scrollbar-none">
           <AnimatePresence mode="wait">
              <motion.div key={activeSegment} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                {activeSegment !== 'Infographic' && (
                  <div className="mb-10">
                    <AIInsightBox 
                      data={filteredWellnessData} 
                      context={`${activeSegment} Analysis (${timeFilter})`} 
                    />
                  </div>
                )}

                {activeSegment === 'Home' && (
                  <HomeDashboard 
                    pinnedItems={pinnedItems} hiddenItems={hiddenItems} activeMenuId={activeMenuId} setActiveMenuId={setActiveMenuId} togglePin={togglePin}
                    handleEditSystemItem={handleEditSystemItem} monthlyStats={filteredMonthlyStats} mockWellnessData={filteredWellnessData} showHabits={showHabits}
                    mockActivityStacked={mockActivityStacked} sleepConsistencyData={sleepConsistencyData} activityCounts={filteredActivityCounts}
                    mockSleepComparison={mockSleepComparison} comparisonBaseline={comparisonBaseline} comparisonCurrent={comparisonCurrent} renderSavedCharts={renderSavedCharts}
                  />
                )}
                {activeSegment === 'Sleep' && (
                  <SleepDashboard 
                    pinnedItems={pinnedItems} hiddenItems={hiddenItems} activeMenuId={activeMenuId} setActiveMenuId={setActiveMenuId} togglePin={togglePin}
                    handleEditSystemItem={handleEditSystemItem} handleHideItem={handleHideItem} showHabits={showHabits} setShowHabits={setShowHabits}
                    showRHR={showRHR} setShowRHR={setShowRHR} showHRV={showHRV} setShowHRV={setShowHRV} mockWellnessData={filteredWellnessData}
                    comparisonType={comparisonType} setComparisonType={setComparisonType} basePeriod={basePeriod} setBasePeriod={setBasePeriod}
                    currPeriod={currPeriod} setCurrPeriod={setCurrPeriod} baseYear={baseYear} setBaseYear={setBaseYear} currYear={currYear} setCurrYear={setCurrYear}
                    activeSelectionList={activeSelectionList} years={years} mockSleepComparison={mockSleepComparison} comparisonBaseline={comparisonBaseline}
                    comparisonCurrent={comparisonCurrent} monthlyStats={filteredMonthlyStats} sleepConsistencyData={sleepConsistencyData} avgConsistency={avgConsistency} renderSavedCharts={renderSavedCharts}
                  />
                )}
                {activeSegment === 'Activity' && (
                  <ActivityDashboard 
                    mockActivityLogs={filteredActivityLogs} selectedActivityId={selectedActivityId} setSelectedActivityId={setSelectedActivityId} renderSavedCharts={renderSavedCharts}
                  />
                )}
                {activeSegment === 'Calendar' && (
                  <WellnessCalendar 
                    mockWellnessData={filteredWellnessData} selectedDay={selectedDay} setSelectedDay={setSelectedDay} monthlyStats={filteredMonthlyStats}
                    togglePin={togglePin} pinnedItems={pinnedItems} handleEditSystemItem={handleEditSystemItem} handleHideItem={handleHideItem}
                    activeMenuId={activeMenuId} setActiveMenuId={setActiveMenuId} activityCounts={filteredActivityCounts} renderDayDetails={renderDayDetails} renderSavedCharts={renderSavedCharts}
                  />
                )}
                {activeSegment === 'Infographic' && (
                  <InfographicCreator 
                    infographicConfig={infographicConfig} setInfographicConfig={setInfographicConfig} setActiveSegment={setActiveSegment}
                    prevSegment={prevSegment} activeMenuId={activeMenuId} setActiveMenuId={setActiveMenuId} handleSaveInfographic={handleSaveInfographic} mockWellnessData={filteredWellnessData}
                  />
                )}
              </motion.div>
           </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
