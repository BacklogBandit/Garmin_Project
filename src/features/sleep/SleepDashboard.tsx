import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, ComposedChart, LineChart, CartesianGrid, XAxis, YAxis, 
  Tooltip, Bar, Line, Scatter, Legend
} from 'recharts';
import { 
  Moon, Zap, Heart, Activity, Beer, ChevronDown, Check
} from 'lucide-react';
import { WellnessData } from '../../../shared/types';
import { COLORS } from '../../constants';
import { 
  SectionHeader, Card, CustomChartTooltip, CustomVerticalXAxisTick
} from '../../components/UIComponents';
import { mockWellnessData as allWellnessData } from '../../mockData';

interface SleepDashboardProps {
  pinnedItems: string[];
  hiddenItems: string[];
  activeMenuId: number | null;
  setActiveMenuId: (id: number | null) => void;
  togglePin: (id: string) => void;
  handleEditSystemItem: (id: string) => void;
  mockWellnessData: WellnessData[];
  renderSavedCharts: (section: string) => React.ReactNode;
}

// Helper to get week number
function getWeekNumber(d: Date) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

export default function SleepDashboard({
  pinnedItems, hiddenItems, activeMenuId, setActiveMenuId, togglePin,
  handleEditSystemItem, mockWellnessData, renderSavedCharts
}: SleepDashboardProps) {

  const isPinned = (id: string) => pinnedItems.includes(id);
  const isHidden = (id: string) => hiddenItems.includes(id);

  // Timeframe calculation for KPIs
  const days = mockWellnessData.length; // 7, 30, or 90
  const startIdx = Math.max(0, allWellnessData.length - 2 * days);
  const endIdx = allWellnessData.length - days;
  const prevPeriod = allWellnessData.slice(startIdx, endIdx);

  // Graph 1 Selections
  const [showAlcohol, setShowAlcohol] = useState(true);
  const [showRHR, setShowRHR] = useState(true);
  const [showHRV, setShowHRV] = useState(true);

  // Graph 2 Selections
  const [trendType, setTrendType] = useState<'Monthly' | 'Weekly'>('Monthly');
  
  const availableYears = Array.from(new Set(allWellnessData.map(d => new Date(d.date).getFullYear()))).sort((a, b) => b - a).map(String);
  const availableMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const availableWeeksMap = new Map<string, string>();
  allWellnessData.forEach(d => {
    const dateObj = new Date(d.date);
    const wk = getWeekNumber(dateObj);
    
    const day = dateObj.getDay() || 7;
    const startOfWeek = new Date(dateObj);
    startOfWeek.setDate(dateObj.getDate() - day + 1);
    const endOfWeek = new Date(dateObj);
    endOfWeek.setDate(dateObj.getDate() - day + 7);

    if (startOfWeek.getMonth() !== endOfWeek.getMonth()) {
      const mStr = dateObj.toLocaleDateString('en-US', { month: 'short' });
      availableWeeksMap.set(`Week ${wk}`, `Week ${wk} (${mStr})`);
    } else {
      availableWeeksMap.set(`Week ${wk}`, `Week ${wk}`);
    }
  });
  const availableWeeks = Array.from(availableWeeksMap.values());

  const [baseMonth, setBaseMonth] = useState('March');
  const [baseYear, setBaseYear] = useState('2026');
  const [compMonth, setCompMonth] = useState('April');
  const [compYear, setCompYear] = useState('2026');

  const [baseWeek, setBaseWeek] = useState(availableWeeks[0] || 'Week 10 (Mar)');
  const [baseWeekYear, setBaseWeekYear] = useState('2026');
  const [compWeek, setCompWeek] = useState(availableWeeks[4] || 'Week 14 (Apr)');
  const [compWeekYear, setCompWeekYear] = useState('2026');

  // KPI Calculations
  const calculateAverages = (data: WellnessData[]) => {
    let scoreSum = 0, scoreCount = 0;
    let durationSum = 0, durationCount = 0;
    let remSum = 0, remCount = 0;
    let hrvSum = 0, hrvCount = 0;

    data.forEach(d => {
      if (d.overallScore != null) { scoreSum += d.overallScore; scoreCount++; }
      if (d.sleepDuration != null) { durationSum += d.sleepDuration; durationCount++; }
      if (d.remDurationMinutes != null) { remSum += d.remDurationMinutes; remCount++; }
      if (d.hrv != null) { hrvSum += d.hrv; hrvCount++; }
    });

    return {
      score: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0,
      duration: durationCount > 0 ? durationSum / durationCount : 0,
      rem: remCount > 0 ? remSum / remCount : 0,
      hrv: hrvCount > 0 ? Math.round(hrvSum / hrvCount) : 0,
    };
  };

  const currAverages = calculateAverages(mockWellnessData);
  const prevAverages = calculateAverages(prevPeriod);

  const getChange = (curr: number, prev: number) => {
    if (prev === 0) return 0;
    return Math.round(((curr - prev) / prev) * 100);
  };

  const formatDuration = (hoursDecimal: number) => {
    const hrs = Math.floor(hoursDecimal);
    const mins = Math.round((hoursDecimal - hrs) * 60);
    return `${hrs}h ${mins}m`;
  };

  const formatRem = (mins: number) => {
    const hrs = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    return hrs > 0 ? `${hrs}h ${m}m` : `${m}m`;
  };

  // Graph 1 Data Prep
  const sleepChartData = useMemo(() => {
    return mockWellnessData.map(d => {
      const dateObj = new Date(d.date);
      let displayX = '';
      if (days === 7) {
        displayX = d.dayOfWeek;
      } else if (days === 30) {
        displayX = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else {
        // days === 90 (3M view)
        // Pass raw date string to XAxis, the CustomVerticalXAxisTick will format it bi-weekly
        displayX = d.date;
      }

      return {
        ...d,
        displayX,
        alcoholY: d.alcoholConsumed ? (d.overallScore || 0) + 5 : null // Render mug on top of bar
      };
    });
  }, [mockWellnessData, days]);

  // Graph 2 Data Prep
  const trendChartData = useMemo(() => {
    const data: any[] = [];
    const points = trendType === 'Monthly' ? 31 : 7;
    
    for (let i = 1; i <= points; i++) {
      data.push({ xLabel: trendType === 'Monthly' ? `Day ${i}` : `Day ${i}` });
    }

    // Filter baseline data
    const baselineData = allWellnessData.filter(d => {
      const date = new Date(d.date);
      if (trendType === 'Monthly') {
        return availableMonths[date.getMonth()] === baseMonth && date.getFullYear().toString() === baseYear;
      } else {
        const day = date.getDay() || 7;
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - day + 1);
        const endOfWeek = new Date(date);
        endOfWeek.setDate(date.getDate() - day + 7);
        let matchWeekStr = `Week ${getWeekNumber(date)}`;
        if (startOfWeek.getMonth() !== endOfWeek.getMonth()) {
          matchWeekStr += ` (${date.toLocaleDateString('en-US', { month: 'short' })})`;
        }
        return matchWeekStr === baseWeek && date.getFullYear().toString() === baseWeekYear;
      }
    });

    // Filter compare data
    const compData = allWellnessData.filter(d => {
      const date = new Date(d.date);
      if (trendType === 'Monthly') {
        return availableMonths[date.getMonth()] === compMonth && date.getFullYear().toString() === compYear;
      } else {
        const day = date.getDay() || 7;
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - day + 1);
        const endOfWeek = new Date(date);
        endOfWeek.setDate(date.getDate() - day + 7);
        let matchWeekStr = `Week ${getWeekNumber(date)}`;
        if (startOfWeek.getMonth() !== endOfWeek.getMonth()) {
          matchWeekStr += ` (${date.toLocaleDateString('en-US', { month: 'short' })})`;
        }
        return matchWeekStr === compWeek && date.getFullYear().toString() === compWeekYear;
      }
    });

    // Map scores to xLabel index
    baselineData.forEach((d, idx) => {
      if (idx < points) data[idx].baselineScore = d.overallScore ?? null;
    });
    
    compData.forEach((d, idx) => {
      if (idx < points) data[idx].compScore = d.overallScore ?? null;
    });

    return data;
  }, [trendType, baseMonth, baseYear, compMonth, compYear, baseWeek, baseWeekYear, compWeek, compWeekYear]);

  const renderBeerMug = (props: any) => {
    const { cx, cy } = props;
    if (cx == null || cy == null) return null;
    return (
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize={16}>
        🍺
      </text>
    );
  };

  const renderDropdown = (val: string, setter: (v: string) => void, options: string[]) => (
    <div className="relative group inline-block">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-blue-300 transition-colors">
        <span className="text-[10px] font-bold text-slate-700">{val}</span>
        <ChevronDown size={12} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
      </div>
      <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-100 shadow-xl rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 max-h-48 overflow-y-auto scrollbar-none">
        {options.map(o => (
          <div key={o} onClick={() => setter(o)} className="px-3 py-2 text-[10px] font-bold text-slate-600 hover:bg-blue-50 hover:text-blue-600 cursor-pointer">
            {o}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-24">
      {/* KPI CARDS */}
      <div className="grid grid-cols-12 gap-6">
        {/* KPI Card 1: Period Averages */}
        <Card className="col-span-12 md:col-span-8 bg-white border-slate-100 shadow-xl p-8 rounded-[32px]">
          <SectionHeader title={`Period Averages (${days}D)`} tooltip="Average sleep metrics across the selected timeframe." />
          <div className="grid grid-cols-3 gap-6 mt-6">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sleep Score</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-slate-900">{currAverages.score}</p>
                <span className={`text-[11px] font-bold ${getChange(currAverages.score, prevAverages.score) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {getChange(currAverages.score, prevAverages.score) >= 0 ? '+' : ''}{getChange(currAverages.score, prevAverages.score)}%
                </span>
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sleep Duration</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-slate-900">{formatDuration(currAverages.duration)}</p>
                <span className={`text-[11px] font-bold ${getChange(currAverages.duration, prevAverages.duration) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {getChange(currAverages.duration, prevAverages.duration) >= 0 ? '+' : ''}{getChange(currAverages.duration, prevAverages.duration)}%
                </span>
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">REM Duration</p>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black text-slate-900">{formatRem(currAverages.rem)}</p>
                <span className={`text-[11px] font-bold ${getChange(currAverages.rem, prevAverages.rem) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {getChange(currAverages.rem, prevAverages.rem) >= 0 ? '+' : ''}{getChange(currAverages.rem, prevAverages.rem)}%
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* KPI Card 2: HRV Average */}
        <Card className="col-span-12 md:col-span-4 bg-white border-slate-100 shadow-xl p-8 rounded-[32px] flex flex-col justify-center">
          <SectionHeader title={`HRV (${days}D)`} tooltip="Heart Rate Variability average." />
          <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100 mt-6">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Avg HRV</p>
            <div className="flex items-baseline gap-2">
              <p className="text-4xl font-black text-blue-600">{currAverages.hrv}<span className="text-lg text-blue-400 ml-1">ms</span></p>
              <span className={`text-[11px] font-bold ${getChange(currAverages.hrv, prevAverages.hrv) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {getChange(currAverages.hrv, prevAverages.hrv) >= 0 ? '+' : ''}{getChange(currAverages.hrv, prevAverages.hrv)}%
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* GRAPH 1: SLEEP TRACKER */}
        {!isHidden('sleep-tracker') && (
          <Card className="col-span-12 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all">
             <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                <SectionHeader 
                  title={`Sleep Tracker (${days}D)`} 
                  tooltip="Sleep score vs duration, with multi-select overlays for HRV, Resting HR, and Alcohol consumption."
                  pinned={isPinned('sleep-tracker')}
                  onPin={() => togglePin('sleep-tracker')}
                  onEdit={() => handleEditSystemItem('sleep-tracker')}
                />
                
                {/* Selections / Toggles */}
                <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                  <button onClick={() => setShowAlcohol(!showAlcohol)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showAlcohol ? 'bg-amber-100 text-amber-700' : 'bg-white text-slate-400'}`}>
                    <Beer size={12} /> Alcohol {showAlcohol && <Check size={12} />}
                  </button>
                  <button onClick={() => setShowRHR(!showRHR)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showRHR ? 'bg-rose-100 text-rose-700' : 'bg-white text-slate-400'}`}>
                    <Heart size={12} /> Resting HR {showRHR && <Check size={12} />}
                  </button>
                  <button onClick={() => setShowHRV(!showHRV)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${showHRV ? 'bg-blue-100 text-blue-700' : 'bg-white text-slate-400'}`}>
                    <Activity size={12} /> HRV {showHRV && <Check size={12} />}
                  </button>
                </div>
             </div>

             <div className="h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                   <ComposedChart data={sleepChartData} margin={{ top: 20, right: 10, left: 30, bottom: days > 7 ? 40 : 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="displayX" 
                        stroke="#64748b" 
                        axisLine={false} 
                        tickLine={false} 
                        interval={days > 30 ? 0 : 'preserveEnd'}
                        tick={days > 7 ? <CustomVerticalXAxisTick /> : { fontSize: 9, fontWeight: 900 }} 
                      />
                      
                      {/* Left Axis: Sleep Score (0-100) */}
                      <YAxis orientation="left" domain={[0, 100]} stroke="#64748b" width={40} tick={{ fontSize: 9, fontWeight: 900 }} />
                      
                      {/* Right Axis: Duration (0-12) */}
                      <YAxis yAxisId="y2" orientation="right" domain={[0, 12]} stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900 }} unit="h" />
                      
                      {/* Hidden Axes for RHR and HRV scaling */}
                      <YAxis yAxisId="rhr" hide domain={[30, 120]} />
                      <YAxis yAxisId="hrv" hide domain={[10, 150]} />

                      <Tooltip content={<CustomChartTooltip />} />
                      <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '10px', fontWeight: 800, paddingBottom: '10px' }} iconType="circle" />
                      
                      <Bar name="Sleep Score" dataKey="overallScore" fill="#cbd5e1" radius={[6, 6, 0, 0]} barSize={days === 7 ? 16 : days === 30 ? 6 : 4} />
                      <Line yAxisId="y2" name="Duration" type="monotone" dataKey="sleepDuration" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff' }} />
                      
                      {showRHR && <Line yAxisId="rhr" name="Resting HR" type="monotone" dataKey="restingHeartRate" stroke="#f43f5e" strokeWidth={2} strokeDasharray="5 5" dot={false} />}
                      {showHRV && <Line yAxisId="hrv" name="HRV" type="monotone" dataKey="hrv" stroke="#d946ef" strokeWidth={2} strokeDasharray="5 5" dot={false} />}
                      
                      {showAlcohol && <Scatter name="Alcohol Consumed" dataKey="alcoholY" fill="transparent" shape={renderBeerMug} />}
                   </ComposedChart>
                </ResponsiveContainer>
             </div>
          </Card>
        )}

        {/* GRAPH 2: SLEEP TREND COMPARISON */}
        {!isHidden('sleep-compare') && (
          <Card className="col-span-12 bg-white border-slate-100 shadow-xl p-8 rounded-[40px] transition-all">
             <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 mb-10">
                <SectionHeader 
                  title="Sleep Trend Comparison" 
                  tooltip="Compare historical sleep score trends across distinct periods."
                  pinned={isPinned('sleep-compare')}
                  onPin={() => togglePin('sleep-compare')}
                  onEdit={() => handleEditSystemItem('sleep-compare')}
                />
                
                <div className="flex flex-wrap items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                   {/* Master Pill Selector */}
                   <div className="flex bg-white rounded-xl shadow-sm p-1 border border-slate-200">
                      <button onClick={() => setTrendType('Monthly')} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${trendType === 'Monthly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}>Monthly</button>
                      <button onClick={() => setTrendType('Weekly')} className={`px-4 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${trendType === 'Weekly' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}>Weekly</button>
                   </div>
                   
                   <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>
                   
                   <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Baseline:</span>
                      {trendType === 'Monthly' ? (
                        <>
                          {renderDropdown(baseMonth, setBaseMonth, availableMonths)}
                          {renderDropdown(baseYear, setBaseYear, availableYears)}
                        </>
                      ) : (
                        <>
                          {renderDropdown(baseWeek, setBaseWeek, availableWeeks)}
                          {renderDropdown(baseWeekYear, setBaseWeekYear, availableYears)}
                        </>
                      )}
                      
                      <span className="text-[9px] font-black text-slate-300 uppercase mx-2">VS</span>
                      
                      <span className="text-[9px] font-black text-slate-900 uppercase tracking-widest">Compare:</span>
                      {trendType === 'Monthly' ? (
                        <>
                          {renderDropdown(compMonth, setCompMonth, availableMonths)}
                          {renderDropdown(compYear, setCompYear, availableYears)}
                        </>
                      ) : (
                        <>
                          {renderDropdown(compWeek, setCompWeek, availableWeeks)}
                          {renderDropdown(compWeekYear, setCompWeekYear, availableYears)}
                        </>
                      )}
                   </div>
                </div>
             </div>
             <div className="flex items-center gap-8 mt-2 mb-6 ml-4">
                <div className="flex flex-col">
                   <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Baseline Avg</span>
                   <span className="text-2xl font-black text-rose-500">
                     {Math.round(trendChartData.reduce((acc, d) => acc + (d.baselineScore || 0), 0) / (trendChartData.filter(d => d.baselineScore != null).length || 1))}
                   </span>
                </div>
                <div className="flex flex-col">
                   <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Compare Avg</span>
                   <span className="text-2xl font-black text-slate-400">
                     {Math.round(trendChartData.reduce((acc, d) => acc + (d.compScore || 0), 0) / (trendChartData.filter(d => d.compScore != null).length || 1))}
                   </span>
                </div>
             </div>

             <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={trendChartData} margin={{ top: 20, right: 10, left: -20, bottom: trendType === 'Monthly' ? 40 : 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="xLabel" 
                        stroke="#64748b" 
                        axisLine={false} 
                        tickLine={false} 
                        interval={0}
                        tick={trendType === 'Monthly' ? { fontSize: 9, fontWeight: 900, angle: -90, textAnchor: 'end', dx: -5, dy: 5 } : { fontSize: 9, fontWeight: 900 }} 
                      />
                      <YAxis domain={[0, 100]} stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 900 }} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Legend verticalAlign="top" align="right" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 800 }} />
                      
                      <Line 
                        name="Baseline Period" 
                        type="monotone" 
                        dataKey="baselineScore" 
                        stroke="#ef4444" 
                        strokeWidth={4} 
                        connectNulls={false}
                        dot={{ r: 3, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
                        activeDot={{ r: 6 }} 
                      />
                      <Line 
                        name="Compare To Period" 
                        type="monotone" 
                        dataKey="compScore" 
                        stroke="#94a3b8" 
                        strokeWidth={3} 
                        connectNulls={false}
                        dot={{ r: 3, fill: '#94a3b8', strokeWidth: 1, stroke: '#fff' }} 
                        activeDot={{ r: 5 }} 
                      />
                   </LineChart>
                </ResponsiveContainer>
             </div>
          </Card>
        )}

        {/* SAVED CUSTOM CHARTS */}
        {renderSavedCharts('Sleep')}
      </div>
    </div>
  );
}
