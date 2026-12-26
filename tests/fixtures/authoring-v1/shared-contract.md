# Rename a shared report field Implementation Plan

**Modo de ejecución:** interactivo
**Modo de despacho:** proveedor-nativo

<!-- AWM:AUTHORING v1 -->

<!-- AWM:COMPACT-SLICES:START v1 -->
{"schema":"compact-slices/v1","planId":"authoring-shared-example","requirements":["RF-2.1"],"sources":[{"id":"SRC-ONE","path":"cli-certification.json","locator":"certifiedCli","fact":"The certified pair record is read by other components."}],"commands":[{"id":"CMD-TEST","program":"npm","args":["run","test:compact-only"],"covers":["RF-2.1"]}],"slices":[{"id":"S1","title":"Rename a shared report field","requirements":["RF-2.1"],"dependsOn":[],"sectionAnchor":"slice-s1","sources":["SRC-ONE"],"redCommands":["CMD-TEST"],"greenCommands":["CMD-TEST"],"reviewEvidence":["specification","code-quality"],"risk":"full-context","fallback":["public-contract"]}],"closureCommands":["CMD-TEST"]}
<!-- AWM:COMPACT-SLICES:END v1 -->

<a id="slice-s1"></a>
### Slice S1: Rename a shared report field

#### Surfaces

Own RF-2.1 in the report writer and its contract test.

Impacto | the report shape is read outside this slice | report JSON `status` field | release gate and dashboard importer

#### Implementation

RF-2.1: WHEN a run ends, the report writer SHALL publish its result under `status`. Before: it publishes `state` and the importer drops the row. After: the importer keeps it.
Write the failing case named under Evidence, run CMD-TEST and observe it fail for that reason, correct the behavior, run CMD-TEST again.

#### Edge cases

An unknown result value is rejected, not published; no personal data enters the report.

#### Evidence

CMD-TEST runs the case. Obtain distinct clean specification and quality verdicts.

Prueba | RF-2.1 | the dashboard importer drops the row because the report has no `status` | CMD-TEST

#### Fallback

Expand to full relevant context and amend the plan when the boundary above proves wrong.
