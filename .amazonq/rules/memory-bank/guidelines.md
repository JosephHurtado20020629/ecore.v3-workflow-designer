# Development Guidelines

## Component Strategy

### Library-First Approach
- **Use shadcn/ui components** for all UI primitives (Button, Sheet, Tabs, Tooltip, Dialog, etc.)
- **Use Radix UI primitives** when shadcn/ui doesn't have the component
- **Use Tailwind CSS** for all styling needs
- **Create custom components** ONLY when no library solution exists

### When to Create Custom Components
Only create custom components when:
- No shadcn/ui or Radix UI component exists for the use case
- Business logic requires specific behavior not provided by libraries
- ReactFlow custom nodes (domain-specific visualization)

### Component Composition
- Compose library components with Tailwind classes
- Extend shadcn/ui components by modifying src/components/ui/ files
- Use cn() utility to merge classes conditionally

### Implementation Philosophy
- **Never implement custom solutions if libraries provide the functionality**
- Use library APIs, hooks, and handlers as documented
- Recommend new libraries if manual code becomes excessive
- Prefer library patterns over custom implementations

## Code Quality Standards

### Formatting & Structure
- **2-space indentation** for all JavaScript/JSX files
- **Single quotes** for string literals in JSX attributes
- **Template literals** for string interpolation and multi-line strings
- **Destructuring** preferred for imports and props
- **Arrow functions** as default function syntax
- **Trailing commas** omitted in object/array literals
- **Semicolons** used consistently at statement ends

### Naming Conventions
- **PascalCase** for React components (e.g., WorkflowCanvas, PropertiesPanel)
- **camelCase** for functions, variables, and props (e.g., handleUpdate, selectedStep, onNodesChange)
- **UPPER_SNAKE_CASE** for constants (e.g., INITIAL_WORKFLOWS)
- **Descriptive names** that reflect purpose (e.g., onNodeDragStop, addLog, getStepIcon)
- **Event handlers** prefixed with "handle" or "on" (e.g., handleAddStep, onUpdate)

### File Organization
- **One component per file** with matching filename (e.g., WorkflowCanvas.jsx exports WorkflowCanvas)
- **Imports grouped** by category: React hooks → external libraries → local components → utilities → styles
- **Export default** for main component at file end
- **Named exports** for utility functions and constants

## React Patterns

### Component Structure (Custom Components Only)
```javascript
// 1. Imports
import { useState, useCallback, useMemo } from 'react';
import ExternalLib from 'external-lib';
import LocalComponent from './LocalComponent';
import { utilityFunction } from '../utils/helpers';
import './styles.css';

// 2. Component definition with destructured props
export default function ComponentName({ prop1, prop2, onUpdate }) {
  // 3. State declarations
  const [state, setState] = useState(initialValue);
  
  // 4. Memoized values
  const computed = useMemo(() => calculation, [dependencies]);
  
  // 5. Callbacks
  const handleAction = useCallback(() => {
    // logic
  }, [dependencies]);
  
  // 6. Effects
  useEffect(() => {
    // side effects
  }, [dependencies]);
  
  // 7. Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
}
```

### State Management
- **useState** for local component state (5/5 files)
- **Props drilling** for parent-child communication
- **Callback props** for child-to-parent updates (e.g., onUpdate, onChange, onSelect)
- **Immutable updates** using spread operator:
  ```javascript
  const newJson = { ...workflow.json };
  setWorkflows(prev => prev.map(w => w.id === selectedId ? { ...w, json: newJson } : w));
  ```

### Performance Optimization
- **useMemo** for expensive computations (WorkflowCanvas layout calculation)
- **useCallback** for event handlers passed to child components (4/5 files)
- **useRef** for mutable values that don't trigger re-renders (JsonEditor, VisualEditor)
- **Conditional rendering** to avoid unnecessary component mounting

### Hooks Usage Patterns
```javascript
// useMemo for derived state
const currentWorkflow = useMemo(() => 
  workflows.find(w => w.id === selectedId), 
  [workflows, selectedId]
);

// useCallback for stable function references
const onConnect = useCallback((params) => {
  const newJson = { ...workflow.json };
  // mutation logic
  onUpdate(newJson);
}, [workflow, onUpdate]);

// useRef for DOM references and non-reactive values
const lastJsonRef = useRef(JSON.stringify(json));
const timeoutRef = useRef(null);
```

## Data Transformation Patterns

### JSON Manipulation
- **Deep cloning** before mutations: `const newJson = { ...workflow.json };`
- **Nested object updates** using spread operator at each level
- **Array transformations** with map/filter/forEach
- **Conditional property assignment** using object spread

### Graph Layout Algorithm
```javascript
// BFS traversal for hierarchical layout
const traverse = (stepId, level = 0) => {
  if (!stepId || visited.has(stepId)) return;
  visited.add(stepId);
  
  if (!levels[level]) levels[level] = [];
  levels[level].push(stepId);
  
  const step = steps[stepId];
  if (step.next) traverse(step.next, level + 1);
  if (step.conditions) {
    step.conditions.forEach(cond => {
      if (cond.next) traverse(cond.next, level + 1);
    });
  }
};
```

### Position Calculation
- **Grid-based layout**: `x: level * 380, y: index * 200 + 50`
- **Auto-layout** for unvisited nodes appended to max level
- **Manual positioning** preserved in step.layout property

## ReactFlow Integration

### Node Configuration
```javascript
const nodeTypes = {
  task: TaskNode,
  gateway: GatewayNode,
  script: TaskNode,
  // Map eCore types to custom node components
};

// Node data structure
{
  id: stepId,
  type: step.type === 'gateway' ? 'gateway' : 'task',
  position: { x: level * 380, y: idx * 200 },
  data: { 
    step,
    style: getStepIcon(step.type),
    onSelect: () => onSelect(stepId),
    isSelected: selectedId === stepId
  }
}
```

### Edge Styling
- **Next connections**: Green solid lines (`#10b981`)
- **Compensate connections**: Red dashed animated lines (`#dc2626`, `strokeDasharray: '8,4'`)
- **Condition connections**: Orange lines with labels (`#f59e0b`)
- **MarkerType.ArrowClosed** for all edge endings

### Event Handlers
```javascript
onNodeDragStop={(event, node) => {
  // Persist position to workflow JSON
  newJson.steps[node.id].layout = { x: node.position.x, y: node.position.y };
}}

onConnect={(params) => {
  // Create connection based on source node type
  if (sourceStep.type === 'gateway') {
    sourceStep.conditions.push({ name: 'New', next: params.target });
  } else {
    sourceStep.next = params.target;
  }
}}

onNodesDelete={(deleted) => {
  // Clean up references in other steps
  Object.values(newJson.steps).forEach(step => {
    if (step.next === node.id) step.next = '';
    if (step.conditions) {
      step.conditions = step.conditions.filter(c => c.next !== node.id);
    }
  });
}}
```

## Styling Patterns

### Tailwind CSS Usage
- **Utility-first approach** with inline className strings
- **Gradient backgrounds**: `bg-gradient-to-r from-blue-500 to-indigo-500`
- **Compact spacing**: `p-2`, `p-3`, `px-3`, `py-1.5`, `gap-1.5` for dense layouts
- **Micro typography**: `text-[9px]`, `text-[10px]`, `text-[11px]` for labels and metadata
- **Hover states**: `hover:bg-slate-50`, `hover:shadow-lg`, `hover:border-blue-500`
- **Transitions**: `transition-all`, `active:scale-95`, `transition-colors`, `duration-300`
- **Color palette**: slate (neutral), blue/indigo (primary), green/emerald (success), red (error), amber/orange (warning)
- **Dark UI elements**: `bg-slate-800`, `bg-slate-900` for palette and headers

### Component Styling
```javascript
// Conditional classes based on state
className={`p-2.5 rounded-lg cursor-pointer text-xs ${
  selectedId === w.id 
    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md' 
    : 'hover:bg-slate-100'
}`}

// Flex layouts for structure
className="flex h-screen bg-gradient-to-br from-slate-100 to-slate-200"
className="flex-1 flex flex-col relative min-w-0"

// Collapsible panels with transitions
className={`${visible ? 'w-56' : 'w-0'} transition-all duration-300 overflow-hidden`}

// Compact icon buttons
className="w-full aspect-square p-2 rounded-lg bg-slate-800 hover:bg-slate-700"
```

### Icon Integration
- **lucide-react** for all icons
- **Size prop** for consistent sizing (14-18px typical, 20px for headers)
- **Inline with text** using flex gap: `<Save size={14}/> Save`
- **Color matching** with Tailwind text colors
- **Icon-only buttons** with tooltips for compact palette: `title="Task"`
- **Hover effects** on icons: `group-hover:text-blue-400`

## Error Handling & Validation

### JSON Validation
```javascript
try {
  const parsed = JSON.parse(val);
  if (!parsed.steps) throw new Error("Falta objeto 'steps'");
  onError(null);
  onUpdate(parsed);
} catch (err) {
  onError(err.message);
}
```

### Debounced Updates
```javascript
// Prevent excessive updates during typing
if (timeoutRef.current) clearTimeout(timeoutRef.current);
timeoutRef.current = setTimeout(() => {
  // validation and update
}, 800);
```

### Null Safety
- **Optional chaining**: `workflow?.json?.steps`
- **Nullish coalescing**: `workflow?.steps || {}`
- **Conditional rendering**: `{currentWorkflow ? <Component /> : <EmptyState />}`
- **Array checks**: `if (!workflow?.steps) return;`

## Logging & Debugging

### Console Panel Integration
```javascript
const addLog = (msg, type='info') => 
  setLogs(prev => [...prev, { msg, type, ts: Date.now() }]);

// Usage throughout application
addLog(`Added new ${type} step: ${id}`, 'success');
addLog(`Conectado: ${params.source} -> ${params.target}`, 'success');
addLog(`Deleted ${deleted.length} step(s)`, 'warn');
addLog(err.message, 'error');
```

### Log Types
- **info**: General information (default)
- **success**: Successful operations (green)
- **warn**: Warnings (yellow/orange)
- **error**: Errors and failures (red)

## eCore Workflow Specifics

### Step Structure
```javascript
const newStep = { 
  id: `step_${Date.now()}`,
  name: 'Step Name',
  type: 'task', // task|gateway|script|rest|remote|ruleengine|router|app|transform|discovery
  next: '', // Next step ID
  source: '', // Bean/service name
  input: {}, // Input parameter mapping
  onfail: 'END', // END|CONTINUE|COMPENSATE|EXIT
  compensate: null, // Compensation step ID
  conditions: [] // For gateway/router types
};
```

### Workflow Structure
```javascript
{
  id: 'API.AUTHORIZATION',
  description: 'Workflow description',
  initialStep: 'step0',
  output: { 'STATUS': '$auth.status' },
  paths: {}, // Service implementation mappings
  properties: {}, // Global configuration
  requiredParams: [], // Required input parameters
  steps: {} // Step definitions
}
```

### Type-Specific Handling
- **Gateway/Router**: Use `conditions` array instead of `next`
- **Task types**: Require `source` and `input` properties
- **Compensate**: Special edge type for SAGA pattern
- **First/End flags**: Mark workflow entry/exit points

## Best Practices

### Component Design
- **Prefer library components** over custom implementations
- Use shadcn/ui + Tailwind for 90% of UI needs
- Keep custom components focused on business logic only
- Extract reusable logic to utility functions
- Use composition with library components
- Prefer controlled components with props
- **Always check library documentation before writing custom code**
- Suggest new libraries when manual implementation becomes complex

### State Updates
- Always create new objects/arrays (immutability)
- Use functional setState for updates based on previous state
- Batch related state updates when possible
- Avoid direct state mutation

### Performance
- Memoize expensive calculations with useMemo
- Stabilize callback references with useCallback
- Use keys properly in lists (unique, stable identifiers)
- Lazy load heavy components when appropriate

### Code Organization
- Group related functionality together
- Extract complex logic to utility functions
- Keep JSX readable with proper indentation
- Comment complex algorithms, not obvious code
- Maintain consistent spacing scale (1.5, 2, 2.5, 3 for compact UIs)
- Use state for UI toggles (sidebar visibility, panel states)

### Testing Considerations
- Components should be testable in isolation
- Avoid tight coupling to external dependencies
- Use dependency injection via props
- Keep business logic separate from UI logic

## UI Layout Specifications

### Panel Widths
- **Step Palette**: 64px (icon-only, vertical)
- **Workflow Sidebar**: 224px (collapsible to 0px)
- **Properties Panel**: 320px
- **JSON Editor**: 320px
- **Canvas**: Flexible (remaining space)

### Spacing Scale
- **Micro**: 1px, 1.5px (borders, dividers)
- **Compact**: 2px, 3px, 4px (tight layouts)
- **Standard**: 8px, 12px, 16px (comfortable spacing)
- **Generous**: 20px, 24px (section separation)

### Typography Scale
- **Micro labels**: 9px, 10px (uppercase labels, metadata)
- **Small text**: 11px, 12px (form inputs, descriptions)
- **Body text**: 13px, 14px (standard content)
- **Headers**: 16px, 18px, 20px (titles, section headers)

## Responsive Behavior

### Desktop (1920px+)
- All panels visible by default
- Maximum canvas space for complex workflows
- Side-by-side panel viewing

### Laptop (1366px-1920px)
- Collapsible workflow sidebar recommended
- Single panel view (properties OR JSON)
- Optimized for standard laptop displays

### Tablet (1024px-1366px)
- Workflow sidebar collapsed by default
- Single panel view only
- Compact spacing maximizes usable space

### Mobile (<1024px)
- Not optimized - desktop/tablet only application
