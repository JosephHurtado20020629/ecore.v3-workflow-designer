# eCore v3 Orchestrator - Complete Guide

## Overview
eCore v3 is a workflow orchestration engine that executes business logic as directed graphs defined in JSON format. The engine processes step-by-step orchestrated business processes with support for conditional logic, error handling, and SAGA transaction patterns.

## Architecture

### Architecture
- **Pattern**: Chain of Responsibility
- **WorkingMemory**: ConcurrentHashMap<String, Object> - all keys converted to **lowercase**
- **Execution Flow**: Request → Load App → Validate requiredParams → Initialize WorkingMemory → Execute steps → Return TransactionResponse

### Executor Types Summary

| Type | Description | Source Field | Key Input Parameters |
|------|-------------|--------------|---------------------|
| `task` | Execute EJB Task | JNDI path or alias | Task-specific variables |
| `script` | Execute JavaScript | JavaScript code | Access via `wm` object |
| `rest` | HTTP REST call | URL endpoint | endpoint, method, body, headers, timeouts |
| `gateway` | Conditional branching | - | conditions array |
| `ruleEngine` | Execute business rules | Ruleset name | Ruleset variables |
| `lambda` | Invoke AWS Lambda | Lambda config ID | - |
| `transform` | Data transformation | Template or config ID | - |
| `expression` | JSONPath evaluation | JSONPath expression | - |
| `app`/`flow` | Invoke sub-workflow | APP_ID | Sub-workflow variables |
| `discovery` | Call microservice | Service name | Service variables |
| `remoteTask` | Remote task invocation | Service/Task path | Task variables |

### REST Executor Details (Critical)

**Input Parameters (lowercase):**
- `endpoint`: URL (optional if `source` is set)
- `method`: **REQUIRED** - GET, POST, PUT, DELETE, PATCH
- `body`: JSON string (supports variables with `$`)
- `headers`: JSON string (supports variables with `$`)
- `connectionTimeout`: milliseconds (default: 5000)
- `socketTimeout`: milliseconds (default: 30000)
- `managerTimeout`: milliseconds (default: 30000)

**Variable Resolution:**
- Variables in `endpoint`, `body`, and `headers` are resolved using MessageBuilder
- Supports `$variable` syntax
- Example: `"body": "{\"amount\": \"$amount\", \"currency\": \"$currency\"}"`

**Response:**
- Stored in `payload` as HttpResponse object
- `httpCode`: HTTP status code
- `httpResponse`: Response body
- `isValid()`: true if 2xx status

### Gateway Executor Details

**Operators:**
- `==` or `EQUAL`: Equal
- `!=` or `DISTINCT`: Not equal
- `>` or `GREATER`: Greater than
- `<` or `LESS`: Less than
- `>=` or `GREATEREQUAL`: Greater or equal
- `<=` or `LESSEQUAL`: Less or equal
- `IN`: Contained in list
- `!IN` or `NOTIN`: Not contained in list

**Condition Structure:**
```json
{
  "name": "condition_name",
  "parameter": "$variable",
  "operator": "==",
  "value": "expected_value",
  "next": "next_step_id",
  "end": false,
  "properties": {
    "key": "value"
  }
}
```

**Rules:**
- Conditions evaluated in order
- First matching condition defines `next`
- **REQUIRED**: One condition with `isdefault: true`
- If condition has `properties`, they are added to WorkingMemory
- Supports numeric and string comparison

### Script Executor Details

**Access WorkingMemory:**
- Use `wm` object to read/write variables
- Example: `wm.total = parseFloat(wm.amount) * 1.18;`
- Example: `wm.currency = 'USD';`

### Variable Syntax

**Prefixes:**
- `$variable`: Resolve from WorkingMemory
- `:variable`: Alternative to `$`
- No prefix: Literal value

**Nested Navigation:**
- `$object.property.subproperty`: Navigate JSON objects
- `$array[0].property`: Access array elements
- Returns `null` if path doesn't exist

**Expressions:**
- **JSONPath**: `$payload.data[0].transactionId`
- **MVEL**: `#{amount > 1000}` - returns "true" or "false" as string

**Wildcard:**
- `"*": "*"` in input copies ALL WorkingMemory variables

### Common Step Fields

**Required:**
- `id`: Unique step identifier
- `type`: Executor type (case-insensitive)

**Optional:**
- `name`: Descriptive name
- `description`: Step description
- `first`: Mark as first step (alternative to initialStep)
- `end`: Mark as last step
- `source`: Source/code/path depending on executor type
- `input`: Input variables map
- `next`: Next step ID
- `onfail`: Error handling (END, CONTINUE, COMPENSATE, EXIT)
- `compensate`: Compensation step ID
- `properties`: Additional variables
- `conditions`: Conditions array (gateway only)
- `output`: Output alias mapping

### OnFail Strategies

| Value | Behavior |
|-------|----------|
| `EXIT` | Throw OrchestratorException and terminate |
| `END` | Set end=true and terminate workflow |
| `CONTINUE` | Ignore error and continue to next step |
| `COMPENSATE` | Go to step defined in `compensate` field |

### Automatic Variables

Added to WorkingMemory automatically (all lowercase):
- `merchantid`: Merchant ID from request
- `terminalid`: Terminal ID from request
- `app_id`: Current workflow ID
- `app_version`: Workflow version
- `externalid`: External transaction ID
- `ecorev3logstrategy`: Logging strategy (ALL, TASK, NONE)
- `ecorev3workflowidentifier`: Unique execution ID
- `x-correlation-id`: Correlation ID
- `task.{name}.responsecode`: Task response code
- `task.{name}.responsemessage`: Task response message

### Properties Behavior

**Workflow Level:**
- Added to WorkingMemory at execution start

**Step Level:**
- Added to WorkingMemory before step execution

**Condition Level (Gateway):**
- Added to WorkingMemory when condition matches

### Output Mapping

**Workflow Level:**
```json
{
  "output": {
    "TRANSACTION_ID": "$transactionId",
    "STATUS": "$status"
  }
}
```

**Step Level:**
```json
{
  "output": {
    "alias": {
      "responseCode": "taskResponseCode"
    }
  }
}
```

### Critical Notes

1. **All WorkingMemory keys are lowercase** - This is critical for variable resolution
2. **REST parameters are lowercase**: endpoint, method, body, headers, connectionTimeout, socketTimeout, managerTimeout
3. **Gateway must have one default condition** with `isdefault: true`
4. **Script executor** uses `wm` object to access WorkingMemory
5. **Variable resolution** supports nested navigation and JSONPath
6. **Input wildcard** `"*": "*"` copies all WorkingMemory variables
7. **Types are case-insensitive**: task = TASK = Task

### Integration with UI

**PropertiesPanel should support:**
- All executor types listed above
- REST-specific input parameters (lowercase)
- Gateway conditions with all operators
- Script source code editing
- Variable syntax hints ($variable)
- Properties configuration at step level
- Output alias mapping
- OnFail strategies with compensate step selection

**Validation Rules:**
- REST: method is required
- Gateway: must have at least one condition with isdefault: true
- Gateway: only one default condition allowed
- App: cannot invoke same APP_ID (prevent infinite loops)
- All step IDs must be unique within workflow
- initialStep must reference existing step
- next references must point to valid steps or be empty
