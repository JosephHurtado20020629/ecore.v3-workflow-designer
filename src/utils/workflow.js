import { 
  Layers, Activity, Terminal, Globe, Database, 
  GitBranch, Server, Box, Share2, Zap 
} from 'lucide-react';
import ELK from 'elkjs/lib/elk.bundled.js';

const elk = new ELK();

export const getStepIcon = (type) => {
  const t = (type || 'task').toLowerCase();
  switch(t) {
    case 'gateway': return { icon: Activity, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', stroke: '#D97706' };
    case 'script': return { icon: Terminal, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200', stroke: '#9333EA' };
    case 'rest': return { icon: Globe, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', stroke: '#059669' };
    case 'ruleengine': return { icon: Database, color: 'text-pink-600', bg: 'bg-pink-50', border: 'border-pink-200', stroke: '#DB2777' };
    case 'router': return { icon: GitBranch, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200', stroke: '#4F46E5' };
    case 'remote': return { icon: Server, color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-200', stroke: '#0891B2' };
    case 'app': return { icon: Box, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200', stroke: '#7C3AED' };
    case 'transform': return { icon: Share2, color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-200', stroke: '#0D9488' };
    case 'discovery': return { icon: Zap, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200', stroke: '#CA8A04' };
    default: return { icon: Layers, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200', stroke: '#2563EB' };
  }
};

export const applyAutoLayout = async (json) => {
  const newJson = JSON.parse(JSON.stringify(json));
  const steps = newJson.steps;
  
  const graph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': 'RIGHT',
      'elk.spacing.nodeNode': '80',
      'elk.layered.spacing.nodeNodeBetweenLayers': '180'
    },
    children: Object.keys(steps).map(id => ({
      id,
      width: 176,
      height: 80
    })),
    edges: []
  };
  
  Object.keys(steps).forEach(id => {
    const step = steps[id];
    if (step.next && steps[step.next]) {
      graph.edges.push({ id: `${id}-${step.next}`, sources: [id], targets: [step.next] });
    }
    if (step.conditions) {
      step.conditions.forEach((c, i) => {
        if (c.next && steps[c.next]) {
          graph.edges.push({ id: `${id}-c${i}-${c.next}`, sources: [id], targets: [c.next] });
        }
      });
    }
    if (step.compensate && steps[step.compensate]) {
      graph.edges.push({ id: `${id}-comp-${step.compensate}`, sources: [id], targets: [step.compensate] });
    }
  });
  
  const layouted = await elk.layout(graph);
  
  layouted.children.forEach(node => {
    newJson.steps[node.id].layout = { x: node.x, y: node.y };
  });
  
  return newJson;
};


