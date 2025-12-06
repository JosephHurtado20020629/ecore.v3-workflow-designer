# Technology Stack

## Programming Languages
- **JavaScript (ES6+)**: Primary development language
- **JSX**: React component syntax

## Core Framework
- **React 19.2.0**: UI library with latest features
  - React Compiler enabled for optimization
  - Hooks-based component architecture
  - Fast Refresh for development

## Build System
- **Vite 7.2.4**: Next-generation frontend build tool
  - Lightning-fast HMR (Hot Module Replacement)
  - Optimized production builds
  - ES modules native support
  - Plugin: @vitejs/plugin-react with Babel/SWC

## Key Dependencies

### UI & Visualization
- **reactflow 11.11.4**: Interactive node-based graph library
  - Workflow canvas rendering
  - Drag-and-drop node management
  - Connection handling

- **lucide-react 0.555.0**: Icon library
  - Consistent iconography
  - Tree-shakeable imports
  - Used in: FloatingPalette, WorkflowSheet, RightPanel

### State Management & Data
- **zustand**: Lightweight state management
  - Global store without props drilling
  - Simple API with hooks
  - Used in: workflowStore.js
- **immer**: Immutable state updates
  - produce() for safe mutations
  - Simplifies nested object updates
  - Used in: store actions, WorkflowCanvas
- **zod**: Schema validation
  - Type-safe validation
  - Based on eCore specification
  - Used in: stepSchema.js
- **react-hook-form**: Form state management
  - @hookform/resolvers: Zod integration
  - Automatic validation
  - Used in: PropertiesPanel

### AWS Integration
- **aws-amplify 6.15.8**: AWS services integration
- **@aws-amplify/ui-react 6.13.1**: Pre-built AWS UI components

### Styling & UI Components
- **Tailwind CSS 4.1.17**: Utility-first CSS framework
  - @tailwindcss/postcss for processing
  - Custom configuration in tailwind.config.js
  - Responsive design optimized for desktop and tablets (1024px+)
  - Compact spacing utilities for efficient UI density
- **shadcn/ui**: Component library (copy-paste, not npm package)
  - Based on Radix UI primitives
  - Fully customizable with Tailwind
  - Components: Button, Sheet, Tooltip, Tabs
- **Radix UI**: Accessible component primitives
  - @radix-ui/react-dialog: Sheet/Dialog components
  - @radix-ui/react-tooltip: Tooltip functionality
  - @radix-ui/react-tabs: Tab navigation
  - @radix-ui/react-slot: Polymorphic component support
- **class-variance-authority 0.7.1**: Component variant management
- **clsx 2.1.1**: Conditional class names
- **tailwind-merge 2.7.0**: Merge Tailwind classes intelligently
- **PostCSS 8.5.6**: CSS transformation pipeline
- **Autoprefixer 10.4.22**: Vendor prefix automation

## Development Tools

### Code Quality
- **ESLint 9.39.1**: JavaScript linting
  - @eslint/js: Core ESLint rules
  - eslint-plugin-react-hooks: React Hooks rules
  - eslint-plugin-react-refresh: Fast Refresh compatibility
  - Configuration: eslint.config.js

### Compiler Optimization
- **babel-plugin-react-compiler 1.0.0**: React Compiler plugin
  - Automatic memoization
  - Performance optimization
  - Note: Impacts dev & build performance

### Type Support
- **@types/react 19.2.5**: React TypeScript definitions
- **@types/react-dom 19.2.3**: ReactDOM TypeScript definitions

## Configuration Files

### Build Configuration
- **vite.config.js**: Vite build settings and plugins
- **postcss.config.js**: PostCSS and Tailwind configuration
- **tailwind.config.js**: Tailwind CSS customization

### Code Quality
- **eslint.config.js**: ESLint rules and settings

### Package Management
- **package.json**: Dependencies and scripts
- **package-lock.json**: Locked dependency versions

### Entry Points
- **index.html**: HTML template
- **src/main.jsx**: Application bootstrap

## Development Commands

```bash
# Start development server with HMR
npm run dev

# Build for production
npm run build

# Lint code
npm run lint

# Preview production build
npm run preview
```

## Module System
- **Type: "module"**: ES modules enabled
- Import/export syntax throughout codebase
- Tree-shaking for optimized bundles

## Browser Compatibility
- Modern browsers with ES6+ support
- Vite targets browsers with native ESM support
- Optimized for desktop and large tablet viewports (1024px minimum width recommended)
- Not optimized for mobile phone displays

## AWS Configuration
- **aws-config.js**: Centralized AWS Amplify configuration
  - Region settings
  - Service endpoints
  - Authentication configuration

## UI/UX Design Principles
- **Library-First**: Use shadcn/ui + Radix UI for all standard UI components
- **Tailwind CSS**: Utility-first styling for all layouts and designs
- **Custom Components**: Only for domain-specific logic (ReactFlow nodes, workflow canvas)
- **Accessible**: Radix UI primitives ensure WCAG compliance
- **Composition**: Combine library components with Tailwind classes
- **Responsive**: Optimized for desktop and tablets (1024px+)
