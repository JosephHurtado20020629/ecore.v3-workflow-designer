import { Plus, Layers } from 'lucide-react';
import { getStepIcon } from '../utils/workflow';

const STEP_TYPES = [
  { type: 'task', label: 'Task' },
  { type: 'gateway', label: 'Gateway' },
  { type: 'remote', label: 'Remote' },
  { type: 'script', label: 'Script' },
  { type: 'ruleengine', label: 'Rules' },
  { type: 'rest', label: 'REST' },
  { type: 'transform', label: 'Transform' },
  { type: 'discovery', label: 'Discovery' },
  { type: 'router', label: 'Router' },
  { type: 'app', label: 'Sub-Flow' }
];

export default function StepPalette({ onAddStep }) {
  return (
    <div className="w-16 bg-gradient-to-b from-slate-800 to-slate-900 border-r border-slate-700 shadow-2xl flex flex-col h-full overflow-y-auto z-40">
      <div className="p-2 border-b border-slate-700 bg-slate-900">
        <div className="flex items-center justify-center">
          <Layers size={20} className="text-blue-400" />
        </div>
      </div>
      
      <div className="flex-1 p-1.5 space-y-1.5">
        {STEP_TYPES.map(({ type, label }) => {
          const style = getStepIcon(type);
          const Icon = style.icon;
          
          return (
            <button
              key={type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('application/reactflow', type);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onClick={() => onAddStep(type)}
              title={label}
              className="w-full aspect-square p-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 transition-all group flex items-center justify-center cursor-grab active:cursor-grabbing"
            >
              <Icon size={18} className="text-slate-300 group-hover:text-blue-400 transition-colors" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
