import { useRef, useEffect, useState } from 'react';
import { Terminal, Eraser, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';

export default function ConsolePanel({ logs, onClear }) {
  const scrollRef = useRef(null);
  const [isOpen, setIsOpen] = useState(true);
  
  useEffect(() => { 
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; 
  }, [logs]);
  
  if (logs.length === 0) return null;
  
  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 z-10">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-100 dark:bg-slate-800 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        <span className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
          <Terminal size={12}/> Console ({logs.length})
        </span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onClear(); }}>
            <Eraser size={12} />
          </Button>
          {isOpen ? <ChevronDown size={12}/> : <ChevronUp size={12}/>}
        </div>
      </div>
      {isOpen && <div ref={scrollRef} className="max-h-48 overflow-y-auto p-2 space-y-1">
        {logs.map((l, i) => (
          <div key={i} className={`text-xs font-mono flex gap-2 ${
            l.type === 'error' ? 'text-red-600 dark:text-red-400' :
            l.type === 'warn' ? 'text-amber-600 dark:text-amber-400' :
            l.type === 'success' ? 'text-green-600 dark:text-green-400' :
            'text-slate-600 dark:text-slate-400'
          }`}>
            <span className="text-slate-400 dark:text-slate-500">[{new Date(l.ts).toLocaleTimeString()}]</span>
            <span>{l.msg}</span>
          </div>
        ))}
      </div>}
    </div>
  );
}
