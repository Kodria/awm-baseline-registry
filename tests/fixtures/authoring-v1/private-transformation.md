# Trim a private label Implementation Plan

**Modo de ejecución:** interactivo
**Modo de despacho:** proveedor-nativo

<!-- AWM:AUTHORING v1 -->

<!-- AWM:COMPACT-SLICES:START v1 -->
{"schema":"compact-slices/v1","planId":"authoring-private-example","requirements":["RF-1.1"],"sources":[{"id":"SRC-ONE","path":"scripts/semver.mjs","locator":"compareSemver","fact":"Version strings are compared by this helper."}],"commands":[{"id":"CMD-TEST","program":"npm","args":["run","test:compact-only"],"covers":["RF-1.1"]}],"slices":[{"id":"S1","title":"Trim a private label","requirements":["RF-1.1"],"dependsOn":[],"sectionAnchor":"slice-s1","sources":["SRC-ONE"],"redCommands":["CMD-TEST"],"greenCommands":["CMD-TEST"],"reviewEvidence":["specification","code-quality"],"risk":"bounded","fallback":["ambiguous"]}],"closureCommands":["CMD-TEST"]}
<!-- AWM:COMPACT-SLICES:END v1 -->

<a id="slice-s1"></a>
### Slice S1: Trim a private label

#### Surfaces

Own RF-1.1 in one private helper and its test.

Impacto | only the label normalizer in one module | interno | interno

#### Implementation

RF-1.1: IF a label ends with a space, THEN the normalizer SHALL return it trimmed. Before: `"a "` is returned as `"a "`. After: it is returned as `"a"`.
Write the failing case named under Evidence, run CMD-TEST and observe it fail for that reason, correct the behavior, run CMD-TEST again.

#### Edge cases

An empty label stays empty; a label with inner spaces keeps them.

#### Evidence

CMD-TEST runs the case. Obtain distinct clean specification and quality verdicts.

Prueba | RF-1.1 | the label "a " comes back with its trailing space | CMD-TEST

#### Fallback

Expand to full relevant context and amend the plan when the boundary above proves wrong.
