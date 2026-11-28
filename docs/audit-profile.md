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
- **El gate de hecho son estos checks:** según la API de GitHub, la branch protection de `main`
  no tiene required status checks, y merge commit, squash y rebase están habilitados. GitHub no
  bloquea un merge con CI rojo, así que el veredicto del auditor es el gate antes del merge.
- **Required checks / CI matrix:**
  - **`validate.yml` → `sensor-certification`**, reusa `sensor-pack-certification.yml` (Node 20), × 4:
    - `ubuntu-24.04` con Python 3.9 (perfil minimum);
    - `ubuntu-latest`, `macos-latest` y `windows-latest` con Python 3.12.
  - **`validate.yml` → `portability`** (`ubuntu-latest`, Node 24, Python 3.12, `semgrep==1.173.0`):
    - `validate-portability`;
    - los contratos `tests/r*-*.test.mjs`;
    - las acceptances contra el **CLI certificado**.
  - **`validate.yml` → `cli-latest-smoke`:** es advisory (`continue-on-error: true`) y no bloquea.
  - **`skill-version-check.yml`:** solo en PRs que tocan `skills/**/SKILL.md`; corre
    `./scripts/check-skill-version-bumps.sh origin/<base>`.
  - **Gate de release:** `auto-tag.yml`, en push a `main`, ignora `docs/**` y `.github/**`: un push
    que solo toca esas rutas no corre el workflow y no corta tag.
    1. Corre `sensor-certification` (× 4).
    2. El job `tag` (`needs: sensor-certification`) re-corre adentro las verificaciones y
       `check-skill-version-bumps.sh`, y recién después calcula y pushea el tag. Los gates que
       condicionan el release corren **en el job que publica** (CTX-CONSTITUTION-010).
- **Install:** no hay dependencias npm; `package.json` es privado y solo tiene scripts.
  - **Clon completo con tags**, igual que el CI (`fetch-depth: 0`, `fetch-tags: true`). En un clon
    shallow, `tests/r13-role-evidence-capsule-contract.test.mjs` falla en 5 de 8 subtests porque
    necesita el commit `572d9e5` (`fatal: path … not in 572d9e5…`).
  - Node 24 en `portability` (el job `sensor-certification` usa Node 20).
  - Para `rules-fire`: Python 3.12 en un venv más `pip install "semgrep==1.173.0"`.
  - **npm 10.8.3** en el PATH para la acceptance r16 y para el paso de npm del pack
    (`validate.yml:84`, `sensor-pack-certification.yml:43`). Con otra versión falla con
    `'10.9.9' !== '10.8.3'`. Instalar en un prefix: `npm install --prefix <tmp>/npm npm@10.8.3`.
  - **CLI certificado para las acceptances:** se instala la versión de `cli-certification.json`
    (`certifiedCli.version`, hoy `9.23.0`), **en un prefix**, nunca global. El CI toma esa versión
    del archivo, no de `minCliVersion`. Hoy coinciden, pero no hay que instalar el piso cuando
    difieran: con el piso el CLI se reporta desactualizado y bloquea la admisión
    (`validate.yml`, comentario del paso «Install the certified CLI under test»).
    1. `npm install --prefix <tmp>/cert agentic-workflow-manager@<certifiedCli.version>`;
    2. `PATH=<tmp>/cert/node_modules/.bin:$PATH`, con `HOME` y `AWM_HOME` en tmpdirs y
       `AWM_INSTALLED_CLI_VERSION=<versión>`;
    3. las variables extra de cada acceptance (`AWM_R16_OLD_CLI_BIN`, `AWM_R2B_*`) se leen del paso
       correspondiente de `validate.yml`.
- **Typecheck / Lint:** no aplica (JS y Markdown). El lint de contenido es
  `node scripts/validate-portability.mjs`, más su suite de mutaciones
  `node tests/validate-portability.test.mjs`.
- **Full suite:** la lista de `run:` del job `portability` de `validate.yml`, en ese orden
  (incluye `node --test tests/sensor-pack-rules-fire.test.mjs`, que requiere semgrep). Además:
  - `./scripts/check-skill-version-bumps.sh origin/main HEAD`;
  - `awm registry doctor .` con un CLI ≥ `minCliVersion`, comparado contra `main`.
- **Build / runtime smoke:** instalar el registry **del head** en un `HOME` / `AWM_HOME` nuevo.
  `awm registry add <checkout>` sobre un checkout con tags instala el **último tag** (pin > último
  tag > HEAD, `cli/src/core/versioning.ts` del CLI), no el head del PR. Por eso:
  1. `git clone --no-tags --branch <rama-del-PR> <checkout> <tmp>/reg`;
  2. `awm registry add <tmp>/reg --name <x>`. Confirmar con `git -C $AWM_HOME/registries/<x> log -1`
     que es el SHA auditado;
  3. `awm add <bundle> --agent claude-code` (y `codex` si el cambio toca hooks o renderers);
  4. abrir los `SKILL.md` instalados.

  Para hooks: correr `hooks/session-start` y `hooks/codex-session-start` con payloads hostiles.
- **Known baseline failures (by test name):** en el runner del CI, ninguna. Fallos ambientales
  conocidos, que no son del PR:
  - **Sin semgrep en el PATH:**
    - `tests/sensor-pack-rules-fire.test.mjs`, que falla con
      `Semgrep certification pin is required for rules-fire: spawnSync semgrep ENOENT`.
  - **Clon shallow:** `tests/r13-role-evidence-capsule-contract.test.mjs` (5 de 8 subtests, falta el
    commit `572d9e5`).
  - **npm distinto de 10.8.3:** `tests/r16-compact-only-cli-acceptance.mjs`.
  - **`awm registry doctor .`:** ya sale con exit 1 en `main` por `structural: missing REGISTRY.md`
    (más advisories de machine path en `writing-skills/examples/CLAUDE_MD_TESTING.md` y
    `using-git-worktrees/SKILL.md`). Comparar la salida contra `main`, no el exit code.
  - **Acceptances `*-cli-acceptance.mjs`:** un CLI que no es el certificado *puede* dar falsos rojos
    (no observado con el `awm` global 9.24.1). Ante un rojo, re-correr con el certificado antes de
    atribuirlo al PR.

  Verificado en `main@37490e0` y en el head de la auditoría inicial (`177f8da`, cambio solo de docs),
  Node 22.23.5, con clon completo:
  - los 23 comandos de contrato del job `portability` anteriores a la instalación del CLI, más los
    3 contratos sin CLI posteriores (`r15-compact-slices-contract`, `r16-compact-only-contract` y
    `r2b-routing-consumer-contract`): 26 en verde;
  - `rules-fire` en rojo solo por semgrep (con `semgrep==1.173.0` en un venv: 4/4 ✅);
  - acceptances con `9.23.0` en prefix: r11, r14, r15, r2b y `r2b-release-gate --mode published` en
    verde; r16 en verde solo con npm 10.8.3.
- **Infra rules:**
  - No tocar `~/.awm` de la máquina: las pruebas de instalación van en un `HOME` / `AWM_HOME`
    descartable.
  - `tests/workflow-test-coverage.test.mjs` exige solo que cada `tests/*.test.mjs` aparezca en
    **algún** workflow (hoy `validate-pr-only-triggers.test.mjs` está solo en `validate.yml`).
    Que un contrato que condiciona el release también corra en `auto-tag.yml`, el job que publica
    (CTX-CONSTITUTION-010), **se revisa a mano**.
  - Nunca mover ni borrar tags publicados: el CLI los fija (`ci.yml` usa `v2.0.1`, `release.yml`
    usa `v3.4.0`) y verifica su commit.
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

  Además, `AGENTS.md` y `CONTRIBUTING.md`. En un PR de un tercero (no del owner), aplica el
  disparador de CLA de `CONTRIBUTING.md`: la decisión de CLA se toma antes del merge.
- **Release / versioning:**
  - **Versiones a subir:** todo PR que cambie contenido de un bundle sube la `version` del bundle
    en `catalog.json` **y** en `bundles/<x>/bundle.json` (que deben coincidir), y la `version` del
    frontmatter de cada `SKILL.md` editado. Semver: aditivo → minor; fix → patch; ruptura → major.
  - **El tag** lo corta `auto-tag.yml` a partir del *subject* y el *body* del commit de `main`:
    - `type!:` en el subject, o `BREAKING CHANGE` en el subject o el body → major;
    - subject `feat` → minor;
    - cualquier otro (incluidos `docs:` y `chore:`) → patch, si el push no cae entero en el
      `paths-ignore`.
  - **Qué subject queda:** según la API de GitHub, el título del squash es `COMMIT_OR_PR_TITLE`. En
    un PR de **un solo commit**, el subject es el del commit, no el título del PR. Además, el body
    del squash junta todos los mensajes de commit, así que un `BREAKING CHANGE` en cualquiera
    produce un major. El auditor revisa el subject efectivo y todos los mensajes de commit, no solo
    el título. `CONSTITUTION.md` y `CONTRIBUTING.md` todavía dicen «subject = título del PR»;
    corregirlo va en un PR aparte.
  - **Fallback manual**, solo si el CI no está disponible: `git tag vX.Y.Z && git push origin vX.Y.Z`
    sobre el merge commit.
- **Cross-repo dependencies:**
  - **`minCliVersion`** (`awm-registry.json`, hoy `9.23.0`) es un piso: subirlo exige que ese
    release del CLI (`Kodria/agentic-workflow`) ya esté publicado en npm.
  - **`cli-certification.json`** fija el CLI certificado (`version`, `sourceSha`, `protocolDigest`)
    y los controles negativos. Se mueve al recertificar, no en cada patch del CLI.
  - **Support matrix:** el CI del CLI fija este registry en `v2.0.1` (commit `6f40632…`).
- **Hardcoded-count tests to watch:**
  - `tests/workflow-test-coverage.test.mjs`: cada `tests/*.test.mjs` nombrado en algún workflow.
  - `tests/bundle-skill-reference-contract.test.mjs`: fija la membresía ordenada del bundle `dev`
    y su versión mínima. Si un PR agrega o quita skills de `dev`, este test cambia en el mismo PR.
  - `tests/r3-release-metadata.test.mjs`: fija el piso de CLI (`R3_CLI_FLOOR`) y el límite de CLI
    publicado que registra el CHANGELOG.
- **UI conventions:** no aplica.
- **E2E/visual harness:** no aplica. El equivalente es instalar desde el checkout en un `HOME`
  aislado (ver «Build / runtime smoke»).
- **Who merges:** Nicolás.
  1. Pasar el PR de draft a «Ready for review» con los checks en verde.
  2. Squash merge a `main`, revisando el subject efectivo (ver «Release / versioning»).
  3. Confirmar que `auto-tag.yml` corrió y qué tag cortó (`git ls-remote --tags origin`).
  4. Post-deploy: en cada máquina, `awm update` y confirmar el tag instalado con
     `git -C "$AWM_HOME/registries/baseline" describe --tags` (sin `AWM_HOME`, `~/.awm`; solo
     lectura). `awm registry list` muestra solo los registries adicionales, no la versión del
     baseline.
- **Product decisions:** se le preguntan a Nicolás en la sesión y se registran en el PR como
  «Decisión del owner».
