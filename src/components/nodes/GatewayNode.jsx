import { Handle, Position } from 'reactflow';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';

export default function GatewayNode({ data, selected }) {
  const { step, style } = data;
  const Icon = style.icon;

  return (
    <div className="w-44">
      <Card className={`cursor-pointer hover:shadow-md transition-all ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <Handle type="target" position={Position.Left} className="w-2 h-2" />
        
        <CardHeader className="flex-row items-center gap-1.5 border-b">
          <Icon size={12} className={style.color} />
          <div className="flex-1 min-w-0">
            <div className={`text-[9px] font-bold ${style.color} truncate`}>{step.type.toUpperCase()}</div>
          </div>
          {step.first && <Badge variant="success">START</Badge>}
        </CardHeader>
        
        <CardContent>
          <CardTitle className="mb-0.5 truncate">{step.name}</CardTitle>
          <CardDescription className="truncate">{step.id}</CardDescription>
          {step.conditions && (
            <div className="mt-1 pt-1 border-t border-slate-200 dark:border-slate-700">
              <Badge variant="warning" className="mb-0.5">
                {step.conditions.length} Condition{step.conditions.length !== 1 ? 's' : ''}
              </Badge>
              {step.conditions.slice(0, 2).map((c, i) => (
                <div key={i} className="text-[8px] text-slate-500 dark:text-slate-400 truncate">• {c.name || `Cond ${i+1}`}</div>
              ))}
              {step.conditions.length > 2 && <div className="text-[8px] text-slate-500 dark:text-slate-400">+{step.conditions.length - 2} more</div>}
            </div>
          )}
        </CardContent>
        
        <Handle type="source" position={Position.Right} className="w-2 h-2" />
      </Card>
    </div>
  );
}
