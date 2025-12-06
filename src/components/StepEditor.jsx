import { useState } from 'react';
import './StepEditor.css';

export default function StepEditor({ step, onUpdate, onDelete, onClose }) {
  const [tab, setTab] = useState('basic');

  const update = (field, value) => {
    onUpdate({ [field]: value });
  };

  const updateInput = (key, value) => {
    const newInput = { ...step.input };
    if (value) newInput[key] = value;
    else delete newInput[key];
    update('input', newInput);
  };

  const updateCondition = (index, field, value) => {
    const newConditions = [...step.conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    update('conditions', newConditions);
  };

  const addCondition = () => {
    update('conditions', [...(step.conditions || []), {
      name: 'New Condition',
      parameter: '$',
      operator: 'equals',
      value: '',
      next: '',
      isdefault: false
    }]);
  };

  return (
    <div className="step-editor-overlay" onClick={onClose}>
      <div className="step-editor" onClick={(e) => e.stopPropagation()}>
        <div className="editor-header">
          <h2>Edit Step: {step.id}</h2>
          <button onClick={onClose}>×</button>
        </div>

        <div className="tabs">
          <button className={tab === 'basic' ? 'active' : ''} onClick={() => setTab('basic')}>Basic</button>
          <button className={tab === 'input' ? 'active' : ''} onClick={() => setTab('input')}>Input</button>
          <button className={tab === 'conditions' ? 'active' : ''} onClick={() => setTab('conditions')}>Conditions</button>
          <button className={tab === 'advanced' ? 'active' : ''} onClick={() => setTab('advanced')}>Advanced</button>
        </div>

        <div className="editor-content">
          {tab === 'basic' && (
            <>
              <label>
                ID:
                <input value={step.id} onChange={(e) => update('id', e.target.value)} />
              </label>
              <label>
                Name:
                <input value={step.name || ''} onChange={(e) => update('name', e.target.value)} />
              </label>
              <label>
                Type:
                <select value={step.type} onChange={(e) => update('type', e.target.value)}>
                  <option value="task">Task</option>
                  <option value="gateway">Gateway</option>
                  <option value="remote">Remote</option>
                  <option value="script">Script</option>
                  <option value="rest">REST</option>
                  <option value="transform">Transform</option>
                  <option value="discovery">Discovery</option>
                  <option value="router">Router</option>
                  <option value="app">App (Sub-Process)</option>
                  <option value="ruleengine">Rule Engine</option>
                </select>
              </label>
              <label>
                Source (Bean):
                <input value={step.source || ''} onChange={(e) => update('source', e.target.value)} />
              </label>
              <label>
                Next Step:
                <input value={step.next || ''} onChange={(e) => update('next', e.target.value)} />
              </label>
              <label>
                <input type="checkbox" checked={step.first || false} onChange={(e) => update('first', e.target.checked)} />
                First Step
              </label>
              <label>
                <input type="checkbox" checked={step.end || false} onChange={(e) => update('end', e.target.checked)} />
                End Step
              </label>
            </>
          )}

          {tab === 'input' && (
            <div className="input-section">
              <h3>Input Parameters</h3>
              {Object.entries(step.input || {}).map(([key, val]) => (
                <div key={key} className="input-item">
                  <input value={key} readOnly />
                  <input value={val} onChange={(e) => updateInput(key, e.target.value)} placeholder="$variable or value" />
                  <button onClick={() => updateInput(key, '')}>×</button>
                </div>
              ))}
              <button onClick={() => {
                const key = prompt('Parameter name:');
                if (key) updateInput(key, '$');
              }}>+ Add Parameter</button>
            </div>
          )}

          {tab === 'conditions' && (
            <div className="conditions-section">
              <h3>Conditions (for Gateway/Router)</h3>
              {(step.conditions || []).map((cond, i) => (
                <div key={i} className="condition-item">
                  <input 
                    placeholder="Name" 
                    value={cond.name || ''} 
                    onChange={(e) => updateCondition(i, 'name', e.target.value)} 
                  />
                  <input 
                    placeholder="Parameter ($var)" 
                    value={cond.parameter || ''} 
                    onChange={(e) => updateCondition(i, 'parameter', e.target.value)} 
                  />
                  <select value={cond.operator} onChange={(e) => updateCondition(i, 'operator', e.target.value)}>
                    <option value="equals">equals</option>
                    <option value="notequal">notequal</option>
                    <option value="greater">greater</option>
                    <option value="less">less</option>
                    <option value="contains">contains</option>
                  </select>
                  <input 
                    placeholder="Value" 
                    value={cond.value || ''} 
                    onChange={(e) => updateCondition(i, 'value', e.target.value)} 
                  />
                  <input 
                    placeholder="Next Step" 
                    value={cond.next || ''} 
                    onChange={(e) => updateCondition(i, 'next', e.target.value)} 
                  />
                  <label>
                    <input 
                      type="checkbox" 
                      checked={cond.isdefault || false} 
                      onChange={(e) => updateCondition(i, 'isdefault', e.target.checked)} 
                    />
                    Default
                  </label>
                  <button onClick={() => update('conditions', step.conditions.filter((_, idx) => idx !== i))}>×</button>
                </div>
              ))}
              <button onClick={addCondition}>+ Add Condition</button>
            </div>
          )}

          {tab === 'advanced' && (
            <>
              <label>
                On Fail:
                <select value={step.onfail || 'END'} onChange={(e) => update('onfail', e.target.value)}>
                  <option value="END">END</option>
                  <option value="CONTINUE">CONTINUE</option>
                  <option value="COMPENSATE">COMPENSATE</option>
                  <option value="EXIT">EXIT</option>
                </select>
              </label>
              <label>
                Compensate Step:
                <input value={step.compensate || ''} onChange={(e) => update('compensate', e.target.value)} />
              </label>
              <label>
                Output Alias (JSON):
                <textarea 
                  value={JSON.stringify(step.output?.alias || {}, null, 2)} 
                  onChange={(e) => {
                    try {
                      update('output', { alias: JSON.parse(e.target.value) });
                    } catch {}
                  }}
                  rows={5}
                />
              </label>
              <label>
                Properties (JSON):
                <textarea 
                  value={JSON.stringify(step.properties || {}, null, 2)} 
                  onChange={(e) => {
                    try {
                      update('properties', JSON.parse(e.target.value));
                    } catch {}
                  }}
                  rows={5}
                />
              </label>
            </>
          )}
        </div>

        <div className="editor-footer">
          <button className="delete" onClick={() => { onDelete(); onClose(); }}>Delete Step</button>
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
