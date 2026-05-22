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

export const CustomVerticalXAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const value = payload.value;

  // Handle HomeDashboard week format with month in brackets (e.g. "W14 (Apr)")
  if (typeof value === 'string' && value.includes('(')) {
    const parts = value.split(' (');
    const mainText = parts[0];
    const subText = '(' + parts[1]; 
    return (
      <g transform={`translate(${x},${y})`}>
        <text x={-5} y={5} textAnchor="end" transform="rotate(-90)" fontSize={9} fontWeight={900} fill="#64748b">
          {mainText}
          <tspan fill="#1e3a8a"> {subText}</tspan>
        </text>
      </g>
    );
  }

  // Handle SleepDashboard 3M raw date strings (YYYY-MM-DD)
  if (typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const parts = value.split('-');
    const day = parseInt(parts[2], 10);
    
    // Only show text for 1st and 15th of the month, otherwise just a dash
    if (day === 1 || day === 15) {
      // Create date safely without timezone shift for formatting month
      const dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return (
        <g transform={`translate(${x},${y})`}>
          <text x={-5} y={5} textAnchor="end" transform="rotate(-90)" fontSize={9} fontWeight={900} fill="#64748b">
            {formattedDate}
          </text>
        </g>
      );
    } else {
      return (
        <g transform={`translate(${x},${y})`}>
          <text x={-5} y={5} textAnchor="end" transform="rotate(-90)" fontSize={9} fontWeight={900} fill="#cbd5e1">
            -
          </text>
        </g>
      );
    }
  }

  // Fallback for standard values (e.g. 30D view dates)
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={-5} y={5} textAnchor="end" transform="rotate(-90)" fontSize={9} fontWeight={900} fill="#64748b">
        {value}
      </text>
    </g>
  );
};
