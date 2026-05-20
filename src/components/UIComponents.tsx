import React from 'react';
import { 
  Info, TrendingUp, TrendingDown, Clock, Sparkles, Pin, Pencil, Trash2, MoreVertical, Heart
} from 'lucide-react';

export const TooltipIcon = ({ content }: { content: string }) => (
  <div className="group relative inline-block ml-2 cursor-help">
    <Info size={14} className="text-slate-400 hover:text-blue-500 transition-colors" />
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-3 bg-slate-900 text-white text-[10px] rounded-xl shadow-2xl z-50 pointer-events-none border border-slate-700 leading-relaxed font-medium">
      {content}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900"></div>
    </div>
  </div>
);

export const SectionHeader = ({ 
  title, 
  tooltip, 
  pinned, 
  onPin, 
  onEdit, 
  onDelete,
  isMenuOpen,
  onMenuToggle,
  extraControls,
  dark = false
}: { 
  title: string, 
  tooltip?: string, 
  pinned?: boolean, 
  onPin?: (e: React.MouseEvent) => void,
  onEdit?: () => void,
  onDelete?: () => void,
  isMenuOpen?: boolean,
  onMenuToggle?: (e: React.MouseEvent) => void,
  extraControls?: React.ReactNode,
  dark?: boolean
}) => (
  <div className={`flex justify-between items-start mb-6 relative z-[50]`}>
    <div className="flex flex-col min-w-0 flex-1">
      <div className="flex items-center">
        <h3 className={`text-lg font-bold truncate ${dark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
        {tooltip && <TooltipIcon content={tooltip} />}
      </div>
      {extraControls && <div className="mt-2">{extraControls}</div>}
    </div>
    <div className="flex gap-2 items-center flex-shrink-0 ml-4">
      {onPin && (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onPin(e);
          }}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${pinned ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/30' : (dark ? 'bg-white/10 border-white/20 text-white/40 hover:text-white hover:bg-white/20' : 'bg-white border-slate-200 text-slate-400 hover:text-blue-600 hover:bg-white shadow-sm hover:border-blue-200')}`}
          title={pinned ? "Unpin from Home" : "Pin to Home"}
        >
          <Pin size={16} fill={pinned ? 'currentColor' : 'none'} strokeWidth={2.5} />
        </button>
      )}
      
      {(onEdit || onDelete || onMenuToggle) && (
        <div className="relative">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (onMenuToggle) onMenuToggle(e);
            }}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer shadow-sm ${isMenuOpen ? (dark ? 'bg-white border-white text-slate-900' : 'bg-slate-900 border-slate-900 text-white') : (dark ? 'bg-white/10 border-white/20 text-white/40 hover:text-white hover:bg-white/20' : 'bg-white border-slate-200 text-slate-400 hover:text-slate-900 hover:bg-white hover:border-slate-400')}`}
          >
            <MoreVertical size={16} strokeWidth={2.5} />
          </button>
          
          {isMenuOpen && (
            <div 
              className="absolute right-0 mt-3 w-52 bg-white border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.15)] rounded-2xl overflow-hidden py-2 z-[100] animate-in fade-in zoom-in duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              {onEdit && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit();
                  }}
                  className="w-full text-left px-5 py-3.5 text-[10px] font-black uppercase text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors group"
                >
                  <div className="p-1.5 bg-slate-100 rounded-lg text-slate-400 group-hover:text-blue-500 transition-colors">
                    <Pencil size={14} />
                  </div>
                  Edit Configuration
                </button>
              )}
              {onDelete && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete();
                  }}
                  className="w-full text-left px-5 py-3.5 text-[10px] font-black uppercase text-rose-600 hover:bg-rose-50 flex items-center gap-3 transition-colors group border-t border-slate-50"
                >
                  <div className="p-1.5 bg-rose-50 rounded-lg text-rose-400 group-hover:text-rose-600 transition-colors">
                    <Trash2 size={14} />
                  </div>
                  Delete Permanently
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  </div>
);

export const DeltaTicker = ({ value, label, isGood }: { value: string, label: string, isGood: boolean }) => (
  <div className="flex items-center gap-1.5 mt-1">
    <div className={`flex items-center text-[10px] font-black ${isGood ? 'text-emerald-500' : 'text-rose-500'}`}>
      {isGood ? <TrendingUp size={10} className="mr-0.5" /> : <TrendingDown size={10} className="mr-0.5" />}
      {value}
    </div>
    <span className="text-[10px] text-slate-400 font-bold uppercase">{label}</span>
  </div>
);

export const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={`p-6 rounded-[32px] border bg-white border-slate-200 shadow-sm transition-all ${className}`} {...props}>
    {children}
  </div>
);

export const AIInsightCard = ({ title, insight, icon: Icon, colorClass }: { title: string, insight: string, icon: any, colorClass: string }) => (
  <Card className={`${colorClass} border-none relative overflow-hidden group shadow-lg`}>
    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
      <Icon size={72} className="text-white" />
    </div>
    <div className="relative z-10">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
          <Sparkles size={18} className="text-yellow-300" />
        </div>
        <h4 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{title}</h4>
      </div>
      <p className="text-sm font-bold text-white/90 leading-relaxed max-w-[85%]">
        {insight}
      </p>
      <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-white/60">
        <Clock size={12} />
        <span>UPDATED 2H AGO</span>
      </div>
    </div>
  </Card>
);

export const BeerMugLabel = (props: any) => {
  const { x, y, index, data, offset = 0 } = props;
  const dayData = data[index];
  if (dayData && dayData.hasAlcohol) {
    return (
      <text x={x} y={y - (offset || 15)} fill="#666" textAnchor="middle" fontSize="18">
        🍺
      </text>
    );
  }
  return null;
};

export const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className={`p-4 rounded-2xl border shadow-2xl bg-white border-slate-200 text-slate-900 z-50`}>
        <p className="text-[10px] font-black uppercase text-slate-400 mb-2">{label}</p>
        <div className="space-y-1.5">
          {payload.map((p: any, i: number) => (
            <div key={i} className="flex items-center justify-between gap-8">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color || p.fill }}></div>
                <span className="text-xs font-bold text-slate-600">{p.name || p.dataKey}</span>
              </div>
              <span className="text-xs font-black text-slate-900">
                {p.value && typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};
