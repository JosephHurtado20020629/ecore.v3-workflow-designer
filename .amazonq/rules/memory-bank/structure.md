# Project Structure

## Directory Organization

```
mi-app-react/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # shadcn/ui components (Button, Sheet, Tabs, Tooltip)
│   │   ├── nodes/          # Custom ReactFlow node components
│   │   ├── molecules/      # Composite components
│   │   │   ├── FloatingPalette.jsx
│   │   │   ├── RightPanel.jsx
│   │   │   └── WorkflowSheet.jsx
│   │   ├── ConsolePanel.jsx
│   │   ├── JsonEditor.jsx
│   │   ├── PropertiesPanel.jsx
│   │   └── WorkflowCanvas.jsx
│   ├── store/              # State management
│   │   └── workflowStore.js # Zustand global store
│   ├── schemas/            # Validation schemas
│   │   └── stepSchema.js   # Zod schemas for eCore
│   ├── lib/                # Utilities
│   │   └── utils.js        # cn() class merger
│   ├── utils/              # Business logic utilities
│   │   └── workflow.js     # Workflow data transformations
│   ├── assets/             # Static assets (images, icons)
│   ├── App.jsx             # Main application component
│   ├── index.css           # Global styles
│   └── main.jsx            # Application entry point
├── public/                 # Static public assets
├── .amazonq/               # Amazon Q configuration
│   └── rules/
│       └── memory-bank/    # Project documentation
└── [config files]          # Build and tooling configuration
```

## Core Components

### Application Layer
- **App.jsx**: Root component
  - Consumes Zustand store
  - Coordinates all child components
  - Provides TooltipProvider context from Radix UI

### State Management Layer
- **store/workflowStore.js**: Zustand global store
  - Workflows, selectedId, selectedStep, logs state
  - Actions: updateWorkflow, addStep, addLog, etc.
  - Uses Immer for immutable updates
  - Persists to localStorage

### Validation Layer
- **schemas/stepSchema.js**: Zod validation schemas
  - stepSchema: Validates step structure per eCore spec
  - workflowSchema: Validates complete workflow
  - Used by react-hook-form in PropertiesPanel

### UI Library Components (src/components/ui/)
- **button.jsx**: shadcn/ui Button with variants (default, outline, ghost, destructive, success)
- **sheet.jsx**: shadcn/ui Sheet for slide-in panels (uses @radix-ui/react-dialog)
- **tooltip.jsx**: shadcn/ui Tooltip (uses @radix-ui/react-tooltip)
- **tabs.jsx**: shadcn/ui Tabs for navigation (uses @radix-ui/react-tabs)

### Feature Components
- **WorkflowCanvas.jsx**: Main ReactFlow canvas
  - Interactive node graph visualization
  - Node positioning and connections
  - Drag-and-drop interactions

- **ConsolePanel.jsx**: Execution logs panel
  - Validation messages display
  - Workflow execution status
  - Bottom-positioned panel

- **StepNode.jsx**: Custom ReactFlow node
  - Domain-specific workflow step visualization
  - Step type, name, and status display
  - Connection handles

- **PropertiesPanel.jsx**: Step configuration form with react-hook-form + Zod
- **JsonEditor.jsx**: JSON editing textarea

### Composite Components (src/components/molecules/)
- **FloatingPalette.jsx**: Floating step type selector
- **RightPanel.jsx**: Side panel wrapper for PropertiesPanel
- **WorkflowSheet.jsx**: Workflow list selector

### Utility Layer
- **workflow.js**: Data transformation utilities
  - Converts between visual graph and eCore JSON format
  - Validates workflow structure
  - Generates node positions for layout
  - getStepIcon() for icon mapping

- **lib/utils.js**: Class utility functions
  - cn() function for merging Tailwind classes
  - Uses clsx + tailwind-merge

## Architectural Patterns

### Library-First Architecture
- **UI Primitives**: shadcn/ui + Radix UI for all standard UI components
- **Styling**: Tailwind CSS utility classes
- **Custom Components**: Only for domain-specific logic (ReactFlow nodes, workflow canvas)
- **Composition**: Combine library components with Tailwind for complex UIs

### State Management
- **Zustand**: Global state without props drilling
- **Immer**: Immutable updates with produce()
- **React Hook Form**: Form state with validation
- **Zod**: Schema validation
- Context: TooltipProvider for tooltip functionality

### Data Flow
1. User interaction (visual or JSON)
2. Action dispatched to Zustand store
3. Store updates with Immer produce()
4. Components re-render via hooks
5. localStorage sync

### Component Composition
- Library components as building blocks
- Tailwind CSS for styling and layout
- Custom components only for business logic
- Props-based configuration
- Composition over inheritance

### Integration Points
- ReactFlow library for graph visualization
- Lucide-react for iconography
- Tailwind CSS for styling
- shadcn/ui + Radix UI for accessible components
- class-variance-authority for component variants
- Zustand for state management
- Immer for immutable updates
- Zod for validation
- React Hook Form for forms

## Key Relationships

- **workflowStore.js** ↔ All components: Global state access via hooks
- **App.jsx** → **FloatingPalette**: Renders palette
- **App.jsx** → **WorkflowCanvas**: Renders canvas
- **App.jsx** → **RightPanel**: Renders properties panel
- **PropertiesPanel** → **stepSchema.js**: Validation
- **WorkflowCanvas** → Uses Immer for updates
- **workflow.js** ↔ All components: Data transformation layer
- **lib/utils.js** ↔ All components: cn() class merging utility
