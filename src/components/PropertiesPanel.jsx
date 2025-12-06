import { Trash2, Plus, X } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select } from './ui/select';
import { Textarea } from './ui/textarea';
import { STEP_TYPES, ONFAIL_STRATEGIES, GATEWAY_OPERATORS } from '../schemas/stepSchema';
import { useWorkflowStore } from '../store/workflowStore';
import { produce } from 'immer';

export default function PropertiesPanel({ stepId }) {
  const { workflows, selectedId, updateWorkflow, setRightPanelOpen, addLog } = useWorkflowStore();
  const workflow = workflows.find(w => w.id === selectedId);
  const step = workflow?.json?.steps?.[stepId];

  if (!step) return null;

  const update = (field, value) => {
    const newJson = produce(workflow.json, draft => {
      draft.steps[stepId][field] = value;
    });
    updateWorkflow(selectedId, newJson);
  };

  const updateInput = (key, value) => {
    const newJson = produce(workflow.json, draft => {
      if (!draft.steps[stepId].input) draft.steps[stepId].input = {};
      if (value === null) {
        delete draft.steps[stepId].input[key];
      } else {
        draft.steps[stepId].input[key] = value;
      }
    });
    updateWorkflow(selectedId, newJson);
  };

  const updateProperty = (key, value) => {
    const newJson = produce(workflow.json, draft => {
      if (!draft.steps[stepId].properties) draft.steps[stepId].properties = {};
      if (value === null) {
        delete draft.steps[stepId].properties[key];
      } else {
        draft.steps[stepId].properties[key] = value;
      }
    });
    updateWorkflow(selectedId, newJson);
  };

  const updateCondition = (index, field, value) => {
    const newJson = produce(workflow.json, draft => {
      if (!draft.steps[stepId].conditions) draft.steps[stepId].conditions = [];
      if (!draft.steps[stepId].conditions[index]) {
        draft.steps[stepId].conditions[index] = { name: '', next: '' };
      }
      draft.steps[stepId].conditions[index][field] = value;
    });
    updateWorkflow(selectedId, newJson);
  };

  const addCondition = () => {
    const newJson = produce(workflow.json, draft => {
      if (!draft.steps[stepId].conditions) draft.steps[stepId].conditions = [];
      draft.steps[stepId].conditions.push({ name: 'New', parameter: '', operator: '==', value: '', next: '' });
    });
    updateWorkflow(selectedId, newJson);
  };

  const deleteCondition = (index) => {
    const newJson = produce(workflow.json, draft => {
      draft.steps[stepId].conditions.splice(index, 1);
    });
    updateWorkflow(selectedId, newJson);
  };

  const deleteStep = () => {
    const newJson = produce(workflow.json, draft => {
      delete draft.steps[stepId];
      Object.values(draft.steps).forEach(s => {
        if (s.next === stepId) s.next = '';
        if (s.compensate === stepId) s.compensate = '';
        if (s.conditions) s.conditions = s.conditions.filter(c => c.next !== stepId);
      });
    });
    updateWorkflow(selectedId, newJson);
    setRightPanelOpen(false);
    addLog(`Deleted step ${stepId}`, 'warn');
  };

  const isGateway = ['gateway', 'router'].includes(step.type);
  const needsSource = ['task', 'remote', 'ruleengine', 'app', 'flow', 'rest', 'script', 'lambda', 'transform', 'discovery'].includes(step.type);

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4 space-y-4">
      {/* Basic */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase text-slate-500">Basic</h3>
        
        <div className="space-y-1.5">
          <Label className="text-[10px]">ID</Label>
          <Input value={step.id} disabled className="text-xs font-mono" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[10px]">Name</Label>
          <Input value={step.name || ''} onChange={e => update('name', e.target.value)} className="text-xs" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-[10px]">Type</Label>
          <Select value={step.type} onChange={e => update('type', e.target.value)}>
            {STEP_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-[10px]">Description</Label>
          <Textarea value={step.description || ''} onChange={e => update('description', e.target.value)} className="text-xs min-h-[60px]" />
        </div>

        {needsSource && (
          <div className="space-y-1.5">
            <Label className="text-[10px]">Source</Label>
            <Input 
              value={step.source || ''} 
              onChange={e => update('source', e.target.value)} 
              placeholder={step.type === 'script' ? 'JavaScript code' : step.type === 'rest' ? 'URL or $variable' : 'Bean/Service/Path'}
              className="text-xs font-mono" 
            />
          </div>
        )}

        {step.type === 'script' && (
          <div className="space-y-1.5">
            <Label className="text-[10px]">Script Code</Label>
            <Textarea 
              value={step.source || ''} 
              onChange={e => update('source', e.target.value)} 
              placeholder="wm.result = wm.amount * 1.18;"
              className="text-xs font-mono min-h-[100px]" 
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={step.first || false} onChange={e => update('first', e.target.checked)} />
            First Step
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={step.end || false} onChange={e => update('end', e.target.checked)} />
            End Step
          </label>
        </div>
      </div>

      {/* Flow Control */}
      {!isGateway && (
        <div className="space-y-3 border-t pt-4">
          <h3 className="text-xs font-bold uppercase text-slate-500">Flow Control</h3>
          
          <div className="space-y-1.5">
            <Label className="text-[10px]">Next Step</Label>
            <Select value={step.next || ''} onChange={e => update('next', e.target.value)}>
              <option value="">None (End)</option>
              {Object.keys(workflow.json.steps).filter(id => id !== stepId).map(id => (
                <option key={id} value={id}>{workflow.json.steps[id].name || id}</option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px]">On Fail</Label>
            <Select value={step.onfail || 'END'} onChange={e => update('onfail', e.target.value)}>
              {ONFAIL_STRATEGIES.map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>

          {step.onfail === 'COMPENSATE' && (
            <div className="space-y-1.5">
              <Label className="text-[10px]">Compensate Step</Label>
              <Select value={step.compensate || ''} onChange={e => update('compensate', e.target.value)}>
                <option value="">None</option>
                {Object.keys(workflow.json.steps).filter(id => id !== stepId).map(id => (
                  <option key={id} value={id}>{workflow.json.steps[id].name || id}</option>
                ))}
              </Select>
            </div>
          )}
        </div>
      )}

      {/* REST Configuration */}
      {step.type === 'rest' && (
        <div className="space-y-3 border-t pt-4">
          <h3 className="text-xs font-bold uppercase text-slate-500">REST Configuration</h3>
          
          <div className="space-y-1.5">
            <Label className="text-[10px]">Method *</Label>
            <Select value={step.input?.method || 'GET'} onChange={e => updateInput('method', e.target.value)}>
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
              <option value="PATCH">PATCH</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px]">Endpoint (optional if source set)</Label>
            <Input 
              value={step.input?.endpoint || ''} 
              onChange={e => updateInput('endpoint', e.target.value)} 
              placeholder="https://api.example.com or $variable"
              className="text-xs font-mono" 
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px]">Body</Label>
            <Textarea 
              value={step.input?.body || ''} 
              onChange={e => updateInput('body', e.target.value)} 
              placeholder='{"key": "$variable"}'
              className="text-xs font-mono min-h-[80px]" 
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px]">Headers</Label>
            <Textarea 
              value={step.input?.headers || ''} 
              onChange={e => updateInput('headers', e.target.value)} 
              placeholder='{"Content-Type": "application/json"}'
              className="text-xs font-mono min-h-[60px]" 
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label className="text-[10px]">Conn Timeout</Label>
              <Input 
                value={step.input?.connectionTimeout || ''} 
                onChange={e => updateInput('connectionTimeout', e.target.value)} 
                placeholder="5000"
                className="text-xs" 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px]">Socket Timeout</Label>
              <Input 
                value={step.input?.socketTimeout || ''} 
                onChange={e => updateInput('socketTimeout', e.target.value)} 
                placeholder="30000"
                className="text-xs" 
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px]">Mgr Timeout</Label>
              <Input 
                value={step.input?.managerTimeout || ''} 
                onChange={e => updateInput('managerTimeout', e.target.value)} 
                placeholder="30000"
                className="text-xs" 
              />
            </div>
          </div>
        </div>
      )}

      {/* Input Parameters */}
      {!isGateway && step.type !== 'rest' && (
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-500">Input</h3>
            <Button variant="ghost" size="sm" onClick={() => updateInput(`param_${Date.now()}`, '')} className="h-6 text-xs">
              <Plus size={12} className="mr-1" />Add
            </Button>
          </div>

          {Object.entries(step.input || {}).map(([key, value]) => (
            <div key={key} className="flex gap-2 items-start bg-slate-50 dark:bg-[#181b21] p-2 rounded">
              <div className="flex-1 space-y-1">
                <Input 
                  value={key} 
                  onChange={e => {
                    const v = step.input[key];
                    updateInput(key, null);
                    updateInput(e.target.value, v);
                  }}
                  className="text-xs font-mono h-7" 
                />
                <Input 
                  value={value} 
                  onChange={e => updateInput(key, e.target.value)} 
                  placeholder="$variable or value"
                  className="text-xs font-mono h-7" 
                />
              </div>
              <Button variant="ghost" size="icon" onClick={() => updateInput(key, null)} className="h-7 w-7 mt-0.5">
                <X size={12} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Conditions */}
      {isGateway && (
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase text-slate-500">Conditions</h3>
            <Button variant="ghost" size="sm" onClick={addCondition} className="h-6 text-xs">
              <Plus size={12} className="mr-1" />Add
            </Button>
          </div>

          {(step.conditions || []).map((cond, idx) => (
            <div key={idx} className="bg-slate-50 dark:bg-[#181b21] p-3 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold">Condition {idx + 1}</span>
                <Button variant="ghost" size="icon" onClick={() => deleteCondition(idx)} className="h-6 w-6">
                  <X size={12} />
                </Button>
              </div>
              
              <Input 
                value={cond.name || ''} 
                onChange={e => updateCondition(idx, 'name', e.target.value)} 
                placeholder="Name"
                className="text-xs h-7" 
              />
              
              <Input 
                value={cond.parameter || ''} 
                onChange={e => updateCondition(idx, 'parameter', e.target.value)} 
                placeholder="$variable"
                className="text-xs font-mono h-7" 
              />
              
              <div className="grid grid-cols-2 gap-2">
                <Select value={cond.operator || '=='} onChange={e => updateCondition(idx, 'operator', e.target.value)}>
                  {GATEWAY_OPERATORS.map(op => <option key={op} value={op}>{op}</option>)}
                </Select>
                <Input 
                  value={cond.value || ''} 
                  onChange={e => updateCondition(idx, 'value', e.target.value)} 
                  placeholder="Value"
                  className="text-xs h-7" 
                />
              </div>
              
              <Select value={cond.next || ''} onChange={e => updateCondition(idx, 'next', e.target.value)}>
                <option value="">Next...</option>
                {Object.keys(workflow.json.steps).filter(id => id !== stepId).map(id => (
                  <option key={id} value={id}>{workflow.json.steps[id].name || id}</option>
                ))}
              </Select>

              <div className="flex gap-2">
                <label className="flex items-center gap-1 text-[10px] text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={cond.isdefault || false} onChange={e => updateCondition(idx, 'isdefault', e.target.checked)} />
                  Default
                </label>
                <label className="flex items-center gap-1 text-[10px] text-slate-700 dark:text-slate-300">
                  <input type="checkbox" checked={cond.end || false} onChange={e => updateCondition(idx, 'end', e.target.checked)} />
                  End
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Output Aliases */}
      <div className="space-y-3 border-t pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase text-slate-500">Output Aliases</h3>
          <Button variant="ghost" size="sm" onClick={() => {
            const newJson = produce(workflow.json, draft => {
              if (!draft.steps[stepId].output) draft.steps[stepId].output = { alias: {} };
              if (!draft.steps[stepId].output.alias) draft.steps[stepId].output.alias = {};
              draft.steps[stepId].output.alias[`field_${Date.now()}`] = '';
            });
            updateWorkflow(selectedId, newJson);
          }} className="h-6 text-xs">
            <Plus size={12} className="mr-1" />Add
          </Button>
        </div>
        <p className="text-[9px] text-slate-500 dark:text-slate-400">Rename output variables: originalName → aliasName</p>
        
        {Object.entries(step.output?.alias || {}).map(([key, value]) => (
          <div key={key} className="flex gap-2 items-center bg-slate-50 dark:bg-[#181b21] p-2 rounded">
            <Input 
              value={key} 
              onChange={e => {
                const v = step.output.alias[key];
                const newJson = produce(workflow.json, draft => {
                  delete draft.steps[stepId].output.alias[key];
                  draft.steps[stepId].output.alias[e.target.value] = v;
                });
                updateWorkflow(selectedId, newJson);
              }}
              placeholder="Original field"
              className="text-xs font-mono h-7 flex-1" 
            />
            <span className="text-slate-400">→</span>
            <Input 
              value={value} 
              onChange={e => {
                const newJson = produce(workflow.json, draft => {
                  draft.steps[stepId].output.alias[key] = e.target.value;
                });
                updateWorkflow(selectedId, newJson);
              }}
              placeholder="Alias name"
              className="text-xs font-mono h-7 flex-1" 
            />
            <Button variant="ghost" size="icon" onClick={() => {
              const newJson = produce(workflow.json, draft => {
                delete draft.steps[stepId].output.alias[key];
              });
              updateWorkflow(selectedId, newJson);
            }} className="h-7 w-7">
              <X size={12} />
            </Button>
          </div>
        ))}
      </div>

      {/* Properties */}
      <div className="space-y-3 border-t pt-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase text-slate-500">Properties</h3>
          <Button variant="ghost" size="sm" onClick={() => updateProperty(`prop_${Date.now()}`, '')} className="h-6 text-xs">
            <Plus size={12} className="mr-1" />Add
          </Button>
        </div>
        <p className="text-[9px] text-slate-500 dark:text-slate-400">Additional variables added to WorkingMemory</p>
        
        {Object.entries(step.properties || {}).map(([key, value]) => (
          <div key={key} className="flex gap-2 items-start bg-slate-50 dark:bg-[#181b21] p-2 rounded">
            <div className="flex-1 space-y-1">
              <Input 
                value={key} 
                onChange={e => {
                  const v = step.properties[key];
                  updateProperty(key, null);
                  updateProperty(e.target.value, v);
                }}
                className="text-xs font-mono h-7" 
              />
              <Input 
                value={value} 
                onChange={e => updateProperty(key, e.target.value)} 
                className="text-xs font-mono h-7" 
              />
            </div>
            <Button variant="ghost" size="icon" onClick={() => updateProperty(key, null)} className="h-7 w-7 mt-0.5">
              <X size={12} />
            </Button>
          </div>
        ))}
      </div>

      {/* Delete */}
      <div className="border-t pt-4">
        <Button variant="destructive" size="sm" className="w-full" onClick={deleteStep}>
          <Trash2 size={14} className="mr-2" />Delete Step
        </Button>
      </div>
    </div>
  );
}
