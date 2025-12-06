import { useRef } from 'react';
import './StepNode.css';

export default function StepNode({ step, position, selected, onSelect, onEdit, onMove, onConnect, onConnectTo, connecting }) {
  const nodeRef = useRef(null);
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0 });

  const handleMouseDown = (e) => {
    if (e.target.closest('button')) return;
    dragRef.current = {
      isDragging: true,
      startX: e.clientX - position.x,
      startY: e.clientY - position.y
    };
    onSelect();
  };

  const handleMouseMove = (e) => {
    if (dragRef.current.isDragging) {
      onMove({
        x: e.clientX - dragRef.current.startX,
        y: e.clientY - dragRef.current.startY
      });
    }
  };

  const handleMouseUp = () => {
    dragRef.current.isDragging = false;
  };

  const getTypeColor = () => {
    const colors = {
      task: '#4CAF50',
      gateway: '#FF9800',
      remote: '#2196F3',
      script: '#9C27B0',
      rest: '#00BCD4',
      app: '#E91E63',
      router: '#FFC107',
      ruleengine: '#795548'
    };
    return colors[step.type] || '#607D8B';
  };

  return (
    <div
      ref={nodeRef}
      className={`step-node ${selected ? 'selected' : ''} ${connecting ? 'connecting' : ''}`}
      style={{ left: position.x, top: position.y, borderColor: getTypeColor() }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={() => connecting && onConnectTo(step.id)}
    >
      <div className="step-header" style={{ background: getTypeColor() }}>
        <span className="step-type">{step.type}</span>
        {step.first && <span className="badge">START</span>}
        {step.end && <span className="badge">END</span>}
      </div>
      <div className="step-body">
        <strong>{step.name || step.id}</strong>
        {step.source && <div className="step-source">{step.source}</div>}
      </div>
      <div className="step-actions">
        <button onClick={(e) => { e.stopPropagation(); onEdit(); }} title="Edit">✏️</button>
        <button onClick={(e) => { e.stopPropagation(); onConnect(); }} title="Connect">🔗</button>
      </div>
    </div>
  );
}
