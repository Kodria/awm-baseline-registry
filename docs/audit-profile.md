# Audit profile — Kodria/awm-baseline-registry

Perfil que lee la skill `auditing-pull-requests` (registry personal, bundle
`personal-engineering`) al empezar cada auditoría de PR en este repo. Verificado contra
`main@37490e0`.

- **Reply language:** es (comentarios en el PR y reportes al owner).
- **Default branch:** `main`. Al mergear, `auto-tag.yml` corta el próximo tag `vX.Y.Z`, que es lo
  único que entrega `awm update`. Un cambio en `main` sin tag no llega a ninguna máquina.
- **Draft PRs run CI:** sí. `validate.yml` y `skill-version-check.yml` corren en `pull_request`,
  sin gate de draft. El veredicto «aprobado» exige los checks requeridos en verde sobre el SHA
  auditado. Con jobs pendientes, el veredicto es «⚠️ casi listo — CI pendiente».
- **Required checks / CI matrix:**
  - **`validate.yml` → `sensor-certification`**, reusa `sensor-pack-certification.yml`, × 4:
    - `ubuntu-24.04` con Python 3.9 (perfil minimum);
    - `ubuntu-latest`, `macos-latest` y `windows-latest` con Python 3.12.
  - **`validate.yml` → `portability`** (`ubuntu-latest`, Node 24, Python 3.12, `semgrep==1.173.0`):
    - `validate-portability`;
    - los contratos `tests/r*-*.test.mjs`;
    - las acceptances contra el **CLI certificado**.
  - **`validate.yml` → `cli-latest-smoke`:** es advisory (`continue-on-error: true`) y no bloquea.
  - **`skill-version-check.yml`:** solo en PRs que tocan `skills/**/SKILL.md`; corre
    `./scripts/check-skill-version-bumps.sh origin/<base>`.
  - **Gate de release:** `auto-tag.yml`, en push a `main`, ignora `docs/**` y `.github/**`.
    1. Corre `sensor-certification` (× 4).
    2. El job `tag` (`needs: sensor-certification`) re-corre adentro las verificaciones y
       `check-skill-version-bumps.sh`, y recién después calcula y pushea el tag. Los gates que
       condicionan el release corren **en el job que publica** (CTX-CONSTITUTION-010).
- **Install:** no hay dependencias npm; `package.json` es privado y solo tiene scripts.
  - Node 24 (el CI usa 24).
  - Para `rules-fire`: Python 3.12 en un venv más `pip install "semgrep==1.173.0"`.
  - **CLI certificado para las acceptances:** la versión de `cli-certification.json`
    (`certifiedCli.version`, hoy `9.23.0`) se instala **en un prefix**, nunca global, y nunca en el
    piso `minCliVersion`, porque ahí el CLI se reporta desactualizado y bloquea la admisión:
    1. `npm install --prefix <tmp>/cert agentic-workflow-manager@<certifiedCli.version>`;
    2. `PATH=<tmp>/cert/node_modules/.bin:$PATH`, con `HOME` y `AWM_HOME` en tmpdirs y
       `AWM_INSTALLED_CLI_VERSION=<versión>`;
    3. las variables extra de cada acceptance (`AWM_R16_OLD_CLI_BIN`, `AWM_R2B_*`) se leen del paso
       correspondiente de `validate.yml`.
- **Typecheck / Lint:** no aplica (JS y Markdown). El lint de contenido es
  `node scripts/validate-portability.mjs`, más su suite de mutaciones
  `node tests/validate-portability.test.mjs`.
- **Full suite:** la lista de `run:` del job `portability` de `validate.yml`, en ese orden, más
  `node --test tests/sensor-pack-rules-fire.test.mjs` (requiere semgrep). Además:
  - `./scripts/check-skill-version-bumps.sh origin/main HEAD`;
  - `awm registry doctor .` con un CLI ≥ `minCliVersion`, comparado contra `main`.
- **Build / runtime smoke:** instalar el registry del head en un `HOME` aislado:
  1. `awm registry add <checkout>`;
  2. `awm add <bundle> --agent claude-code` (y `codex` si el cambio toca hooks o renderers);
  3. abrir los `SKILL.md` instalados.

  Para hooks: correr `hooks/session-start` y `hooks/codex-session-start` con payloads hostiles.
- **Known baseline failures (by test name):** en el runner del CI, ninguna. Fallos ambientales
  conocidos, que no son del PR:
  - **Sin semgrep en el PATH:**
    - `tests/sensor-pack-rules-fire.test.mjs`, que falla con
      `Semgrep certification pin is required for rules-fire: spawnSync semgrep ENOENT`.
  - **Acceptances `*-cli-acceptance.mjs`:** dan falsos rojos con un CLI que no es el certificado (el
    `awm` global de la máquina, o el piso).

  Verificado en `main@37490e0`, Node 22.23.5:
  - los 26 comandos de contrato del job `portability` en verde;
  - `rules-fire` en rojo solo por semgrep;
  - `r11-process-lifecycle-cli-acceptance.mjs` en verde con `9.23.0` en prefix.
- **Infra rules:**
  - No tocar `~/.awm` de la máquina: las pruebas de instalación van en un `HOME` / `AWM_HOME`
    descartable.
  - Todo contrato `tests/r*-*.test.mjs` nuevo se cablea en `validate.yml` **y** en `auto-tag.yml`.
    Lo exige `tests/workflow-test-coverage.test.mjs`.
  - `validate.yml` corre solo en `pull_request` (`tests/validate-pr-only-triggers.test.mjs`).
  - Las skills son provider-neutral: `validate-portability.mjs` rechaza nombrar tools de un
    provider. Toda regla nueva del validador suma su mutación en
    `tests/validate-portability.test.mjs` en la misma tanda (CTX-CONSTITUTION-015).
- **Owner rules (autoritativas; cada PR se audita contra ellas):** `CONSTITUTION.md`:
  - release de contenido;
  - un gate no está terminado hasta que una mutación lo hace fallar;
  - un port se fija con un test de paridad;
  - un hook de sesión degrada y nunca tira: payloads hostiles → exit 0, y recursos acotados;
  - revisión de código:
    - el contenido verbatim se compara carácter por carácter;
    - los artefactos compartidos se releen en su estado actual;
    - «invoked by X» se verifica en X;
    - las aserciones adversariales se prueban contra el artefacto real.

  Además, `AGENTS.md` y `CONTRIBUTING.md`.
- **Release / versioning:**
  - **Versiones a subir:** todo PR que cambie contenido de un bundle sube la `version` del bundle
    en `catalog.json` **y** en `bundles/<x>/bundle.json` (que deben coincidir), y la `version` del
    frontmatter de cada `SKILL.md` editado. Semver: aditivo → minor; fix → patch; ruptura → major.
  - **El tag** lo corta `auto-tag.yml` a partir del *subject* del merge commit. Con squash (el
    default de este repo) ese subject es el título del PR:
    - `type!:` o `BREAKING CHANGE` → major;
    - `feat` → minor;
    - cualquier otro → patch.
  - **Fallback manual**, solo si el CI no está disponible: `git tag vX.Y.Z && git push origin vX.Y.Z`
    sobre el merge commit.
- **Cross-repo dependencies:**
  - **`minCliVersion`** (`awm-registry.json`, hoy `9.23.0`) es un piso: subirlo exige que ese
    release del CLI (`Kodria/agentic-workflow`) ya esté publicado en npm.
  - **`cli-certification.json`** fija el CLI certificado (`version`, `sourceSha`, `protocolDigest`)
    y los controles negativos. Se mueve al recertificar, no en cada patch del CLI.
  - **Support matrix:** el CI del CLI fija este registry en `v2.0.1` (commit `6f40632…`).
- **Hardcoded-count tests to watch:**
  - `tests/workflow-test-coverage.test.mjs`: contratos cableados en los dos workflows.
  - `tests/bundle-skill-reference-contract.test.mjs`: fija la membresía ordenada del bundle `dev`
    y su versión mínima. Si un PR agrega o quita skills de `dev`, este test cambia en el mismo PR.
  - `tests/r3-release-metadata.test.mjs`: fija el piso de CLI (`R3_CLI_FLOOR`) y el límite de CLI
    publicado que registra el CHANGELOG.
- **UI conventions:** no aplica.
- **E2E/visual harness:** no aplica. El equivalente es instalar desde el checkout en un `HOME`
  aislado (ver «Build / runtime smoke»).
- **Who merges:** Nicolás.
  1. Squash merge a `main`.
  2. `auto-tag.yml` corta el tag.
  3. Post-deploy: en cada máquina, `awm update` y verificar la versión del registry con
     `awm registry list` / `awm doctor`.
- **Product decisions:** se le preguntan a Nicolás en la sesión y se registran en el PR como
  «Decisión del owner».
