import { z } from 'zod';

export const STEP_TYPES = ['task', 'remote', 'script', 'ruleengine', 'rest', 'transform', 'discovery', 'gateway', 'router', 'app', 'flow', 'lambda', 'expression'];
export const ONFAIL_STRATEGIES = ['END', 'CONTINUE', 'COMPENSATE', 'EXIT'];
export const GATEWAY_OPERATORS = ['==', '!=', '>', '<', '>=', '<=', 'IN', '!IN', 'EQUAL', 'DISTINCT', 'GREATER', 'LESS', 'GREATEREQUAL', 'LESSEQUAL', 'NOTIN'];

const conditionSchema = z.object({
  name: z.string(),
  parameter: z.string().optional(),
  operator: z.string().optional(),
  value: z.string().optional(),
  next: z.string(),
  end: z.boolean().optional(),
  isdefault: z.boolean().optional(),
  properties: z.record(z.any()).optional()
});

export const stepSchema = z.object({
  id: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  type: z.string(),
  first: z.boolean().optional(),
  end: z.boolean().optional(),
  source: z.string().optional(),
  input: z.record(z.any()).optional(),
  next: z.string().optional(),
  onfail: z.string().default('END'),
  compensate: z.string().optional(),
  properties: z.record(z.any()).optional(),
  conditions: z.array(conditionSchema).optional(),
  output: z.object({
    alias: z.record(z.string()).optional()
  }).optional(),
  layout: z.object({
    x: z.number(),
    y: z.number()
  }).optional()
});

export const workflowSchema = z.object({
  id: z.string().min(1),
  description: z.string().optional(),
  initialStep: z.string(),
  requiredParams: z.array(z.string()).optional(),
  output: z.record(z.string()).optional(),
  paths: z.record(z.string()).optional(),
  properties: z.record(z.any()).optional(),
  steps: z.record(stepSchema)
});
