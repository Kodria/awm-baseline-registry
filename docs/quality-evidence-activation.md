# Activación de `quality-evidence/v1`

El primer tag del registry que incluya este cambio activa el protocolo en los
clientes que lo instalen. El registry `v4.15.0` ya incluía las instrucciones R1–R4
y todavía usaba el recorrido anterior. La decisión la toma el CLI al abrir el
ciclo, como se describe en
[quality-cycle.md](../skills/development-process/references/quality-cycle.md).

## Pareja publicada

- `awm-registry.json` declara `protocols: ["quality-evidence/v1"]`. El mínimo
  es `9.25.0`, primera versión publicada con `awm help cycle`. En `9.24.3`
  ese comando termina con código 1.
- `cli-certification.json` identifica el CLI probado. Al activar se certificó
  `9.25.0` con el `gitHead` del paquete npm, el commit de su tag y el
  `protocolDigest` de `awm model-policy contract --json`. El mínimo y la
  versión certificada pueden evolucionar por separado.
- Los controles negativos de admisión y enrutamiento conservan sus versiones.
  La CI de PR y el trabajo que emite el tag ejercitan el binario publicado
  con una copia del manifiesto real. La aceptación comprueba que `cycle open
  --flow development-process` negocia el protocolo y devuelve
  `flow.state = selected`. Los dictámenes de prueba son sintéticos.

## Actualizar un entorno

1. Terminar los ciclos abiertos antes de cambiar la pareja. Si hay que recuperar
   uno, restaurar la versión y el commit de registry que registró al abrirse.
   Instalar primero el CLI compatible y después actualizar el registry.
2. Verificar los pins con `awm registry list`. Con CLI compatible, ejecutar
   `awm update --yes` y abrir una sesión nueva. Comprobar `awm --version`,
   `awm help cycle` y `awm preflight --require-current` en el proyecto.
   Las instalaciones por copia requieren resincronizar las copias.
3. Para autorizar escrituras de guías y retro, proponer la política antes de QA
   con `awm cycle policy propose --file <path>`. Solo con aprobación del contenido
   exacto usar `awm cycle policy accept --file <path> --approve <digest>`.
   Este PR no concede permisos. En este repositorio los `SKILL.md` son técnicos.
4. La certificación local requiere un ciclo sellado y cerrado. Este registry
   mantiene el opt-out de sensores. Su cierre limitado se registra como
   `not_certified`. El protocolo local no controla merges externos.

## Reproducir la aceptación

En un entorno aislado con Node 24, npm 10.8.3, Git y los binarios de npm
instalados como en [validate.yml](../.github/workflows/validate.yml), usar el
CLI certificado en PATH y el control antiguo de admisión en `AWM_R16_OLD_CLI_BIN`.

```bash
node scripts/cli-certification.mjs
node scripts/cli-certification.mjs --assert-floor "$(awm --version)"
npm run test:compact-only
export AWM_INSTALLED_CLI_VERSION="$(awm --version)"
export AWM_R16_INSTALLED_ACCEPTANCE=1 AWM_QE_ACCEPTANCE=1
export AWM_QE_CLI_BIN="$(command -v awm)"
npm run test:compact-cli
```
