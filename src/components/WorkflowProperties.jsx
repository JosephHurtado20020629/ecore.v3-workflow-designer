import { useState } from 'react';
import './WorkflowProperties.css';

export default function WorkflowProperties({ workflow, onChange }) {
  const [expanded, setExpanded] = useState(true);

  const update = (field, value) => {
    onChange({ ...workflow, [field]: value });
  };

  const updateOutput = (key, value) => {
    const newOutput = { ...workflow.output };
    if (value) newOutput[key] = value;
    else delete newOutput[key];
    update('output', newOutput);
  };

  const updatePaths = (key, value) => {
    const newPaths = { ...workflow.paths };
    if (value) newPaths[key] = value;
    else delete newPaths[key];
    update('paths', newPaths);
  };

  const addParam = () => {
    const param = prompt('Parameter name:');
    if (param) update('requiredParams', [...(workflow.requiredParams || []), param]);
  };

  return (
    <div className="workflow-props">
      <h3 onClick={() => setExpanded(!expanded)}>
        Workflow Properties {expanded ? '▼' : '▶'}
      </h3>
      {expanded && (
        <div className="props-content">
          <label>
            ID:
            <input value={workflow.id || ''} onChange={(e) => update('id', e.target.value)} />
          </label>
          
          <label>
            Description:
            <input value={workflow.description || ''} onChange={(e) => update('description', e.target.value)} />
          </label>
          
          <label>
            Initial Step:
            <select value={workflow.initialStep || ''} onChange={(e) => update('initialStep', e.target.value)}>
              <option value="">Select...</option>
              {workflow.steps && Object.keys(workflow.steps).map(id => (
                <option key={id} value={id}>{id}</option>
              ))}
            </select>
          </label>

          <div className="section">
            <h4>Required Parameters</h4>
            {workflow.requiredParams?.map((param, i) => (
              <div key={i} className="param-item">
                <span>{param}</span>
                <button onClick={() => update('requiredParams', workflow.requiredParams.filter((_, idx) => idx !== i))}>×</button>
              </div>
            ))}
            <button onClick={addParam}>+ Add</button>
          </div>

          <div className="section">
            <h4>Output Mapping</h4>
            {Object.entries(workflow.output || {}).map(([key, val]) => (
              <div key={key} className="kv-item">
                <input value={key} readOnly />
                <input value={val} onChange={(e) => updateOutput(key, e.target.value)} />
                <button onClick={() => updateOutput(key, '')}>×</button>
              </div>
            ))}
            <button onClick={() => {
              const key = prompt('Output key:');
              if (key) updateOutput(key, '$');
            }}>+ Add</button>
          </div>

          <div className="section">
            <h4>Paths (Bean Mapping)</h4>
            {Object.entries(workflow.paths || {}).map(([key, val]) => (
              <div key={key} className="kv-item">
                <input value={key} readOnly />
                <input value={val} onChange={(e) => updatePaths(key, e.target.value)} />
                <button onClick={() => updatePaths(key, '')}>×</button>
              </div>
            ))}
            <button onClick={() => {
              const key = prompt('Path alias:');
              if (key) updatePaths(key, '');
            }}>+ Add</button>
          </div>
        </div>
      )}
    </div>
  );
}
