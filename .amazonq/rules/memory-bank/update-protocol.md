# Memory Bank Update Protocol

## Purpose
This document establishes the protocol for maintaining the memory bank documentation when the project structure, architecture, or key features change.

## When to Update Memory Bank

### Mandatory Updates
Update memory bank documentation immediately when:
- **Architecture changes**: New state management patterns, routing systems, or major library additions
- **UI/UX redesign**: Layout changes, new component patterns, or styling system modifications
- **Feature additions**: New major features or capabilities
- **Technology stack changes**: Framework upgrades, new dependencies, or build tool changes
- **File structure reorganization**: Directory restructuring or component relocation
- **Design system changes**: New spacing scales, typography systems, or color palettes
- **Responsive behavior modifications**: Breakpoint changes or viewport optimizations

### Files to Update

#### product.md
Update when:
- New features are added or removed
- Value proposition changes
- Target user personas shift
- Key capabilities expand

#### tech.md
Update when:
- Dependencies are added, removed, or upgraded
- Build configuration changes
- New development tools are introduced
- Browser compatibility requirements change
- UI/UX design principles are established or modified

#### guidelines.md
Update when:
- Coding patterns change
- New styling conventions are adopted
- Component structure patterns evolve
- Layout specifications are modified
- Responsive behavior changes
- Spacing or typography scales are adjusted

#### structure.md
Update when:
- Directory organization changes
- New components are added to core architecture
- Component relationships shift
- Data flow patterns change

#### ecore-reference.md
Update when:
- Workflow engine specifications change
- New step types are supported
- JSON schema evolves

## Update Process

### 1. Identify Changes
Document what changed:
- What was the previous state?
- What is the new state?
- Why was the change made?
- Does it affect component strategy (library vs custom)?

### 2. Determine Scope
Identify which memory bank files are affected:
- Does this change architecture? → structure.md, guidelines.md
- Does this change UI/UX? → tech.md, guidelines.md, product.md
- Does this add features? → product.md, structure.md
- Does this change tech stack? → tech.md

### 3. Update Documentation
For each affected file:
- Locate relevant sections
- Update with new information
- Remove obsolete information
- Add new sections if needed
- Maintain consistent formatting

### 4. Verify Consistency
Ensure:
- All cross-references between files are accurate
- No contradictory information exists
- Examples reflect current implementation
- Code snippets are up-to-date

## Recent Updates Log

### 2024-01 - Library-First Architecture & Implementation Philosophy
**Changes Made:**
- Removed Atomic Design methodology from memory bank
- Established library-first approach: shadcn/ui + Radix UI + Tailwind CSS
- Custom components only for domain-specific logic
- Integrated shadcn/ui component library (Button, Sheet, Tabs, Tooltip)
- Added TooltipProvider for tooltips
- Created lib/utils.js with cn() utility
- **Added implementation philosophy**: Never implement custom solutions if libraries provide the functionality
- **Policy**: Always check library documentation before writing custom code
- **Policy**: Recommend new libraries when manual implementation becomes complex

**Files Updated:**
- Deleted atomic-design.md
- guidelines.md: Added library-first component strategy and implementation philosophy
- structure.md: Removed atomic design references
- tech.md: Updated UI/UX design principles
- update-protocol.md: Updated recent changes log

**Dependencies:**
- @radix-ui/react-dialog (Sheet component)
- @radix-ui/react-tooltip (Tooltips)
- @radix-ui/react-tabs (Tab navigation)
- @radix-ui/react-slot (Polymorphic components)
- class-variance-authority (Component variants)
- clsx + tailwind-merge (Class utilities)

**Rationale:**
Simplify architecture by using established UI libraries instead of custom component hierarchies. Avoid reinventing the wheel - use library APIs as documented. Recommend new libraries when needed.

### 2024 - UI Compact Redesign
**Changes Made:**
- Step palette reduced from 288px to 64px (icon-only vertical layout)
- Workflow sidebar reduced from 256px to 224px with collapsible functionality
- Properties panel reduced from 384px to 320px with tighter spacing
- Header height reduced from 64px to 56px
- Implemented dark theme for step palette (slate-800/900)
- Added micro typography scale (9px, 10px, 11px)
- Introduced compact spacing scale (p-1.5, p-2, p-2.5, p-3)
- Added collapsible workflow sidebar with toggle button
- Optimized for desktop/tablet only (1024px+ minimum)

**Files Updated:**
- product.md: Added responsive design features, updated key features
- tech.md: Added UI/UX design principles section, responsive behavior notes
- guidelines.md: Added UI Layout Specifications, Responsive Behavior sections, updated styling patterns

**Rationale:**
Maximize canvas space for complex workflow visualization while maintaining all functionality in a more compact, professional interface.

## Maintenance Guidelines

### Frequency
- Review memory bank after every major feature implementation
- Update immediately when architecture changes
- Update when new libraries are added or implementation patterns change
- Quarterly review for accuracy and completeness

### Quality Standards
- Documentation must reflect actual implementation
- Code examples must be tested and working
- Specifications must be precise and measurable
- Cross-references must be accurate

### Responsibility
- Developer implementing changes updates relevant memory bank files
- Changes to memory bank are part of the feature implementation
- Memory bank updates are reviewed alongside code changes

## Template for Update Entries

```markdown
### [Date] - [Change Title]
**Changes Made:**
- Bullet list of specific changes
- Include measurements, values, and specifics

**Files Updated:**
- filename.md: What was updated in this file

**Rationale:**
Brief explanation of why the change was made
```
