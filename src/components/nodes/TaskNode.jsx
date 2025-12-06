import { Handle, Position } from 'reactflow';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils';

export default function TaskNode({ data, selected }) {
  const { step, style } = data;
  const Icon = style.icon;

  const typeColors = {
    task: "text-emerald-500 bg-emerald-500/10",
    gateway: "text-amber-500 bg-amber-500/10",
    rest: "text-blue-500 bg-blue-500/10",
    remote: "text-purple-500 bg-purple-500/10",
    script: "text-pink-500 bg-pink-500/10",
    default: "text-slate-400 bg-slate-800"
  };

  const themeClass = typeColors[step.type] || typeColors.default;

  return (
    <div className={cn(
      "w-60 rounded-xl transition-all duration-200 group relative",
      "bg-white dark:bg-[#181b21]",
      "border-2",
      selected 
        ? "border-[#135bec] ring-4 ring-[#135bec]/20" 
        : "border-transparent dark:border-[#282e39] hover:dark:border-[#135bec]/50",
      "shadow-xl shadow-black/10"
    )}>
      
      <div className="flex items-center gap-3 p-3 border-b border-slate-100 dark:border-[#282e39]">
        <div className={cn(
          "size-10 rounded-lg flex items-center justify-center transition-colors",
          themeClass
        )}>
          <Icon size={20} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
            {step.name}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-[#9da6b9] font-mono truncate">
            ID: {step.id}
          </div>
        </div>

        <div className="size-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
      </div>

      <div className="p-2 bg-slate-50 dark:bg-[#13161c] rounded-b-xl flex justify-between items-center">
        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider pl-1">
          {step.type}
        </span>
        {step.source && (
          <span className="text-[10px] bg-slate-200 dark:bg-[#282e39] text-slate-600 dark:text-slate-300 px-1.5 py-0.5 rounded truncate max-w-[100px]">
            {step.source}
          </span>
        )}
      </div>

      <Handle 
        type="target" 
        position={Position.Left} 
        className="w-3 h-3 !bg-slate-400 dark:!bg-slate-500 !border-2 !border-white dark:!border-[#181b21] -ml-1.5 hover:!bg-[#135bec] transition-colors" 
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        className="w-3 h-3 !bg-slate-400 dark:!bg-slate-500 !border-2 !border-white dark:!border-[#181b21] -mr-1.5 hover:!bg-[#135bec] transition-colors" 
      />
    </div>
  );
}
