import { getStepIcon } from '../../utils/workflow';
import { Button } from '../ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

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

export default function FloatingPalette({ onAddStep }) {
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50">
      <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl shadow-black/20 p-2.5">
        <div className="flex items-center gap-1.5">
          {STEP_TYPES.map(({ type, label }) => {
            const style = getStepIcon(type);
            const Icon = style.icon;
            return (
              <Tooltip key={type}>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => onAddStep(type)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/reactflow', type);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    draggable
                    size="icon"
                    variant="outline"
                    className="h-10 w-10 cursor-grab active:cursor-grabbing"
                  >
                    <Icon size={18} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
    </div>
  );
}
