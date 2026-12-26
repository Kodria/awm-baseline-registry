# Compact authoring v1

Join requirement, risk and proof in one authoring decision. Write the lines below with any CLI version:
one without this check reads them as prose, one with it checks shape and cross-references only.
Whether a proof catches the defect is judged in the `writing-plans` Self-Review, not by the CLI. Unmarked historical plans stay readable.

## Mark and lines

- `<!-- AWM:AUTHORING v1 -->` once, alone, outside code fences, in the header.
- Under `#### Surfaces`, exactly one `Impacto | boundary | interface | consumers` line per slice.
  `bounded` states the boundary that contains the change; a private change writes `interno` as interface and consumers.
  `full-context` says what exceeds the boundary, never `interno`; a `public-contract` fallback names the interface and its consumers.
  Integrations, dependencies and security, data or robustness risks go under `#### Edge cases`.
- Under `#### Evidence`, exactly one `Prueba | ID | observable failure | command ID` line per owned requirement; the command is one of the slice's RED/GREEN commands and covers that ID.

## Requirements and proofs

State each requirement under its stable ID with condition, error condition and verifiable result; a defect adds before and after.
Choose the shortest case that fails because of the regression. Reuse coverage that already does; justify any costly walkthrough.
Declare each source once in the manifest; slices cite its ID.

## Private change (bounded)

```text
Impacto | only the label normalizer in one module | interno | interno
Prueba | RF-1.1 | the label "a " comes back with its trailing space | CMD-TEST
```

## Shared contract (full-context)

```text
Impacto | the report shape is read outside this slice | report JSON `status` field | release gate and dashboard importer
Prueba | RF-2.1 | the dashboard importer drops the row because the report has no `status` | CMD-TEST
```

## Not a proof

```text
Prueba | RF-1.1 | the normalizer returns a string | CMD-TEST
```

This has a valid shape, ID and command, and passes with and without the defect. A constant assertion does not cover it: the Self-Review rejects it.
