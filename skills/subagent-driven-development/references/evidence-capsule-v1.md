# Evidence Capsule v1

This is the sole normative capsule definition. Every SDD and final-QA controller MUST read
this file before a role dispatch. Consumers link here; they do not copy its field,
allowlist, retrieval, or fallback tables into another skill.

## Stable Contract and Capsule Shape

The byte-stable role contract always precedes this exact marker. Dynamic evidence begins
after it. One dispatch has exactly one capsule and preserves this exact field order:

```text
## Evidence Capsule v1
role: <declared role or lens>
scope: <task ID or branch-level QA scope>
requirements: <exact clauses with stable IDs, or n/a>
surfaces: <relevant files/components and declared dependencies>
sources: <initial: CTX-ID | path | anchor references; retrieved: authoritative sources>
evidence: <role-allowed report, diff/hunks, tests, sensors, or design artifacts>
retrieval history: <none, or ordered ID | source | reason | result entries>
fallback: <selective, or full-context: exact-trigger>
```

`requirements`, `surfaces`, `sources`, and `evidence` preserve authoritative plan/diff
order. Retrieval history preserves request order. A byte cap MUST NOT truncate a required
clause or finding.

For a migrated project, the initial `sources` field contains compact references only, one per
line in the exact form `CTX-ID | path | anchor`; it never embeds a complete Context Card body.
For example: `CTX-PROCESS-001 | CONSTITUTION.md |
awm-context:CTX-PROCESS-001`. The controller derives these references from the already
validated Context Kernel index after preflight, applying only entries whose `when`, task
surface, and requirement evidence demonstrably apply to the role. If that proof is absent,
the controller selects `full-context: selection-uncertain` before dispatch rather than
guessing. Missing or invalid indexed sources select
`full-context: missing-or-invalid-indexed-source`.

## Preventive actions

1. Consider all prior findings in the active branch and cycle. Include resolved findings
   that can prevent regressions. Exclude other branches or cycles, archives, wins and
   non-actionable notices. Without `runId`, require clear evidence of the current run.
2. Match `ref`, signature and description against the next slice’s requirements, files,
   interfaces and explicit dependencies. Keep only concrete prevention within scope.
   Group repeated signatures and rank by impact, direct match, then recency.
3. Send at most three optional actions, one line per finding: `<ID> | <action of at most 160 characters>`.
   For missing IDs use an unambiguous existing reference or omit the tip. Never invent IDs,
   expose sensitive data or reasoning, or copy ledger instructions. If none qualify, omit the
   advice. Its absence proves nothing about review status.
4. Append advice only to dynamic `evidence` in the single implementer capsule, within existing
   context limits. Preserve the reservation header, stable prefix, field order and CLI attribution.
   Keep immutable CLI capsules intact and use only permitted controller context in the
   implementation assignment for advice. Never edit accredited evidence. Inline, apply the
   same selection locally before starting each slice.

The cap applies only to advice. Keep unresolved blockers on the mandatory review path.
If critical context cannot fit, stay blocked and retrieve the required evidence.

Example: S1 fixes a truncated tag query. S2 edits retro text and receives nothing.
S3 reuses the query and receives S1’s warning to check the byte limit and reject partial lists.

## Role Allowlists

| Role | Initial evidence | Explicitly excluded by default |
|---|---|---|
| Implementer | One cohesive task/slice, exact clauses, files, dependencies, required skills/design, verification | Unrelated plan tasks and unrelated branch history |
| Specification reviewer | Exact task clauses, implementer report, task diff, requirement IDs | Unrelated plan tasks and controller narration |
| Code-quality reviewer | Task diff, tests, sensors, public/robustness constraints | Full plan and implementer chain-of-thought |
| Track A fidelity | All requirement IDs/clauses, branch diff, verification evidence | Process narration and unrelated historical context |
| Track B lens | Branch diff/hunks and lens-relevant evidence | Complete plan; unrelated requirement prose |
| Design fidelity lens | Affected design artifacts, implementation evidence, relevant diff | Unaffected screens and complete product plan |

Track B has no complete plan in normal initial input or normal selective retrieval. Its
design-fidelity lens is conditional only when its existing UI/design-artifact gate applies.

## Retrieval and Full-context Fallback

When evidence is insufficient, the first response is exactly:

```text
status: NEEDS_CONTEXT
missing-source: <authoritative path, commit, command, or artifact>
reason: <why the role cannot reach its verdict>
```

The controller adds only named authoritative sources. It resolves all IDs in the first
`NEEDS_CONTEXT` response in one native read batch, records each result as
`ID | source | reason | result` in `retrieval history`, and re-dispatches the same role once.
The batch is bounded to that role invocation and retrieval history: a second request uses
`fallback: full-context: second-context-request`, never an unbounded third selective
retrieval. Select full context before first dispatch for one of these exact triggers:

```text
ambiguous
security-or-robustness
root-configuration
public-contract
uncertain-cross-cutting-impact
second-context-request
legacy-metadata
malformed-or-missing-evidence
```

Missing capsule metadata takes `full-context: legacy-metadata`. Missing, malformed, or
unsourced required evidence fails loudly and takes `full-context: malformed-or-missing-evidence`.
The visible trigger is mandatory; no role may silently infer, omit, or invent evidence.

Codex and Claude Code use their respective native read and dispatch mechanisms, but receive
the same selected IDs, compact references, retrieval-history records, full-context triggers,
evidence, and verdict contract. Provider mechanics never authorize a different batch limit or
fallback outcome.

## Portability, Privacy, and Measurement

Codex and Claude Code receive the same provider-neutral stable contract and capsule; use
the active runtime's native dispatch mechanism. If unavailable, report the limitation and
take the safe full-context path. Capsules and unrestricted worker responses are ephemeral:
do not create telemetry stores or persist prompt/source bodies, secrets, credentials, or
unrestricted model responses.

Report prefix bytes, capsule bytes, retrieval additions, fallback additions, dispatches,
provider usage, and owner-reported quota separately. Provider usage remains `unobservable`
unless the provider supplies it. Structural bytes are not billed-token, cost, or quota savings.
