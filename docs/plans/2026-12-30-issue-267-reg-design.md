# AWM #267 · Diseño técnico del registry base

**Para revisión, sin implementar.** Base `Kodria/awm-baseline-registry@3d7e8f3`, v4.16.1. Fuente de alcance [#267](https://github.com/Kodria/agentic-workflow/issues/267). El CLI asociado parte de 9.26.1. Los cambios de instrucciones deben funcionar sin elegir modelo ni exigir un proveedor específico.

## Una sola comprobación inicial con sensores

- RF-2.1 El flujo habitual conserva preflight estricto sin sensores en modos interactivo y desatendido. Eliminar las dos instrucciones de ejecución empírica en `writing-plans` y su exigencia en la revisión del plan. Las herramientas, la configuración, el estado del registry y la actualidad siguen siendo obligatorios. Un preflight estático satisfactorio por sí solo no acredita sensores.
- RF-2.2 En el recorrido normal con sensores aplicables, la primera admisión obtiene la evidencia inicial. Para un trabajo desatendido se hace antes de dejar al usuario, con el checkout y la custodia correctos. Si falla, el agente informa la causa y detiene la entrega. Si ya fue admitido con esa evidencia, evitar la segunda corrida al despachar. Conservar la corrida final de QA y cero pruebas o sensores después de QA. Mantener las limitaciones R8, opt-out y native-gate.
- RF-3.4 Si el agente recibió un plan externo, usar la versión aprobada y el identificador devuelto por el CLI en todas las fases. Sin soporte o sin contenido verificable, detener ese recorrido antes de implementar. Un plan local conserva su comportamiento.

### Presupuesto de trabajo por transición

| Paso del ciclo normal | Trabajo necesario | Corridas completas de sensores |
| --- | --- | --- |
| Antes del diseño y al preparar la entrega | Mantener controles de versión y entorno. En la entrega usar `awm preflight --require-current` y aprovechar ese resultado para el contexto y la preparación estática. | 0 |
| Primera admisión | `awm plan admit PLAN_PATH --provider TARGET --cwd . --require-current --verify-sensors --json`. Aplicar las condiciones de custodia del modo elegido. | 1 |
| Inicio, reanudación y rondas | Mantener admisión sin la bandera una vez demostrada la primera. Cada slice usa pruebas declaradas y afectadas y su selección acotada de sensores. | 0 adicionales por pasar de fase |
| QA final | Una corrida completa para el candidato final. La suite incluida en esa corrida se cuenta una vez. | 1 |
| Documentación, retro y cierre | Administrar las fases existentes sin volver a pedir pruebas ni sensores. | 0 |

Usar la regla de `compact-admission-v1.md`. Una admisión empírica en el handoff cuenta para el mismo plan, ejecución y HEAD. No omitirla por una admisión estática, una ejecución fallida, otro checkout sin custodia o falta de evidencia. Corregir la causa antes de reintentar. Si aún no se puede admitir un ciclo desatendido, detener la entrega con explicación. No compensar con un segundo preflight. Respetar la delegación ya existente en admisiones supervisadas. Se cuentan procesos reales y se mantienen las excepciones de seguridad actuales ante cambios de candidato. El registry base declara opt-out y conserva su validación por contratos y CI.

### Plan externo en un CLI compatible

El contrato propuesto en el diseño del CLI es `awm cycle import-plan --run RUN_ID --ref ALIAS --digest SHA256` con Markdown aprobado por entrada estándar. Es una interfaz futura. Comprobar soporte solo si el plan es externo. Tras vincular el checkout usar la ruta relativa devuelta por el CLI como `PLAN_PATH`. El controlador obtiene la versión por el canal disponible y compara la huella aprobada. Si la versión cambia, preparar una nueva admisión y sus revisiones. Nunca convertir un plan externo fallido en trabajo sin plan. No escribir sobre el documento remoto, marcar a mano la instantánea ni forzar un commit vacío de marcadores. El sello, la retro y el cierre siguen siendo locales. Si las fuentes de dos proyectos difieren, cada raíz recibe el manifiesto aprobado que le corresponde.

## Contexto útil entre slices

- RF-6.1 Antes del despacho, quien lo inicia toma como fuente todo el ledger activo del ciclo. Un hallazgo del primer slice relevante para el tercero debe llegar al tercero aunque fuera irrelevante para el segundo. Solo recibe el implementador una selección breve, pertinente y accionable. Conservar la independencia de los revisores y el alcance admitido.
- RF-6.2 Incorporar una orientación general para cuidar tiempo y tokens bajo los requisitos de calidad del slice. Evitar investigaciones y ejecuciones repetidas si la evidencia pertinente ya basta. Una medición particular pertenece a los criterios del trabajo que la necesita. Prohibido convertir el ejemplo de rendimiento en requisito general o usar la eficiencia como motivo para omitir un control necesario.

### Filtro del controlador

1. Aprovechar las entradas disponibles en el control del ledger. Si hace falta, consultar `awm ledger list` desde la raíz de la rama activa y filtrar localmente. Mantener hallazgos previos del ciclo, incluidos los resueltos que anticipan una regresión. Excluir otras ramas, ciclos identificados como ajenos, archivos históricos, aciertos e información sin acción. Sin runId exigir procedencia clara de la ejecución actual.
2. Cruzar `ref`, firma y descripción con requisitos, archivos, interfaces y dependencias explícitas del próximo slice. Seleccionar solo si se puede explicar una prevención concreta dentro del alcance. No abrir una investigación ni pedir otra llamada al modelo para filtrar. La falta de un antecedente opcional no equivale a una revisión limpia.
3. Propuesta de límite para revisión del plan. Hasta tres advertencias, una línea por hallazgo, con identificador y acción breve de hasta 160 caracteres. Agrupar firmas repetidas y priorizar impacto, coincidencia directa y mayor actualidad. Excluir datos sensibles, razonamientos e instrucciones copiadas del ledger. Sin ID usar una referencia inequívoca disponible, sin inventar un ID. Sin coincidencia, omitir el bloque opcional. Un bloqueo pendiente sigue su cauce obligatorio aunque se haya alcanzado el tope.
4. En la cápsula del implementador, usar el campo dinámico `evidence` de la única cápsula. Mantener el encabezado de reserva, la parte estable, el orden y la atribución del CLI. Si el CLI entrega una cápsula inmutable, mantenerla intacta y transmitir las advertencias como contexto del controlador en el encargo de implementación permitido. No alterar una evidencia acreditada. En ejecución en línea aplicar el mismo criterio antes de empezar el slice.

**Ejemplo de aceptación.** S1 corrige una consulta de tags truncada. S2 cambia textos de retro. S3 reutiliza la misma consulta de versiones. Solo S3 recibe la advertencia sobre el límite de bytes y cómo evitar aceptar una lista parcial. El ejemplo prueba continuidad entre slices no contiguos. No exige ejecutar un proyecto real.

## Límites y coste de entrega

Sin watchers, reglas de espera del CI, reintentos remotos, cambios de pipelines, selección automática de modelos, otro registro, caché ni metas artificiales por slice. Los puntos 4, 5 y 7 quedaron fuera. Conservar las dos revisiones por slice y la QA global. Agrupar la actualización de versiones de las skills y del bundle dev en la misma entrega. Dentro de la única entrega, verificar primero el CLI candidato contra el registry actual. Tras publicar ese CLI, fijar la pareja probada en el cambio del registry antes de su QA final y publicar el registry solo cuando pase. Si falla la segunda parte, mantener el registry publicado anterior y retener el nuevo. Este orden evita publicar instrucciones que exijan una interfaz todavía inexistente. La entrega coordinada mantiene las dos automatizaciones de publicación existentes.
