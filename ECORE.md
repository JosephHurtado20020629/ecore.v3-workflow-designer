Manual Técnico Detallado: Orquestador eCore v3Este documento ofrece una descripción exhaustiva de la arquitectura de flujos de trabajo, la estructura de datos, los tipos de tareas disponibles y sus parámetros de configuración en el motor eCore v3.1. Estructura del Flujo de Trabajo (Workflow)Un flujo en eCore v3 es un grafo dirigido definido en formato JSON. Representa una lógica de negocio orquestada paso a paso.Propiedades Globales del Flujo (App)CampoTipoObligatorioDescripciónEjemploidStringSíIdentificador único del flujo. Usado para invocarlo.API.AUTHORIZATIONdescriptionStringNoDescripción legible del propósito del flujo.Proceso de autorización de pagosinitialStepStringSíID del primer paso (step) a ejecutar.step0requiredParamsList<String>NoLista de nombres de variables que deben existir en el input inicial. Si falta alguno, el flujo falla inmediatamente.["merchantId", "amount", "currencyId"]outputMap<String, String>NoDefine qué variables del contexto interno se expondrán en la respuesta final JSON. Clave: Nombre en respuesta, Valor: Variable interna (usando $).{ "STATUS": "$auth.status" }pathsMap<String, String>NoMapeo de alias a implementaciones Java (Beans). Permite desacoplar el nombre lógico del servicio de su clase real.{ "Auth": "com.quiputech...AuthorizationTask" }propertiesMap<String, String>NoConfiguración estática global accesible durante todo el flujo.{ "timeout": "3000" }stepsMap<String, Step>SíColección de todos los pasos que componen el flujo. La clave es el ID del paso.(Ver sección Pasos)2. Estructura de un Paso (Step)Cada paso es una unidad de ejecución. Todos los pasos comparten ciertos campos comunes, pero su comportamiento depende del type.Campos ComunesCampoTipoDescripciónidStringIdentificador único del paso dentro del flujo.nameStringNombre legible para identificar el paso en logs o diagramas.typeStringDefine el tipo de ejecutor (ver sección Tipos de Tareas). Valor por defecto: task.nextStringID del siguiente paso a ejecutar si este paso es exitoso. Si es vacío o nulo, el flujo termina (éxito).inputMap<String, String>Mapeo de variables de entrada para este paso específico. • Clave: Nombre del parámetro que espera la tarea Java.• Valor: Valor estático o variable del contexto (prefijo $).outputOutputDescriptorConfiguración para mapear la salida de la tarea al contexto global. • alias: Mapa para renombrar variables de salida.onfailStringEstrategia de manejo de errores (ver sección Control de Errores). Valores: END, CONTINUE, COMPENSATE, EXIT.compensateStringID del paso a ejecutar si se activa la estrategia COMPENSATE (Transacción SAGA).sourceStringNombre del Bean o servicio que ejecuta la lógica (referencia a paths).3. Tipos de Tareas (Executors)El motor selecciona el Executor adecuado según el campo type del paso. A continuación se detallan los tipos soportados con ejemplos de configuración.A. Tareas de Lógica de Negocio1. task (Tarea Estándar)Clase: TaskExecutorFunción: Ejecuta un Bean de Java local gestionado por el contenedor (Spring/CDI). Es el bloque constructor principal.Configuración: Requiere source apuntando al nombre del Bean.Ejemplo JSON:"step_auth": {
"id": "step_auth",
"type": "task",
"name": "Procesar Autorización",
"source": "AuthorizationBean",
"input": {
"amount": "$transaction.amount",
"card": "$card.number"
},
"output": {
"alias": {
"authCode": "authorization_code"
}
},
"next": "step_notify"
}
2. remote (Tarea Remota)Clase: RemoteTaskExecutorFunción: Similar a task, pero invoca servicios en otros nodos o clústeres a través de interfaces remotas (RMI, EJB Remoto).Uso: Integración con sistemas legacy o módulos distribuidos.Ejemplo JSON:"step_legacy": {
   "id": "step_legacy",
   "type": "remote",
   "source": "LegacySystemEJB",
   "properties": {
   "jndiName": "java:global/LegacyApp/Service!com.interface.Remote"
   },
   "input": { "customerId": "$user.id" },
   "next": "step_next"
   }
3. script (Scripting)Clase: ScriptExecutorFunción: Ejecuta código dinámico en tiempo de ejecución (Groovy/JavaScript).Uso: Transformaciones ad-hoc, cálculos matemáticos, lógica de "pegamento" entre servicios.Ejemplo JSON:"step_calc": {
   "id": "step_calc",
   "type": "script",
   "properties": {
   "language": "groovy",
   "script": "if(amount > 100) return 'HIGH'; else return 'LOW';"
   },
   "input": { "amount": "$trx.amount" },
   "output": { "alias": { "riskLevel": "result" } },
   "next": "step_decision"
   }
4. ruleengine (Motor de Reglas)Clase: RulesEngineExecutorFunción: Evalúa reglas de negocio complejas externas.Uso: Scoring de fraude, cálculo de comisiones.Ejemplo JSON:"step_fraud": {
   "id": "step_fraud",
   "type": "ruleengine",
   "source": "FraudEngineBean",
   "input": {
   "ipAddress": "$client.ip",
   "amount": "$trx.amount"
   },
   "output": {
   "alias": { "isFraud": "fraudDetected", "reason": "blockReason" }
   },
   "next": "step_check_fraud"
   }
   B. Tareas de Integración5. rest (Cliente REST)Clase: RestExecutorFunción: Realiza peticiones HTTP/HTTPS.Propiedades: url, method, headers, timeout.Ejemplo JSON:"step_api_call": {
   "id": "step_api_call",
   "type": "rest",
   "properties": {
   "url": "[https://api.external.com/v1/validate](https://api.external.com/v1/validate)",
   "method": "POST",
   "headers": "Content-Type: application/json",
   "timeout": "5000"
   },
   "input": {
   "documentId": "$user.docId"
   },
   "next": "step_process_response"
   }
6. transform (Transformación de Datos)Clase: TransformExecutorFunción: Mapeo de JSON a JSON usando especificaciones (ej. JOLT).Uso: Adaptar salidas de APIs externas al modelo interno.Ejemplo JSON:"step_map_data": {
   "id": "step_map_data",
   "type": "transform",
   "properties": {
   "spec": "[{ \"operation\": \"shift\", \"spec\": { \"data\": \"response\" } }]"
   },
   "input": { "rawResponse": "$api.response" },
   "next": "step_save"
   }
7. discovery (Service Discovery)Clase: DiscoveryExecutorFunción: Consulta un registro de servicios para obtener URLs dinámicas.Ejemplo JSON:"step_find_service": {
   "id": "step_find_service",
   "type": "discovery",
   "input": { "serviceName": "payment-gateway" },
   "output": { "alias": { "serviceUrl": "url" } },
   "next": "step_call_gateway"
   }
   C. Tareas de Control de Flujo8. gateway (Compuerta Condicional)Clase: GatewayExecutorFunción: Bifurcación condicional simple (If/Else).Operadores: equals, notequal (distinct), greater, less, contains.Ejemplo JSON:"step_check_balance": {
   "id": "step_check_balance",
   "type": "gateway",
   "input": { "balance": "$user.balance" },
   "conditions": [
   { "name": "Has Funds", "parameter": "$balance", "operator": "greater", "value": "0", "next": "step_pay" },
   { "name": "No Funds", "parameter": "$balance", "operator": "equals", "value": "0", "next": "step_reject", "isdefault": true }
   ]
   }
9. router (Enrutador Avanzado)Clase: RouterTaskFunción: Enrutamiento multicriterio (Matriz de decisión).Uso: Seleccionar proveedor según múltiples variables (BIN, Moneda, País).Ejemplo JSON:"step_route_acquirer": {
   "id": "step_route_acquirer",
   "type": "router",
   "input": { "bin": "$card.bin", "currency": "$trx.currency" },
   "properties": {
   "routingTable": "acquirer_rules_v1"
   },
   "next": "step_default_acquirer" // Fallback
   }
10. app (Sub-Proceso)Clase: AppExecutorFunción: Invocar otro Workflow definido en el sistema.Ejemplo JSON:"step_send_otp": {
    "id": "step_send_otp",
    "type": "app",
    "source": "SUBFLOW.SEND.OTP",
    "input": { "phone": "$user.phone" },
    "next": "step_verify_otp"
    }
4. Manejo de Errores y Transacciones (SAGA)El orquestador implementa un patrón de Transacción SAGA (Compensación) para garantizar la consistencia en sistemas distribuidos.Estrategias onfailEND (Defecto):El flujo se detiene inmediatamente.Se retorna un error al cliente.No se ejecutan más pasos.CONTINUE:El error se registra (log), pero se ignora.El flujo fuerza la ejecución del paso definido en next.Uso: Pasos no críticos como "Enviar notificación push" o "Guardar estadística".COMPENSATE (Rollback Lógico):El flujo "avanza hacia atrás".Se detiene la ejecución normal y se salta al paso definido en el campo compensate.Uso: Si falla el cobro en el banco, se ejecuta el paso compensate que "Libera el stock reservado" en el inventario.EXIT:Termina el flujo inmediatamente, pero marca la ejecución como "Exitosa" (HTTP 200).Uso: Lógica de negocio que decide terminar prematuramente sin ser un error (ej. "Cliente ya tiene suscripción activa, no hacer nada").5. Motor de Contexto (WorkingMemory)El orquestador mantiene un estado llamado WorkingMemory durante toda la vida de la petición.Acceso ($): Cualquier valor que empiece con $ se interpreta como una referencia a una variable en memoria (ej. $auth.response.code).Literales: Valores sin $ se tratan como constantes String.Inyección: Antes de ejecutar un paso, el motor resuelve el mapa input inyectando los valores reales de memoria en los parámetros que la tarea Java espera.Extracción: Al terminar un paso, el resultado (Java Object/Map) se aplana o se mapea de vuelta a la memoria usando las reglas de output.