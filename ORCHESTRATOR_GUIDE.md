# eCore v3 Orchestrator - Guía Completa

## Índice
1. [Arquitectura General](#arquitectura-general)
2. [Estructura del Workflow](#estructura-del-workflow)
3. [Tipos de Executors](#tipos-de-executors)
4. [Campos Comunes](#campos-comunes)
5. [Funcionalidades Especiales](#funcionalidades-especiales)
6. [Ejemplos Completos](#ejemplos-completos)

---

## Arquitectura General

El **eCore Orchestrator** implementa el patrón **Chain of Responsibility** para ejecutar flujos de trabajo (workflows) compuestos por múltiples pasos (steps). Cada step es ejecutado por un **Executor** específico según su tipo.

### Flujo de Ejecución

1. **Request** → `OrchestratorExecutor.executeTransaction()`
2. Carga el **App** (workflow JSON) desde base de datos
3. Valida **requiredParams**
4. Inicializa **WorkingMemory** (bolsa de datos compartida)
5. Ejecuta steps secuencialmente según `initialStep` y `next`
6. Cada step actualiza la **WorkingMemory**
7. Retorna **TransactionResponse** con datos de `output`

### WorkingMemory (Bolsa de Datos)

Es un `ConcurrentHashMap<String, Object>` que:
- Almacena todas las variables del flujo
- Las claves se convierten a **lowercase**
- Se actualiza después de cada step exitoso
- Persiste durante toda la ejecución del workflow

---

## Estructura del Workflow

```json
{
  "id": "API.EXAMPLE",
  "description": "Workflow description",
  "initialStep": "step1",
  "requiredParams": ["merchantId", "amount"],
  "paths": {
    "TaskPath": "regexp:^provider.example-ear-.[0-9.]*.ExampleTask"
  },
  "properties": {
    "globalVar": "value"
  },
  "output": {
    "RESULT": "$result",
    "STATUS": "$status"
  },
  "steps": {
    "step1": { /* step definition */ },
    "step2": { /* step definition */ }
  }
}
```

### Campos del Workflow

| Campo | Tipo | Obligatorio | Descripción |
|-------|------|-------------|-------------|
| `id` | String | ✅ | Identificador único del workflow (APP_ID) |
| `description` | String | ❌ | Descripción del workflow |
| `initialStep` | String | ✅ | ID del primer step a ejecutar |
| `requiredParams` | Array | ❌ | Parámetros obligatorios en el request |
| `paths` | Object | ❌ | Mapeo de alias a rutas JNDI (para Tasks) |
| `properties` | Object | ❌ | Variables globales del workflow |
| `output` | Object | ✅ | Mapeo de variables de salida |
| `steps` | Object | ✅ | Definición de todos los steps |

---

## Tipos de Executors

### 1. TASK (TaskExecutor)

Ejecuta un EJB Task implementado en el sistema.

```json
{
  "id": "step1",
  "name": "ProcessPayment",
  "type": "task",
  "first": true,
  "end": false,
  "source": "PaymentTask",
  "input": {
    "merchantId": "$merchantId",
    "amount": "$amount"
  },
  "onfail": "END",
  "compensate": null,
  "next": "step2",
  "properties": {},
  "conditions": []
}
```

**Campos específicos:**
- `source`: Alias del path JNDI (definido en `paths` del workflow) o path completo
- El Task debe implementar `com.quiputech.ecore.v3.commons.core.Task`

---

### 2. SCRIPT / SCRIPTTASK (ScriptExecutor)

Ejecuta código JavaScript que modifica la WorkingMemory.

```json
{
  "id": "step2",
  "name": "CalculateTotal",
  "type": "script",
  "end": false,
  "source": "wm.total = parseFloat(wm.amount) * 1.18; wm.currency = 'USD';",
  "input": {},
  "onfail": "CONTINUE",
  "next": "step3"
}
```

**Campos específicos:**
- `source`: Código JavaScript
- Acceso a WorkingMemory mediante objeto `wm`
- Puede leer y modificar variables: `wm.variable = value`

---

### 3. REST (RestExecutor)

Ejecuta llamadas HTTP REST.

```json
{
  "id": "step3",
  "name": "CallExternalAPI",
  "type": "rest",
  "end": false,
  "source": "https://api.example.com/payment",
  "input": {
    "endpoint": "https://api.example.com/payment/${merchantId}",
    "method": "POST",
    "body": "{\"amount\": \"$amount\", \"currency\": \"$currency\"}",
    "headers": "{\"Content-Type\": \"application/json\", \"Authorization\": \"Bearer $token\"}",
    "connectionTimeout": "5000",
    "socketTimeout": "30000",
    "managerTimeout": "30000"
  },
  "onfail": "END",
  "next": "step4"
}
```

**Campos específicos:**
- `source`: URL del endpoint (opcional si está en `input.endpoint`)
- `input.method`: **OBLIGATORIO** - `GET`, `POST`, `PUT`, `DELETE`, `PATCH`
- `input.endpoint`: URL (usa `source` si no está definido)
- `input.body`: JSON string del body (soporta variables con `$`)
- `input.headers`: JSON string con headers (soporta variables con `$`)
- `input.connectionTimeout`: milisegundos (default: 5000)
- `input.socketTimeout`: milisegundos (default: 30000)
- `input.managerTimeout`: milisegundos (default: 30000)

**Resultado:** Se guarda en `payload` como objeto `HttpResponse` con:
- `httpCode`: código HTTP
- `httpResponse`: body de la respuesta
- `isValid()`: true si código 2xx

---

### 4. GATEWAY (GatewayExecutor)

Evalúa condiciones para decidir el flujo de ejecución.

```json
{
  "id": "step4",
  "name": "CheckStatus",
  "type": "gateway",
  "end": false,
  "source": "",
  "input": {},
  "onfail": "END",
  "next": "",
  "conditions": [
    {
      "name": "approved",
      "parameter": "$status",
      "operator": "==",
      "value": "APPROVED",
      "next": "step5",
      "end": false,
      "properties": {
        "approvalCode": "00"
      }
    },
    {
      "name": "rejected",
      "parameter": "$status",
      "operator": "==",
      "value": "REJECTED",
      "next": "step6",
      "end": false
    },
    {
      "name": "default",
      "isdefault": true,
      "next": "step7",
      "end": false
    }
  ]
}
```

**Campos específicos:**
- `conditions`: **OBLIGATORIO** - Array de reglas
- `condition.name`: Nombre de la condición
- `condition.parameter`: Variable a evaluar (con `$`)
- `condition.operator`: Operador de comparación
- `condition.value`: Valor a comparar (puede ser variable con `$`)
- `condition.isdefault`: **true** para condición por defecto (obligatorio tener una)
- `condition.next`: Siguiente step si cumple (puede estar vacío si `end=true`)
- `condition.end`: **true** si es el último step
- `condition.properties`: Variables a agregar a WorkingMemory si cumple

**Operadores soportados:**
- `==` o `EQUAL`: Igual
- `!=` o `DISTINCT`: Diferente
- `>` o `GREATER`: Mayor que
- `<` o `LESS`: Menor que
- `>=` o `GREATEREQUAL`: Mayor o igual
- `<=` o `LESSEQUAL`: Menor o igual
- `IN`: Contenido en lista
- `!IN` o `NOTIN`: No contenido en lista

**Comportamiento:**
1. Se evalúan las condiciones en orden
2. La primera condición que cumple define el `next`
3. Si la condición tiene `properties`, se agregan a WorkingMemory
4. Si ninguna condición cumple, se usa la condición con `isdefault: true`
5. Si no hay condición default, se genera error
6. Si hay múltiples condiciones default, se genera error
7. El parámetro puede ser `null`, en ese caso solo se evalúa la condición default
8. Soporta comparación numérica (auto-detecta si es número) y string

---

### 5. RULEENGINE (RuleExecutor)

Ejecuta un ruleset de reglas de negocio.

```json
{
  "id": "step5",
  "name": "ApplyBusinessRules",
  "type": "ruleEngine",
  "end": false,
  "source": "$rulesetName",
  "input": {
    "amount": "$amount",
    "merchantId": "$merchantId",
    "country": "$country"
  },
  "onfail": "CONTINUE",
  "next": "step6"
}
```

**Campos específicos:**
- `source`: Nombre del ruleset (puede ser variable con `$`)
- El ruleset debe estar configurado en la base de datos
- Las variables de salida del ruleset se agregan automáticamente a WorkingMemory
- Si el ruleset retorna `generic.error.code`, se ejecuta `onfail`

---

### 6. LAMBDA (LambdaExecutor)

Invoca una función AWS Lambda.

```json
{
  "id": "step6",
  "name": "InvokeLambda",
  "type": "lambda",
  "end": false,
  "source": "LAMBDA_CONFIG_ID",
  "input": {},
  "onfail": "END",
  "next": "step7"
}
```

**Campos específicos:**
- `source`: ID de configuración Lambda (debe existir en tabla `LAMBDA_SETTINGS`)
- La configuración Lambda incluye: `functionName`, `region`, `payload`, `resultVariable`, `resultMode`

**Configuración Lambda en BD:**
```sql
INSERT INTO LAMBDA_SETTINGS (ID, FUNCTION_NAME, REGION, PAYLOAD, RESULT_VARIABLE, RESULT_MODE)
VALUES ('LAMBDA_CONFIG_ID', 'my-function', 'us-east-1', '{"data": "$merchantId"}', 'lambdaResult', 'STRING');
```

**ResultMode:**
- `STRING`: Resultado como string en `resultVariable`
- `MAP`: Resultado parseado como JSON y expandido en WorkingMemory

---

### 7. TRANSFORM (TransformExecutor)

Transforma datos usando templates.

```json
{
  "id": "step7",
  "name": "TransformData",
  "type": "transform",
  "end": false,
  "source": "#{\"merchantId\": \"$merchantId\", \"total\": \"$total\", \"timestamp\": \"${java.time.Instant.now()}\"}",
  "input": {},
  "onfail": "END",
  "next": "step8"
}
```

**Campos específicos:**
- `source`: Template inline con `#{}` o ID de TransformSettings
- Soporta expresiones con `$variable` y funciones Java
- El resultado se guarda en `payload`

**Transform desde BD:**
```json
{
  "source": "TRANSFORM_CONFIG_ID"
}
```

---

### 8. EXPRESSION (ExpressionExecutor)

Evalúa expresiones JSONPath sobre variables.

```json
{
  "id": "step8",
  "name": "ExtractValue",
  "type": "expression",
  "end": false,
  "source": "$payload.data[0].transactionId",
  "input": {},
  "onfail": "CONTINUE",
  "next": "step9"
}
```

**Campos específicos:**
- `source`: Expresión JSONPath (ej: `$variable.field[0].value`)
- La variable debe contener un JSON válido
- El resultado se guarda en `payload`

---

### 9. APP / FLOW (AppExecutor)

Invoca otro workflow (sub-flujo).

```json
{
  "id": "step9",
  "name": "CallSubFlow",
  "type": "app",
  "end": true,
  "source": "$subFlowId",
  "input": {
    "merchantId": "$merchantId",
    "terminalId": "$terminalId",
    "amount": "$amount"
  },
  "onfail": "END",
  "next": ""
}
```

**Campos específicos:**
- `source`: APP_ID del workflow a invocar (puede ser variable con `$`)
- Validación: No puede invocar el mismo APP_ID (evita loops infinitos)
- El resultado del sub-flujo se agrega a WorkingMemory

---

### 10. DISCOVERY (DiscoveryExecutor)

Invoca un microservicio registrado en Discovery Service.

```json
{
  "id": "step10",
  "name": "CallMicroservice",
  "type": "discovery",
  "end": false,
  "source": "service-name/endpoint",
  "input": {
    "param1": "$value1"
  },
  "onfail": "END",
  "next": "step11"
}
```

**Campos específicos:**
- `source`: Nombre del servicio registrado en Discovery
- Endpoint: `http://localhost:8080/api.discovery/v2/service/dynamic/lookup`
- El resultado se guarda en `payload`

---

### 11. REMOTETASK (RemoteTaskExecutor)

Invoca un Task remoto a través de Discovery Service.

```json
{
  "id": "step11",
  "name": "CallRemoteTask",
  "type": "remoteTask",
  "end": true,
  "source": "remote-service/task-name",
  "input": {
    "data": "$data"
  },
  "onfail": "END",
  "next": ""
}
```

**Campos específicos:**
- `source`: Ruta del servicio remoto
- Endpoint: `http://localhost:8080/api.discovery/v2/service/static/lookup`
- Espera un `TaskResponse` como respuesta

---

## Campos Comunes

### Campos Obligatorios

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | String | Identificador único del step |
| `type` | String | Tipo de executor (case-insensitive) |

### Campos Opcionales

| Campo | Tipo | Default | Descripción |
|-------|------|---------|-------------|
| `name` | String | `""` | Nombre descriptivo del step |
| `description` | String | `""` | Descripción del step |
| `first` | Boolean | `false` | Marca el primer step (alternativa a `initialStep`) |
| `end` | Boolean | `false` | Marca el último step del flujo |
| `source` | String | `""` | Fuente/código/path según el tipo de executor |
| `input` | Object | `{}` | Variables de entrada para el step |
| `next` | String | `""` | ID del siguiente step |
| `onfail` | String | `"END"` | Comportamiento en caso de error |
| `compensate` | String | `null` | Step de compensación |
| `properties` | Object | `{}` | Variables adicionales |
| `conditions` | Array | `[]` | Condiciones (solo para Gateway) |
| `output` | Object | `null` | Alias de salida del step |

---

## Sintaxis de Variables y Expresiones

### 1. Variables Simples

```json
{
  "input": {
    "merchantId": "$merchantId",
    "terminalId": ":terminalId"
  }
}
```

- **Prefijo `$`**: Resuelve variable desde WorkingMemory
- **Prefijo `:`**: Alternativa al prefijo `$`
- **Sin prefijo**: Valor literal/fijo

### 2. Variables Anidadas (Navegación JSON)

```json
{
  "input": {
    "transactionId": "$payload.transaction.id",
    "firstItem": "$response.data[0].name"
  }
}
```

- Navega en objetos JSON almacenados en WorkingMemory
- Usa notación de punto: `$variable.property.subproperty`
- Soporta arrays: `$variable.array[0].property`
- Si la variable no existe, retorna `null`

### 3. Expresiones JSONPath

```json
{
  "source": "$payload.data[0].transactionId"
}
```

- Extrae valores específicos de estructuras JSON complejas
- Usado principalmente en **ExpressionExecutor**
- Sintaxis: `$variable.path.to.value`

### 4. Expresiones MVEL

```json
{
  "input": {
    "isHighAmount": "#{amount > 1000}",
    "isApproved": "#{status == 'APPROVED'}"
  }
}
```

- Evalúa expresiones booleanas
- Sintaxis: `#{expression}`
- Retorna `"true"` o `"false"` como string
- Accede a variables de WorkingMemory directamente

### 5. Comodín (Wildcard)

```json
{
  "input": {
    "specificVar": "$merchantId",
    "*": "*"
  }
}
```

- `"*": "*"` copia **TODAS** las variables de WorkingMemory al input
- Útil para pasar todo el contexto a un sub-flujo o task
- Las variables específicas se procesan primero, luego se agrega el resto

### 6. Valores Literales

```json
{
  "input": {
    "currency": "USD",
    "timeout": "30000",
    "enabled": "true"
  }
}
```

- Sin prefijo `$` o `:` se trata como valor literal
- Se pasa tal cual al executor

---

## Funcionalidades Especiales

### 1. Properties

El campo `properties` permite agregar variables a la WorkingMemory:

**A nivel de Workflow:**
```json
{
  "properties": {
    "environment": "production",
    "timeout": "30000"
  }
}
```

**A nivel de Step:**
```json
{
  "id": "step1",
  "properties": {
    "retryCount": "3",
    "logLevel": "DEBUG"
  }
}
```

**A nivel de Condition (Gateway):**
```json
{
  "conditions": [
    {
      "name": "approved",
      "parameter": "$status",
      "operator": "==",
      "value": "OK",
      "next": "step2",
      "properties": {
        "approvalCode": "00",
        "message": "Transaction approved"
      }
    }
  ]
}
```

Las properties se agregan a WorkingMemory cuando:
- **Workflow**: Al inicio de la ejecución
- **Step**: Antes de ejecutar el step
- **Condition**: Cuando la condición se cumple

---

### 2. Input

El campo `input` define las variables que se pasan al executor:

```json
{
  "input": {
    "merchantId": "$merchantId",
    "amount": "$amount",
    "fixedValue": "100",
    "jsonExpression": "$payload.data[0].value",
    "mvelExpression": "#{merchantId == '12345'}",
    "*": "*"
  }
}
```

**Características:**
- **Variables**: `$variable` o `:variable` - Resuelve desde WorkingMemory
- **Variables anidadas**: `$object.property.subproperty` - Navega en objetos JSON
- **Expresiones JSONPath**: `$variable.data[0].value` - Extrae valores de JSON
- **Expresiones MVEL**: `#{expression}` - Evalúa expresiones booleanas
- **Comodín**: `"*": "*"` - Copia TODAS las variables de WorkingMemory al input
- **Valores fijos**: Sin prefijo - Se pasan tal cual
- Los valores se resuelven desde WorkingMemory antes de ejecutar el step
- Se crea un nuevo `TaskRequest` con estos datos

---

### 3. Output

El campo `output` permite mapear variables de salida:

**A nivel de Workflow:**
```json
{
  "output": {
    "TRANSACTION_ID": "$transactionId",
    "STATUS": "$status",
    "AMOUNT": "$total"
  }
}
```

**A nivel de Step:**
```json
{
  "id": "step1",
  "output": {
    "alias": {
      "responseCode": "taskResponseCode",
      "responseMessage": "taskMessage"
    }
  }
}
```

El output del step permite renombrar variables:
- `responseCode` de la respuesta → `taskResponseCode` en WorkingMemory

---

### 4. OnFail (Manejo de Errores)

Valores posibles:

| Valor | Comportamiento |
|-------|----------------|
| `EXIT` | Lanza `OrchestratorException` y termina |
| `END` | Marca `end=true` y termina el flujo |
| `CONTINUE` | Ignora el error y continúa al siguiente step |
| `COMPENSATE` | Va al step definido en `compensate` |

**Ejemplo con COMPENSATE:**
```json
{
  "id": "step1",
  "type": "task",
  "source": "PaymentTask",
  "onfail": "COMPENSATE",
  "compensate": "rollbackStep",
  "next": "step2"
}
```

---

### 5. Conditions (Gateway)

Las condiciones permiten flujo condicional:

```json
{
  "conditions": [
    {
      "name": "highAmount",
      "parameter": "$amount",
      "operator": ">",
      "value": "1000",
      "next": "manualApproval",
      "properties": {
        "requiresApproval": "true"
      }
    },
    {
      "name": "lowAmount",
      "parameter": "$amount",
      "operator": "<=",
      "value": "1000",
      "next": "autoApproval"
    },
    {
      "name": "default",
      "default": true,
      "next": "errorStep"
    }
  ]
}
```

**Reglas:**
- Se evalúan en orden
- La primera que cumple define el `next`
- **Obligatorio** tener una condición con `isdefault: true`
- Si ninguna cumple, se usa la default
- Solo puede haber UNA condición default
- La condición default no requiere `parameter`, `operator` ni `value`

---

### 6. Paths (Mapeo JNDI)

El campo `paths` mapea alias a rutas JNDI para Tasks:

```json
{
  "paths": {
    "PaymentTask": "regexp:^provider.payment-ear-.[0-9.]*.PaymentTask",
    "ValidationTask": "java:global/provider.validation-ear-1.0/ValidationTask"
  }
}
```

En el step:
```json
{
  "source": "PaymentTask"
}
```

El orchestrator resuelve `PaymentTask` → ruta JNDI completa.

---

### 7. Variables Automáticas

El orchestrator agrega automáticamente a WorkingMemory:

| Variable | Descripción |
|----------|-------------|
| `merchantid` | ID del comercio (del request) - lowercase |
| `terminalid` | ID del terminal (del request) - lowercase |
| `app_id` | ID del workflow actual - lowercase |
| `app_version` | Versión del workflow - lowercase |
| `externalid` | ID externo de la transacción - lowercase |
| `ecorev3logstrategy` | Estrategia de logging (ALL, TASK, NONE) - lowercase |
| `ecorev3workflowidentifier` | ID único de ejecución - lowercase |
| `x-correlation-id` | ID de correlación - lowercase |
| `task.{name}.responsecode` | Código de respuesta del task - lowercase |
| `task.{name}.responsemessage` | Mensaje de respuesta del task - lowercase |

**IMPORTANTE**: Todas las claves en WorkingMemory se convierten automáticamente a **lowercase**

---

### 8. Variables de Salida

Al finalizar el workflow, se retornan solo las variables definidas en `output`:

```json
{
  "output": {
    "RESULT": "$result",
    "CODE": "$generic.error.code",
    "MESSAGE": "$generic.error.message"
  }
}
```

Si el workflow tiene error, se agregan automáticamente:
- `generic.error.code`: Código de error
- `generic.error.message`: Mensaje de error

---

## Ejemplos Completos

### Ejemplo 1: Flujo de Pago Simple

```json
{
  "id": "API.PAYMENT",
  "description": "Payment processing workflow",
  "initialStep": "validateInput",
  "requiredParams": ["merchantId", "amount", "cardNumber"],
  "paths": {
    "ValidationTask": "regexp:^provider.validation-ear-.[0-9.]*.ValidationTask",
    "PaymentTask": "regexp:^provider.payment-ear-.[0-9.]*.PaymentTask"
  },
  "properties": {
    "currency": "USD",
    "country": "US"
  },
  "output": {
    "TRANSACTION_ID": "$transactionId",
    "STATUS": "$status",
    "APPROVAL_CODE": "$approvalCode"
  },
  "steps": {
    "validateInput": {
      "id": "validateInput",
      "name": "ValidateInput",
      "type": "task",
      "first": true,
      "source": "ValidationTask",
      "input": {
        "cardNumber": "$cardNumber",
        "amount": "$amount"
      },
      "onfail": "END",
      "next": "processPayment"
    },
    "processPayment": {
      "id": "processPayment",
      "name": "ProcessPayment",
      "type": "task",
      "source": "PaymentTask",
      "input": {
        "merchantId": "$merchantId",
        "amount": "$amount",
        "cardNumber": "$cardNumber",
        "currency": "$currency"
      },
      "onfail": "COMPENSATE",
      "compensate": "rollback",
      "next": "checkStatus"
    },
    "checkStatus": {
      "id": "checkStatus",
      "name": "CheckStatus",
      "type": "gateway",
      "conditions": [
        {
          "name": "approved",
          "parameter": "$status",
          "operator": "==",
          "value": "APPROVED",
          "next": "sendNotification",
          "properties": {
            "approvalCode": "00"
          }
        },
        {
          "name": "rejected",
          "parameter": "$status",
          "operator": "==",
          "value": "REJECTED",
          "next": "handleRejection"
        },
        {
          "name": "default",
          "default": true,
          "next": "handleError"
        }
      ],
      "onfail": "END",
      "next": ""
    },
    "sendNotification": {
      "id": "sendNotification",
      "name": "SendNotification",
      "type": "rest",
      "source": "https://api.notification.com/send",
      "input": {
        "method": "POST",
        "body": "{\"merchantId\": \"$merchantId\", \"status\": \"$status\", \"transactionId\": \"$transactionId\"}",
        "headers": "{\"Content-Type\": \"application/json\"}"
      },
      "onfail": "CONTINUE",
      "next": "end",
      "end": true
    },
    "handleRejection": {
      "id": "handleRejection",
      "name": "HandleRejection",
      "type": "script",
      "source": "wm.status = 'REJECTED'; wm.approvalCode = '05';",
      "onfail": "CONTINUE",
      "next": "end",
      "end": true
    },
    "handleError": {
      "id": "handleError",
      "name": "HandleError",
      "type": "script",
      "source": "wm.status = 'ERROR'; wm['generic.error.code'] = -1; wm['generic.error.message'] = 'Unknown error';",
      "onfail": "CONTINUE",
      "next": "end",
      "end": true
    },
    "rollback": {
      "id": "rollback",
      "name": "Rollback",
      "type": "task",
      "source": "RollbackTask",
      "input": {
        "transactionId": "$transactionId"
      },
      "onfail": "EXIT",
      "next": "end",
      "end": true
    }
  }
}
```

---

### Ejemplo 2: Flujo con Lambda y Transform

```json
{
  "id": "API.FRAUD_CHECK",
  "description": "Fraud detection workflow",
  "initialStep": "transformData",
  "requiredParams": ["merchantId", "transactionData"],
  "output": {
    "FRAUD_SCORE": "$fraudScore",
    "DECISION": "$decision"
  },
  "steps": {
    "transformData": {
      "id": "transformData",
      "name": "TransformData",
      "type": "transform",
      "first": true,
      "source": "#{\"merchant\": \"$merchantId\", \"data\": $transactionData, \"timestamp\": \"${java.time.Instant.now()}\"}",
      "onfail": "END",
      "next": "invokeFraudLambda"
    },
    "invokeFraudLambda": {
      "id": "invokeFraudLambda",
      "name": "InvokeFraudLambda",
      "type": "lambda",
      "source": "FRAUD_DETECTION_LAMBDA",
      "onfail": "END",
      "next": "extractScore"
    },
    "extractScore": {
      "id": "extractScore",
      "name": "ExtractScore",
      "type": "expression",
      "source": "$lambdaResult.score",
      "onfail": "END",
      "next": "evaluateScore"
    },
    "evaluateScore": {
      "id": "evaluateScore",
      "name": "EvaluateScore",
      "type": "gateway",
      "conditions": [
        {
          "name": "lowRisk",
          "parameter": "$payload",
          "operator": "<",
          "value": "30",
          "next": "approve",
          "properties": {
            "decision": "APPROVED",
            "fraudScore": "$payload"
          }
        },
        {
          "name": "highRisk",
          "parameter": "$payload",
          "operator": ">=",
          "value": "30",
          "next": "reject",
          "properties": {
            "decision": "REJECTED",
            "fraudScore": "$payload"
          }
        },
        {
          "name": "default",
          "default": true,
          "next": "reject"
        }
      ],
      "onfail": "END",
      "next": ""
    },
    "approve": {
      "id": "approve",
      "name": "Approve",
      "type": "script",
      "source": "wm.status = 'APPROVED';",
      "end": true
    },
    "reject": {
      "id": "reject",
      "name": "Reject",
      "type": "script",
      "source": "wm.status = 'REJECTED';",
      "end": true
    }
  }
}
```

---

## Resumen de Tipos de Executors

| Tipo | Descripción | Source | Input Especial |
|------|-------------|--------|----------------|
| `task` | Ejecuta EJB Task | Path JNDI o alias | Variables del task |
| `script` | Ejecuta JavaScript | Código JS | - |
| `rest` | Llamada HTTP | URL | method, body, headers, timeouts |
| `gateway` | Evaluación condicional | - | conditions |
| `ruleEngine` | Ejecuta ruleset | Nombre ruleset | Variables del ruleset |
| `lambda` | Invoca AWS Lambda | Config ID | - |
| `transform` | Transforma datos | Template o Config ID | - |
| `expression` | Evalúa JSONPath | Expresión JSONPath | - |
| `app` / `flow` | Invoca sub-workflow | APP_ID | Variables del sub-workflow |
| `discovery` | Invoca microservicio | Service name | Variables del servicio |
| `remoteTask` | Invoca Task remoto | Service/Task path | Variables del task |

---

## Notas Importantes

1. **Case Insensitive Types**: Los tipos de executors son case-insensitive (`task` = `TASK` = `Task`)
2. **Variables**: Usar `$variable` o `:variable` para referenciar variables de WorkingMemory
3. **Lowercase Keys**: **CRÍTICO** - Todas las claves en WorkingMemory se convierten a lowercase automáticamente
4. **Variables Anidadas**: Soporta navegación en objetos JSON: `$object.property.subproperty`
5. **Expresiones JSONPath**: Extrae valores de JSON: `$payload.data[0].value`
6. **Expresiones MVEL**: Evalúa condiciones: `#{amount > 1000}`
7. **Input Comodín**: `"*": "*"` copia todas las variables de WorkingMemory
8. **Logging**: Se registra en `LOG_TASK_EXECUTION` según `ecorev3LogStrategy`
9. **Transaccionalidad**: Cada step es independiente, usar `compensate` para rollback
10. **Timeout**: Configurar timeouts apropiados en REST y Lambda
11. **Error Handling**: Siempre definir `onfail` para manejo de errores
12. **Testing**: Usar el Flow Designer para debuguear workflows paso a paso

---

## Referencias

- **Repositorio**: `ecore.v3.master`
- **Módulo Orchestrator**: `ecore.v3.orchestrator-ejb`
- **Flow Engine**: `ecore.v3.flowengine`
- **Commons**: `ecore.v3.commons`
- **Flow Designer**: `ecore.v3.flowdesigner` (http://localhost:8080/flowdesigner)
