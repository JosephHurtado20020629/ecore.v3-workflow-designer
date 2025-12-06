import { X } from 'lucide-react';
import { Button } from '../ui/button';
import PropertiesPanel from '../PropertiesPanel';
import { useWorkflowStore } from '../../store/workflowStore';

export default function RightPanel({ stepId }) {
  const { setRightPanelOpen } = useWorkflowStore();

  return (
    <div className="w-96 border-l border-slate-200 dark:border-[#282e39] shadow-2xl bg-white dark:bg-[#111318] flex flex-col h-full transition-colors duration-200 z-30">
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-[#282e39] bg-slate-50/50 dark:bg-[#111318]">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">Configuration</h2>
          <p className="text-xs text-slate-500 dark:text-[#9da6b9] mt-1">
            Properties for <span className="font-mono text-[#135bec]">{stepId}</span>
          </p>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setRightPanelOpen(false)} className="rounded-full h-8 w-8 p-0 text-slate-500 hover:bg-slate-200 dark:hover:bg-[#282e39]">
            <X size={18} />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-6">
        <PropertiesPanel stepId={stepId} />
      </div>

      <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 dark:border-[#282e39] bg-slate-50 dark:bg-[#111318] text-xs">
        <div className="flex items-center gap-2 text-slate-500 dark:text-[#9da6b9]">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Changes saved</span>
        </div>
        <div className="text-slate-400 opacity-50">v3.0.2</div>
      </div>
    </div>
  );
}
