# Activación de `quality-evidence/v1` (posterior a la publicación del CLI)

Este registry trae las instrucciones del ciclo de calidad **sin activarlas**: no declara `protocols`,
no subió `minCliVersion` y no cambió `cli-certification.json`. Con un CLI sin el comando `cycle`
(9.24.3 y anteriores) el recorrido no cambia. La condición está en
`skills/development-process/references/quality-cycle.md`.

Activar requiere una versión publicada de `agentic-workflow-manager` que incluya `cycle` y la
aprobación del dueño. Hacerlo en un PR propio, sin deducir ningún valor de `latest`.

Activar requiere además el contenido de R2–R4 del plan (diseño verificable, TDD y revisión
independiente, documentación, retro y cierre): sin él no se declara `protocols`.

## Campos y cómo obtener cada valor

Fijar primero `V`, la versión publicada exacta, y comprobarla en un entorno aislado
(`HOME`, `USERPROFILE` y `AWM_HOME` temporales): `npm i --prefix <tmp> agentic-workflow-manager@V`,
y `<tmp>/node_modules/.bin/awm help cycle` debe salir 0 (en 9.24.3 sale 1).

| Archivo y campo | Valor | Cómo se obtiene |
|---|---|---|
| `cli-certification.json` `certifiedCli.version` | `V` | La versión comprobada arriba |
| `cli-certification.json` `certifiedCli.sourceSha` | SHA de 40 caracteres | `npm view agentic-workflow-manager@V gitHead` (así coincide el par 9.23.0 vigente) |
| `cli-certification.json` `certifiedCli.protocolDigest` | sha256 | Campo `protocolDigest` de `awm model-policy contract --json` con el binario instalado |
| `awm-registry.json` `minCliVersion` | primera versión publicada con `cycle` | `npm view agentic-workflow-manager versions` y la comprobación de `awm help cycle` |
| `awm-registry.json` `protocols` | `["quality-evidence/v1"]` | Literal |

`negativeControls` no cambia: ambos deben seguir por debajo del nuevo mínimo.

## Validación

```bash
node scripts/cli-certification.mjs
node scripts/cli-certification.mjs --assert-floor V
npm run test:compact-only
npm run test:compact-cli   # con AWM_INSTALLED_CLI_VERSION=V y el binario antiguo, como en validate.yml
```

Además, en un repositorio temporal con una copia de este registry: `awm cycle open --flow development-process`
debe devolver `protocol: "quality-evidence/v1"` y `flow.state: "selected"`.

## Pendiente del dueño, fuera de este PR

- `awm cycle policy propose --file <path>` y, solo con aprobación del contenido exacto,
  `awm cycle policy accept --file <path> --approve <digest>` (crea `docs/awm/workflow.json`). Los `SKILL.md` se declaran ahí como técnicos.
- Sensores de este repo: siguen en opt-out; no es un pass.
