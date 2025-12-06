import { useMemo, useCallback, useEffect, useState } from 'react';
import ReactFlow, { Background, Controls, MiniMap, MarkerType, useNodesState, useEdgesState, useReactFlow } from 'reactflow';
import 'reactflow/dist/style.css';
import { produce } from 'immer';
import TaskNode from './nodes/TaskNode';
import GatewayNode from './nodes/GatewayNode';
import GroupNode from './nodes/GroupNode';
import { getStepIcon, applyAutoLayout } from '../utils/workflow';

// 1. DEFINIR TIPOS FUERA DEL COMPONENTE (Estándar Nativo de React Flow)
const nodeTypes = {
    task: TaskNode,
    gateway: GatewayNode,
    group: GroupNode
};

export default function WorkflowCanvas({ workflow, onUpdate, onSelect, selectedStep }) {
    const [layoutApplied, setLayoutApplied] = useState(false);
    const { screenToFlowPosition } = useReactFlow();

    // Efecto para auto-layout solo si es necesario
    useEffect(() => {
        if (!workflow?.json?.steps) return;

        // Si ya aplicamos layout en esta sesión, no lo volvemos a hacer para evitar saltos
        if (layoutApplied) return;

        const steps = Object.values(workflow.json.steps);
        const hasLayout = steps.length > 0 && steps.some(step => step.layout);

        if (!hasLayout && steps.length > 0) {
            applyAutoLayout(workflow.json).then(layoutedJson => {
                onUpdate(layoutedJson);
                setLayoutApplied(true);
            });
        } else {
            setLayoutApplied(true);
        }
    }, [workflow?.json, onUpdate, layoutApplied]);

    const initialNodes = useMemo(() => {
        if (!workflow?.json?.steps || !layoutApplied) return [];

        const nodes = [];
        const workflows = { main: [] };

        // Agrupar steps por workflow
        Object.entries(workflow.json.steps).forEach(([stepId, step]) => {
            if (['app', 'flow'].includes(step.type)) {
                workflows[stepId] = [];
            } else {
                workflows.main.push(stepId);
            }
        });

        // Crear contenedor para flujo principal
        if (workflows.main.length > 0) {
            const positions = workflows.main.map(id => workflow.json.steps[id].layout || { x: 0, y: 0 });
            const minX = Math.min(...positions.map(p => p.x)) - 50;
            const minY = Math.min(...positions.map(p => p.y)) - 50;
            const maxX = Math.max(...positions.map(p => p.x)) + 250;
            const maxY = Math.max(...positions.map(p => p.y)) + 150;

            nodes.push({
                id: 'group-main',
                type: 'group',
                position: { x: minX, y: minY },
                style: {
                    width: maxX - minX,
                    height: maxY - minY,
                    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                    border: '2px solid rgba(59, 130, 246, 0.3)',
                    borderRadius: '12px'
                },
                data: { label: workflow.json.id || 'Main Flow' },
                zIndex: -1,
                draggable: false,
                selectable: false
            });
        }

        // Crear contenedores para subflows
        Object.entries(workflow.json.steps).forEach(([stepId, step]) => {
            if (['app', 'flow'].includes(step.type)) {
                const pos = step.layout || { x: 0, y: 0 };
                nodes.push({
                    id: `group-${stepId}`,
                    type: 'group',
                    position: { x: pos.x + 250, y: pos.y - 50 },
                    style: {
                        width: 600,
                        height: 400,
                        backgroundColor: 'rgba(99, 102, 241, 0.05)',
                        border: '2px dashed rgba(99, 102, 241, 0.5)',
                        borderRadius: '12px'
                    },
                    data: { label: step.source || step.name },
                    zIndex: -1,
                    draggable: false,
                    selectable: false
                });
            }
        });

        // Crear nodos
        Object.entries(workflow.json.steps).forEach(([stepId, step]) => {
            nodes.push({
                id: stepId,
                type: ['gateway', 'router'].includes(step.type) ? 'gateway' : 'task',
                position: step.layout || { x: 0, y: 0 },
                selected: stepId === selectedStep,
                data: {
                    step,
                    style: getStepIcon(step.type),
                    isSelected: stepId === selectedStep
                }
            });
        });

        return nodes;
    }, [workflow?.json?.steps, workflow?.json?.id, selectedStep, layoutApplied]);

    const initialEdges = useMemo(() => {
        if (!workflow?.json?.steps) return [];

        return Object.entries(workflow.json.steps).flatMap(([stepId, step]) => {
            const result = [];

            const edgeStyle = { stroke: '#64748b', strokeWidth: 2 };

            if (step.next && workflow.json.steps[step.next]) {
                result.push({
                    id: `${stepId}-${step.next}`,
                    source: stepId,
                    target: step.next,
                    type: 'smoothstep',
                    style: edgeStyle,
                    markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' }
                });
            }

            if (step.compensate && workflow.json.steps[step.compensate]) {
                result.push({
                    id: `${stepId}-comp-${step.compensate}`,
                    source: stepId,
                    target: step.compensate,
                    type: 'smoothstep',
                    animated: true,
                    style: { ...edgeStyle, stroke: '#ef4444', strokeDasharray: '5,5' },
                    markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
                    label: 'Compensate'
                });
            }

            if (step.conditions) {
                step.conditions.forEach((cond, i) => {
                    if (cond.next && workflow.json.steps[cond.next]) {
                        result.push({
                            id: `${stepId}-c${i}-${cond.next}`,
                            source: stepId,
                            target: cond.next,
                            type: 'smoothstep',
                            style: { ...edgeStyle, stroke: '#f59e0b' },
                            markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
                            label: cond.name,
                            labelStyle: { fill: '#94a3b8', fontWeight: 500 },
                            labelBgStyle: { fill: '#1e293b', fillOpacity: 0.8 }
                        });
                    }
                });
            }

            return result;
        });
    }, [workflow?.json?.steps]);

    // Gestión nativa de estado de React Flow
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    // Sincronización cuando cambian los datos del padre
    useEffect(() => {
        setNodes(initialNodes);
        setEdges(initialEdges);
    }, [initialNodes, initialEdges, setNodes, setEdges]);

    const handleNodeDragStop = useCallback((event, node) => {
        const newJson = produce(workflow.json, draft => {
            if (draft.steps[node.id]) {
                draft.steps[node.id].layout = { x: node.position.x, y: node.position.y };
            }
        });
        onUpdate(newJson);
    }, [workflow, onUpdate]);

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback((event) => {
        event.preventDefault();
        const type = event.dataTransfer.getData('application/reactflow');
        if (!type) return;

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY
        });

        const id = `step_${Date.now()}`;
        const newJson = produce(workflow.json, draft => {
            draft.steps[id] = {
                id,
                name: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
                type,
                layout: position,
                onfail: 'END',
                ...(type === 'gateway' || type === 'router' ? { conditions: [] } : { next: '', source: '', input: {} })
            };
        });

        onUpdate(newJson);
    }, [workflow, onUpdate, screenToFlowPosition]);

    const onNodesDelete = useCallback((deleted) => {
        const newJson = produce(workflow.json, draft => {
            deleted.forEach(node => {
                delete draft.steps[node.id];
                
                Object.values(draft.steps).forEach(step => {
                    if (step.next === node.id) step.next = '';
                    if (step.compensate === node.id) step.compensate = null;
                    if (step.conditions) {
                        step.conditions = step.conditions.filter(c => c.next !== node.id);
                    }
                });
            });
        });
        
        onUpdate(newJson);
        onSelect(null);
    }, [workflow, onUpdate, onSelect]);

    return (
        <div className="w-full h-full bg-slate-50 dark:bg-[#101622] relative">
            <div className="absolute inset-0 bg-dot-pattern opacity-30 pointer-events-none" />
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeDragStop={handleNodeDragStop}
                onNodeClick={(_, node) => onSelect(node.id)}
                onPaneClick={() => onSelect(null)}
                onDragOver={onDragOver}
                onDrop={onDrop}
                onNodesDelete={onNodesDelete}
                nodeTypes={nodeTypes}
                deleteKeyCode="Delete"
                fitView
                minZoom={0.1}
                maxZoom={4}
                snapToGrid={true}
                snapGrid={[20, 20]}
                panOnDrag={[1, 2]}
                selectionOnDrag
                panOnScroll
                selectionMode="partial"
                defaultEdgeOptions={{ zIndex: 10 }}
            >
                <Controls 
                    className="!bg-white dark:!bg-[#282e39] !border-none !shadow-xl !fill-slate-600 dark:!fill-slate-300"
                    showInteractive={false} 
                />
                
                <MiniMap
                    className="!bg-white dark:!bg-[#111318] !border dark:!border-[#282e39] !rounded-lg !shadow-xl"
                    maskColor="rgba(0, 0, 0, 0.3)"
                    nodeColor={() => '#135bec'}
                />
            </ReactFlow>
        </div>
    );
}