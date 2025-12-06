import { useState, useRef, useEffect } from 'react';
import WorkflowProperties from './WorkflowProperties';
import StepNode from './StepNode';
import StepEditor from './StepEditor';
import './VisualEditor.css';

export default function VisualEditor({ workflow, onChange }) {
  const [selectedStep, setSelectedStep] = useState(null);
  const [showStepEditor, setShowStepEditor] = useState(false);
  const [connecting, setConnecting] = useState(null);
  const [positions, setPositions] = useState({});
  const canvasRef = useRef(null);

  useEffect(() => {
    if (workflow?.steps && Object.keys(positions).length === 0) {
      autoLayout();
    }
  }, [workflow]);

  const autoLayout = () => {
    if (!workflow?.steps) return;
    const steps = Object.values(workflow.steps);
    const newPos = {};
    steps.forEach((step, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      newPos[step.id] = { x: 100 + col * 250, y: 100 + row * 150 };
    });
    setPositions(newPos);
  };

  const handleAddStep = () => {
    const newId = `step${Object.keys(workflow?.steps || {}).length}`;
    const newStep = {
      id: newId,
      name: 'New Step',
      type: 'task',
      first: false,
      end: false,
      next: '',
      onfail: 'END',
      compensate: null,
      source: '',
      input: {},
      properties: {},
      conditions: []
    };
    onChange({
      ...workflow,
      steps: { ...workflow?.steps, [newId]: newStep }
    });
    setPositions({ ...positions, [newId]: { x: 100, y: 100 } });
  };

  const handleStepUpdate = (stepId, updates) => {
    onChange({
      ...workflow,
      steps: {
        ...workflow.steps,
        [stepId]: { ...workflow.steps[stepId], ...updates }
      }
    });
  };

  const handleStepDelete = (stepId) => {
    const { [stepId]: removed, ...rest } = workflow.steps;
    onChange({ ...workflow, steps: rest });
    setSelectedStep(null);
  };

  const handleConnect = (fromId, toId) => {
    handleStepUpdate(fromId, { next: toId });
    setConnecting(null);
  };

  const getConnections = () => {
    if (!workflow?.steps) return [];
    const conns = [];
    Object.values(workflow.steps).forEach(step => {
      if (step.next && positions[step.id] && positions[step.next]) {
        conns.push({ from: step.id, to: step.next, type: 'next' });
      }
      if (step.compensate && positions[step.id] && positions[step.compensate]) {
        conns.push({ from: step.id, to: step.compensate, type: 'compensate' });
      }
      if (step.conditions) {
        step.conditions.forEach(cond => {
          if (cond.next && positions[step.id] && positions[cond.next]) {
            conns.push({ from: step.id, to: cond.next, type: 'condition' });
          }
        });
      }
    });
    return conns;
  };

  if (!workflow) {
    return (
      <div className="visual-editor empty">
        <button onClick={() => onChange({
          id: 'NEW.WORKFLOW',
          description: '',
          initialStep: '',
          output: {},
          paths: {},
          properties: {},
          requiredParams: [],
          steps: {}
        })}>Create New Workflow</button>
      </div>
    );
  }

  return (
    <div className="visual-editor">
      <div className="sidebar">
        <WorkflowProperties workflow={workflow} onChange={onChange} />
        <button onClick={handleAddStep}>+ Add Step</button>
      </div>
      
      <div className="canvas" ref={canvasRef}>
        <svg className="connections">
          {getConnections().map((conn, i) => {
            const from = positions[conn.from];
            const to = positions[conn.to];
            if (!from || !to) return null;
            return (
              <line
                key={i}
                x1={from.x + 100}
                y1={from.y + 40}
                x2={to.x}
                y2={to.y + 40}
                className={conn.type}
              />
            );
          })}
        </svg>
        
        {workflow.steps && Object.values(workflow.steps).map(step => (
          <StepNode
            key={step.id}
            step={step}
            position={positions[step.id] || { x: 0, y: 0 }}
            selected={selectedStep === step.id}
            onSelect={() => setSelectedStep(step.id)}
            onEdit={() => { setSelectedStep(step.id); setShowStepEditor(true); }}
            onMove={(pos) => setPositions({ ...positions, [step.id]: pos })}
            onConnect={() => setConnecting(step.id)}
            onConnectTo={(toId) => connecting && handleConnect(connecting, toId)}
            connecting={connecting === step.id}
          />
        ))}
      </div>

      {showStepEditor && selectedStep && (
        <StepEditor
          step={workflow.steps[selectedStep]}
          onUpdate={(updates) => handleStepUpdate(selectedStep, updates)}
          onDelete={() => handleStepDelete(selectedStep)}
          onClose={() => setShowStepEditor(false)}
        />
      )}
    </div>
  );
}
