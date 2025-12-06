import { useEffect, useRef, useState } from 'react';
import { Save, Code, Moon, Sun, Menu, Terminal, Play, Box } from 'lucide-react';
import { ReactFlowProvider } from 'reactflow';
import WorkflowCanvas from './components/WorkflowCanvas';
import ConsolePanel from './components/ConsolePanel';
import JsonEditor from './components/JsonEditor';
import FloatingPalette from './components/molecules/FloatingPalette';
import WorkflowSheet from './components/molecules/WorkflowSheet';
import RightPanel from './components/molecules/RightPanel';
import { TooltipProvider } from './components/ui/tooltip';
import { Button } from './components/ui/button';
import { useWorkflowStore } from './store/workflowStore';

export default function App() {
    const {
        workflows,
        selectedId,
        selectedStep,
        rightPanelOpen,
        logs,
        viewMode,
        showConsole,
        darkMode,
        setSelectedId,
        setSelectedStep,
        setRightPanelOpen,
        setViewMode,
        setShowConsole,
        toggleDarkMode,
        addLog,
        clearLogs,
        updateWorkflow,
        addStep,
        addWorkflow,
        saveWorkflows
    } = useWorkflowStore();

    const menuRef = useRef(null);
    const [menuOpen, setMenuOpen] = useState(false);

    const currentWorkflow = workflows.find(w => w.id === selectedId);

    useEffect(() => {
        const root = window.document.documentElement;
        if (darkMode) {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [darkMode]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuOpen(false);
            }
        };
        if (menuOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [menuOpen]);



    return (
        <TooltipProvider>
            <div className="flex h-screen bg-slate-50 dark:bg-[#101622] font-sans overflow-hidden text-slate-900 dark:text-slate-200">
                <div className="flex-1 flex flex-col relative min-w-0">
                    <header className="h-14 bg-white dark:bg-[#111318] border-b border-slate-200 dark:border-[#282e39] flex items-center justify-between px-4 z-40 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 font-bold text-lg text-blue-600 dark:text-blue-500">
                                <Box size={24} className="fill-current" />
                                <span>eCore</span>
                            </div>
                            
                            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2" />
                            <div className="relative" ref={menuRef}>
                                <button 
                                    onClick={() => setMenuOpen(!menuOpen)}
                                    className="flex flex-col items-start hover:bg-slate-100 dark:hover:bg-slate-800/50 py-1 px-3 rounded-md transition-colors"
                                >
                                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                        {currentWorkflow?.name} <span className="text-[10px] bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-1.5 rounded">v{currentWorkflow?.version || '1.0'}</span>
                                    </span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                                        {currentWorkflow?.json?.description}
                                    </span>
                                </button>

                                {menuOpen && (
                                    <div className="absolute top-full left-0 mt-2 bg-white dark:bg-[#181b21] border border-slate-200 dark:border-[#282e39] rounded-xl shadow-2xl min-w-[240px] z-50 overflow-hidden ring-1 ring-black/5">
                                        <WorkflowSheet
                                            workflows={workflows}
                                            selectedId={selectedId}
                                            onSelect={(id) => { setSelectedId(id); setMenuOpen(false); }}
                                            onAdd={() => { addWorkflow(); setMenuOpen(false); }}
                                            onClose={() => setMenuOpen(false)}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon" onClick={() => setShowConsole(!showConsole)} title="Toggle Console">
                                <Terminal size={18} className={showConsole ? "text-blue-500" : ""} />
                            </Button>
                            
                            <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
                                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                            </Button>

                            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

                            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                                <button 
                                    onClick={() => setViewMode('visual')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'visual' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                                >
                                    Canvas
                                </button>
                                <button 
                                    onClick={() => setViewMode('json')}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${viewMode === 'json' ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                                >
                                    JSON
                                </button>
                            </div>

                            <Button variant="default" size="sm" className="bg-[#135bec] hover:bg-[#135bec]/90 text-white shadow-lg shadow-[#135bec]/20" onClick={saveWorkflows}>
                                <Save size={16} /> <span className="ml-1">Save</span>
                            </Button>
                            
                            <Button variant="outline" size="sm" className="border-[#135bec] text-[#135bec] hover:bg-[#135bec]/10">
                                <Play size={16} /> 
                            </Button>
                        </div>
                    </header>

                    <div className="flex-1 relative flex overflow-hidden bg-slate-50 dark:bg-[#101622]">
                        {viewMode === 'visual' ? (
                            <>
                                <div className="flex-1 relative h-full">
                                    {currentWorkflow ? (
                                        <ReactFlowProvider>
                                            <WorkflowCanvas
                                                workflow={currentWorkflow}
                                                onUpdate={(json) => updateWorkflow(selectedId, json)}
                                                onSelect={(id) => { 
                                                    setSelectedStep(id); 
                                                    if(id) setRightPanelOpen(true); 
                                                }}
                                                selectedStep={selectedStep}
                                            />
                                        </ReactFlowProvider>
                                    ) : <div className="flex items-center justify-center h-full text-gray-400">Select Workflow</div>}
                                    {showConsole && <ConsolePanel logs={logs} onClear={clearLogs} />}
                                </div>
                                {rightPanelOpen && (
                                    <RightPanel
                                        stepId={selectedStep}
                                    />
                                )}
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col h-full">
                                <JsonEditor
                                    json={currentWorkflow?.json}
                                    onUpdate={(json) => updateWorkflow(selectedId, json)}
                                    onError={(e) => e && addLog(e, 'error')}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {viewMode === 'visual' && <FloatingPalette onAddStep={addStep} />}
            </div>
        </TooltipProvider>
    );
}