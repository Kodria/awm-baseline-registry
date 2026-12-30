# AWM #267 · Registry base Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `subagent-driven-development` or `executing-plans` after approval.

**Goal:** Evitar sensores consecutivos y errores repetidos sin gastar contexto en antecedentes irrelevantes.

**Architecture:** Concentrar la primera comprobación en admisión y delegar el contexto preventivo a quien inicia el slice. Mantener la compatibilidad local y una sola entrega coordinada con el CLI.

**Tech Stack:** Markdown, Node.js, node:test, JSON.

**Change Record:** `awm-efficiency-reg`

**Criterios de aceptación:**
- Seguir el flujo con sensores aplicables → una corrida inicial ordinaria y otra en QA, ninguna después. Desglosar aparte la primera admisión del supervisor con journal.
- Revisar el encargo del tercer slice → incluye el antecedente pertinente del primero y excluye el resto.

**Modo de ejecución:** interactivo

**Modo de despacho:** proveedor-nativo

**Estado** · Borrador para revisión. No ejecutar hasta la aprobación del propietario. [Alcance acordado](https://github.com/Kodria/agentic-workflow/issues/267) · [Diseño de este repositorio](./2026-12-30-issue-267-reg-design.md).

**Ciclo local de planificación** · `fe4d3e20-5f86-4850-b8c9-8e4916734e03`. Conservar el checkout ligado para retomarlo. Un clon distinto debe establecer su propia custodia.

**Secuencia** · C1 y C2 en el CLI, después R1 y R2 en el registry. Una entrega coordinada, sin despliegues por slice. Cada manifiesto se valida en su raíz. La tabla de cobertura coincide con las líneas Prueba de cada slice.

<!-- AWM:PROTOCOL quality-evidence/v1 -->
<!-- AWM:AUTHORING v1 -->
<!-- AWM:COMPACT-SLICES:START v1 -->
{"schema":"compact-slices/v1","planId":"issue-267-reg","requirements":["RF-2.1","RF-2.2","RF-3.4","RF-6.1","RF-6.2"],"sources":[{"id":"SRC-R1","path":"docs/plans/2026-12-30-issue-267-reg-design.md","locator":"## Una sola comprobación inicial con sensores","fact":"El preflight es estático. La primera admisión asume la comprobación empírica y las transiciones usan la identidad admitida."},{"id":"SRC-R2","path":"docs/plans/2026-12-30-issue-267-reg-design.md","locator":"## Contexto útil entre slices","fact":"El controlador filtra todos los antecedentes del ciclo y envía solo acciones relevantes. Ahorrar tiempo y tokens está subordinado a la calidad."}],"commands":[{"id":"CMD-R1","program":"npm","args":["run","test:compact-only"],"covers":["RF-2.1","RF-2.2","RF-3.4"]},{"id":"CMD-R2","program":"npm","args":["run","test:slice-cost-control"],"covers":["RF-6.1","RF-6.2"]}],"slices":[{"id":"R1","title":"Admisión inicial y versión del plan","requirements":["RF-2.1","RF-2.2","RF-3.4"],"dependsOn":[],"sectionAnchor":"slice-r1","sources":["SRC-R1"],"redCommands":["CMD-R1"],"greenCommands":["CMD-R1"],"reviewEvidence":["specification","code-quality"],"risk":"full-context","fallback":["public-contract"]},{"id":"R2","title":"Contexto preventivo y uso eficiente del tiempo","requirements":["RF-6.1","RF-6.2"],"dependsOn":["R1"],"sectionAnchor":"slice-r2","sources":["SRC-R2"],"redCommands":["CMD-R2"],"greenCommands":["CMD-R2"],"reviewEvidence":["specification","code-quality"],"risk":"bounded","fallback":["selection-uncertain"]}],"closureCommands":["CMD-R1","CMD-R2"]}
<!-- AWM:COMPACT-SLICES:END v1 -->

<a id="slice-r1"></a>
### Slice R1: Admisión inicial y versión del plan
#### Surfaces
RF-2.1, RF-2.2, RF-3.4. Planificación, transferencia y consumo de la misma identidad comparten la secuencia de admisión. Editar `skills/writing-plans/SKILL.md`, `plan-document-reviewer-prompt.md` y `references/compact-admission-v1.md` dentro de esa skill, `skills/development-process/references/quality-cycle.md`, `skills/post-implementation-qa/SKILL.md` y las instrucciones de marcas locales en `skills/harness-retro/SKILL.md`. Añadir explícitamente `skills/development-process/SKILL.md` (router), `skills/post-implementation-docs/SKILL.md` (paso 7), `skills/subagent-driven-development/SKILL.md` (transición a QA) y `skills/finishing-a-development-branch/SKILL.md` (paso 4.1). R1 es dueño de las reglas de fase en SDD y R2 solo de la preparación del despacho. Mantener el flujo de depuración sin plan.

Impacto | la entrega desatendida y el plan externo cruzan varias skills | protocolo de admisión y ruta PLAN_PATH del CLI | controladores, implementadores, QA y retro

#### Implementation
- [ ] Modificar las aserciones contradictorias de `tests/r8-sensor-gate-contract.test.mjs` para exigir preflight estático y retirar la orden empírica. En `tests/r16-compact-only-contract.test.mjs` comprobar en sus secciones la primera admisión en ambos modos, el fallo previo al despacho, la continuación sobre el mismo HEAD y el uso de la ruta externa. Ejecutar CMD-R1 en RED y verificar que falla por las instrucciones anteriores. En la raíz del registry mantener R8 y su opt-out. El sensor de aceptación pertenece únicamente al proyecto temporal.
- [ ] En `writing-plans` consolidar la comprobación estricta sin sensores. Sustituir la orden de combinar banderas y la sección de entrega desatendida por una referencia a la primera admisión empírica. Actualizar la tabla del revisor. Conservar la preparación estática, la actualidad y las limitaciones existentes. Usar la respuesta real de admisión, sin inferir éxito de un preflight estático.
- [ ] En `compact-admission-v1.md` mantener la autoridad única del primer resultado admitido. Precisar cuándo adelantarlo al handoff y cómo evitar que el despacho repita la corrida. Mantener reanudaciones, controles de custodia, R8 y la lista pos-QA sin sensores. No alterar el comando explícito del CLI ni su caché.
- [ ] En `quality-cycle.md` describir preview, importación y consulta de SRC-R1. Exigir respuesta válida del comando real, porque la ayuda no prueba soporte. Documentar la recuperación tras compactación mediante el runId y el checkout vinculado. El caso externo no depende del escaneo de hooks.
- [ ] En el router de `development-process/SKILL.md` anteponer el estado externo a la tabla de marcas y casillas. Mantener Step, After y el índice de flujos. Ajustar la obligación de marcas en ese archivo, la transición final de SDD, la instrucción de QA, el paso 7 de docs y las reglas de retro. Seguir `next` de `awm cycle resume --run RUN_ID --status-only` y las transiciones administradas del CLI. Preservar el recorrido local y no tocar el origen ni la instantánea.
- [ ] En la creación del Change Record en `finishing-a-development-branch` y en la referencia de cierre, exigir un plan local versionado en HEAD para pasar `--plan`. Un plan externo omite el argumento incluso si existe dentro de la raíz. Mantener `--issue` si procede y el contrato de refresh.
- [ ] En `tests/r16-compact-only-contract.test.mjs` verificar la recuperación del runId tras compactar, la salida de la operación real en vez del código de ayuda y la excepción de admisión supervisada. Mutar por separado la precedencia externa del router, la excepción del paso 7 de docs, el anuncio de SDD y la condición de versionado del cierre. Asegurar que cada eliminación falla por su propia sección aunque la referencia general conserve la regla. Comprobar también que el modo local sigue exigiendo marcas.
- [ ] En `tests/quality-cycle-installed-acceptance.mjs` extender el recorrido temporal existente. Registrar procesos de un sensor de prueba, identificando las fases. Contar una ejecución al admitir y otra en QA en la ruta con sensores. Separar opt-out y el caso supervisado con journal, donde la primera admisión de watch puede añadir una corrida previa a la generación. Registrar ese coste sin omitir controles. Probar el rechazo de un CLI anterior aunque la ayuda dé cero. Con el CLI compatible importar un plan y diseño ausentes del proyecto, sellar, simular una nueva sesión en cada paso y exigir docs → retro → close → done sin volver a QA, escribir marcas ni iniciar pruebas o sensores posteriores. Crear el registro sin enlace privado. Confirmar solo registro y auditoría propia tras QA en el fixture de clon. Comprobar validación ordinaria en clon limpio, rechazo estricto por recibo ausente sin error de enlace y éxito estricto con el recibo original. Usar un fixture determinista sin proveedores reales.
- [ ] Actualizar el frontmatter de las skills modificadas. Ejecutar CMD-R1 en GREEN y `node tests/r8-sensor-gate-contract.test.mjs`. Probar las mutaciones por separado en memoria. Antes del cierre técnico de la rama del registry, una vez publicado el CLI con C2, actualizar la pareja en `cli-certification.json` desde la versión publicada, el SHA de su fuente y el `protocolDigest` que emite ese binario con `awm model-policy contract --json`. El pin actual 9.25.0 no contiene C2. Mantener los controles negativos y el mínimo general de compatibilidad. No fijar una versión especulativa. Si la publicación aún no existe, mantener el borrador sin certificar. Al implementar usar `feat:` en el título de integración para el auto-tag del registry.

#### Edge cases
No duplicar la orden empírica al recibir el plan. Fallo de admisión o prueba insuficiente impide dar por cubierta la primera corrida. Un opt-out no es un pass. Bajo supervisión, registrar por separado la admisión propia que pide `commands/watch/supervisor.ts` en el CLI mientras no hay generación lanzada válida. No modificar el supervisor por este motivo. Si se pierde la prueba del sello después de QA, detener la entrega sin repetir sensores. Verificar que el plan local y los flujos sin plan funcionan con el CLI anterior. Las propuestas de watchers y cambios de CI quedan fuera.

#### Evidence
Prueba | RF-2.1 | reintroducir la invocación empírica en preflight o exigirla desde la tabla del revisor deja el contrato verde | CMD-R1
Prueba | RF-2.2 | quitar la primera admisión empírica, exigirla otra vez en el mismo estado o tras QA pasa sin detección | CMD-R1
Prueba | RF-3.4 | el router repite QA, docs escribe en la instantánea o el cierre genera un enlace a un archivo ignorado | CMD-R1

Fuente SRC-R1. CMD-R1 verifica las instrucciones. El fixture de aceptación instalada comprueba el conteo y los efectos reales antes del sello. Guardar los resultados por ruta sin repetir el recorrido en cada slice. Conservar dictámenes independientes de especificación y calidad sobre la versión vigente.

#### Fallback
Ampliar al contrato completo de admisión y custodia si la secuencia depende del proveedor. Si falta la interfaz de C2, no publicar la instrucción externa ni sustituir el plan con una ruta insegura. Enmendar y revalidar.

<a id="slice-r2"></a>
### Slice R2: Contexto preventivo y uso eficiente del tiempo
#### Surfaces
RF-6.1, RF-6.2. La misma decisión de despacho controla información y esfuerzo. Editar `skills/subagent-driven-development/SKILL.md`, `references/evidence-capsule-v1.md`, `implementer-prompt.md` y `references/review-cycle-v1.md` dentro de esa skill. Cubrir el modo en línea por referencia desde `skills/executing-plans/SKILL.md`. Cerrar metadata del bundle dev.

Impacto | guía interna para seleccionar antecedentes sin cambiar el formato de la cápsula ni el ledger | interno | interno

#### Implementation
- [ ] En `tests/r20-slice-cost-control-contract.test.mjs` escribir contratos acotados a las secciones de despacho y eficiencia. Usar el caso S1, S2, S3 del diseño. Hacer fallar CMD-R2 por ausencia de la instrucción de selección y su límite. No recrear el filtro como una segunda implementación de producto.
- [ ] En el controlador aplicar la selección de SRC-R2 antes de cada despacho. Usar el ledger activo completo como fuente. Reutilizar la lectura del Ledger Gate o proyectar localmente la salida de `awm ledger list`. Considerar las entradas previas pertinentes a los requisitos, superficies y dependencias. Pasar al implementador hasta tres acciones breves y trazables. Preservar las obligaciones bloqueantes, los límites de contexto, la estructura de cápsula y la cabecera de reserva. No trasladar dictámenes de un revisor a otro.
- [ ] En la referencia de cápsulas definir una sola vez el formato, la selección sin duplicados y el caso sin hallazgos. Enlazarlo desde el despacho, el prompt y el modo en línea. Colocar en el prompt la orientación de eficiencia general del diseño y mantener las verificaciones del ciclo de revisión. No imponer un escenario de rendimiento ni un modelo.
- [ ] Probar mutaciones de las secciones reales. Restringir la fuente al último slice, enviar todo el ledger, borrar la prioridad de calidad o imponer una medición estándar debe poner la prueba en rojo, incluso con menciones correctas en otro apartado. Revertir las mutaciones y verificar CMD-R2 en GREEN.
- [ ] Actualizar las versiones de las skills editadas. Una sola vez para R1 y R2, subir la versión de dev en `catalog.json` y `bundles/dev/bundle.json` de forma coherente con el cambio. Verificar `npm run test:capsule` y `./scripts/check-skill-version-bumps.sh origin/main` tras confirmar los cambios de las skills y antes de QA. Confirmar una vez antes del sello el recorrido instalado de R1 con `npm run test:compact-cli` en el entorno de aceptación de `.github/workflows/validate.yml`. Usar el binario de la versión fijada en PATH, AWM_INSTALLED_CLI_VERSION con esa versión, AWM_QE_CLI_BIN con su ruta, AWM_R16_OLD_CLI_BIN con el control anterior y AWM_QE_ACCEPTANCE y AWM_R16_INSTALLED_ACCEPTANCE en 1. Un caso omitido o pendiente no acredita el recorrido. No modificar workflows.

#### Edge cases
Excluir otro ciclo o rama, aciertos, duplicados y meros avisos. Un antecedente resuelto puede impedir una regresión. Manejar IDs históricos ausentes sin fabricarlos. El límite afecta solo consejos opcionales. Sin selección relevante no enviar material adicional. No agregar una consulta al modelo, un proceso de CI ni un sensor a cada slice.

#### Evidence
Prueba | RF-6.1 | la instrucción pierde el antecedente de S1 al despachar S3 o envía historial ajeno al implementador | CMD-R2
Prueba | RF-6.2 | la instrucción exige una medición específica en todos los slices o permite recortar controles por coste | CMD-R2

Fuente SRC-R2. Presentar los casos de contrato y sus mutaciones como evidencia de instrucciones. No atribuirles mediciones de ahorro real ni de obediencia del modelo. En este registry opt-out no lanzar sensores. Conservar los controles de publicación y el cierre sin pruebas posteriores a QA. Conservar dictámenes independientes de especificación y calidad sobre la versión vigente.

#### Fallback
Ante una advertencia crítica que no quepa, conservar el bloqueo y recuperar el contexto correspondiente. Si hiciera falta modificar un formato acreditado, detener y revisar el alcance antes de cambiar el CLI. Revalidar cualquier enmienda.
