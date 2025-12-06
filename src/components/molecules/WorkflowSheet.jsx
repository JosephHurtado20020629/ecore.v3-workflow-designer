import { Plus } from 'lucide-react';
import { Button } from '../ui/button';

export default function WorkflowSheet({ workflows, selectedId, onSelect, onAdd, onClose }) {
  return (
    <div className="p-2">
      <div className="space-y-1">
        {workflows.map(w => (
          <button
            key={w.id}
            onClick={() => onSelect(w.id)}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
              selectedId === w.id
                ? 'bg-[#135bec] text-white'
                : 'hover:bg-slate-100 dark:hover:bg-[#181b21] text-slate-700 dark:text-slate-200'
            }`}
          >
            <div className="font-semibold">{w.name}</div>
            <div className="text-[10px] opacity-70 truncate">{w.json?.description || 'No description'}</div>
          </button>
        ))}
      </div>
      <div className="mt-2 pt-2 border-t border-slate-200 dark:border-[#282e39]">
        <Button variant="ghost" size="sm" onClick={onAdd} className="w-full justify-start text-xs">
          <Plus size={14} className="mr-2" />
          New Workflow
        </Button>
      </div>
    </div>
  );
}
