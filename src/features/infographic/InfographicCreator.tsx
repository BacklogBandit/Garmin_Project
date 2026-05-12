import React from 'react';
import { 
  BarChart, LineChart, AreaChart, PieChart, ScatterChart, 
  ChevronLeft, Zap, Check, Layout, Database, Type, Eye,
  BarChart3, TrendingUp, AreaChart as AreaIcon, PieChart as PieIcon, Maximize2
} from 'lucide-react';
import { motion } from 'framer-motion';
import { InfographicConfig } from '../../../shared/types';
import { Card } from '../../components/UIComponents';
import UniversalChart from '../../components/charts/UniversalChart';

interface InfographicCreatorProps {
  infographicConfig: InfographicConfig;
  setInfographicConfig: React.Dispatch<React.SetStateAction<InfographicConfig>>;
  setActiveSegment: (segment: any) => void;
  prevSegment: string;
  activeMenuId: number | null;
  setActiveMenuId: (id: number | null) => void;
  handleSaveInfographic: () => void;
  mockWellnessData: any[];
}

export default function InfographicCreator({
  infographicConfig, setInfographicConfig, setActiveSegment, prevSegment,
  activeMenuId, setActiveMenuId, handleSaveInfographic, mockWellnessData
}: InfographicCreatorProps) {
  
  const updateConfig = (key: keyof InfographicConfig, value: any) => {
    setInfographicConfig(prev => ({ ...prev, [key]: value }));
  };

  const chartTypes = [
    { id: 'Bar', icon: BarChart3 },
    { id: 'Line', icon: TrendingUp },
    { id: 'Area', icon: AreaIcon },
    { id: 'Donut', icon: Maximize2 },
    { id: 'Pie', icon: PieIcon },
  ];

  const metrics = ['Steps', 'Sleep Score', 'Resting Heart Rate', 'Calories Burned', 'Body Battery', 'Stress Level', 'HRV'];
  const overlays = ['None', 'Line', 'Bar', 'Scatter'];
  const timeframes = ['7D', '30D', '3M', 'Yearly'];
  const categories = ['Activity Mix', 'Sleep Stages', 'Intensity Distribution'];

  return (
    <div className="h-full flex flex-col md:flex-row gap-10">
      {/* Left Sidebar: Controls */}
      <aside className="w-full md:w-96 flex flex-col gap-8 pb-10">
         <div className="flex items-center gap-6">
            <button 
              onClick={() => setActiveSegment(prevSegment)}
              className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-400 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
            >
              <ChevronLeft size={24} strokeWidth={2.5} />
            </button>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Infographic Designer</h2>
         </div>

         <div className="space-y-8">
            <section>
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Visual Title</label>
               <input 
                 type="text" 
                 value={infographicConfig.title}
                 onChange={(e) => updateConfig('title', e.target.value)}
                 className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-sm font-black text-slate-900 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                 placeholder="Chart Label..."
               />
            </section>

            <section>
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Engine Type</label>
               <div className="grid grid-cols-5 gap-2">
                  {chartTypes.map(type => (
                    <button 
                      key={type.id}
                      onClick={() => updateConfig('chartType', type.id)}
                      className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all ${infographicConfig.chartType === type.id ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-200' : 'bg-white border-slate-200 text-slate-400 hover:border-blue-200 hover:text-blue-600'}`}
                    >
                      <type.icon size={18} />
                      <span className="text-[8px] font-black uppercase">{type.id}</span>
                    </button>
                  ))}
               </div>
            </section>

            {['Donut', 'Pie'].includes(infographicConfig.chartType) ? (
              <section>
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Category Logic</label>
                 <div className="space-y-2">
                    {categories.map(cat => (
                      <button 
                        key={cat}
                        onClick={() => updateConfig('category', cat)}
                        className={`w-full flex items-center justify-between px-5 py-3 rounded-xl border text-[10px] font-black uppercase transition-all ${infographicConfig.category === cat ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'}`}
                      >
                        {cat}
                        {infographicConfig.category === cat && <Check size={12} />}
                      </button>
                    ))}
                 </div>
              </section>
            ) : (
              <>
                <section>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Primary Metric</label>
                   <select 
                     value={infographicConfig.primaryMetric}
                     onChange={(e) => updateConfig('primaryMetric', e.target.value)}
                     className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-sm font-black text-slate-900 appearance-none focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                   >
                     {metrics.map(m => <option key={m} value={m}>{m}</option>)}
                   </select>
                </section>

                <section>
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Overlay Engine</label>
                   <div className="flex bg-slate-100 p-1 rounded-2xl">
                      {overlays.map(o => (
                        <button 
                          key={o}
                          onClick={() => updateConfig('overlayMode', o)}
                          className={`flex-1 py-3 text-[9px] font-black uppercase rounded-xl transition-all ${infographicConfig.overlayMode === o ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                          {o}
                        </button>
                      ))}
                   </div>
                </section>

                {infographicConfig.overlayMode !== 'None' && (
                  <section>
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 block">Secondary Metric</label>
                     <select 
                       value={infographicConfig.secondaryMetric}
                       onChange={(e) => updateConfig('secondaryMetric', e.target.value)}
                       className="w-full bg-white border border-slate-200 rounded-2xl px-6 py-4 text-sm font-black text-slate-900 appearance-none focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                     >
                       {metrics.map(m => <option key={m} value={m}>{m}</option>)}
                     </select>
                  </section>
                )}
              </>
            )}

            <section className="pt-6 border-t border-slate-100">
               <button 
                 onClick={() => updateConfig('pinToHome', !infographicConfig.pinToHome)}
                 className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${infographicConfig.pinToHome ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
               >
                  <div className="flex items-center gap-3">
                     <Layout size={18} />
                     <span className="text-xs font-black uppercase tracking-tight">Pin to Home Dashboard</span>
                  </div>
                  <div className={`w-10 h-6 rounded-full relative transition-colors ${infographicConfig.pinToHome ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                     <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${infographicConfig.pinToHome ? 'right-1' : 'left-1'}`} />
                  </div>
               </button>
            </section>
         </div>

         <button 
           onClick={handleSaveInfographic}
           className="mt-auto w-full py-6 bg-blue-600 text-white rounded-[24px] font-black text-sm shadow-2xl shadow-blue-500/40 hover:bg-blue-700 hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] transition-all flex items-center justify-center gap-3"
         >
           <Zap size={20} className="text-yellow-400" fill="currentColor" />
           Deploy Visual
         </button>
      </aside>

      {/* Right Content: Live Preview */}
      <div className="flex-1">
         <div className="bg-slate-900 rounded-[48px] p-12 h-full shadow-2xl flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
               <Database size={200} className="text-white" />
            </div>
            
            <div className="relative z-10 flex flex-col h-full">
               <div className="flex justify-between items-start mb-12">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                       <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                       <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em]">Designer Live Preview</span>
                    </div>
                    <h3 className="text-5xl font-black text-white tracking-tighter leading-none">{infographicConfig.title || 'Untitled Infographic'}</h3>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 text-white flex items-center gap-3">
                    <Eye size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">{infographicConfig.xAxis} Window</span>
                  </div>
               </div>

               <div className="flex-1 min-h-0 bg-white/5 rounded-[32px] border border-white/5 p-8 backdrop-blur-3xl">
                  <UniversalChart config={infographicConfig} data={mockWellnessData.slice(0, 10)} height="100%" />
               </div>

               <div className="mt-8 grid grid-cols-4 gap-6">
                  <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                     <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Engine</p>
                     <p className="text-sm font-black text-white uppercase">{infographicConfig.chartType}</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                     <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Metric A</p>
                     <p className="text-sm font-black text-white uppercase">{infographicConfig.primaryMetric}</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                     <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Metric B</p>
                     <p className="text-sm font-black text-white uppercase">{infographicConfig.overlayMode !== 'None' ? infographicConfig.secondaryMetric : 'N/A'}</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-3xl border border-white/5">
                     <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Status</p>
                     <p className="text-sm font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                        <Check size={14} /> Ready
                     </p>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
