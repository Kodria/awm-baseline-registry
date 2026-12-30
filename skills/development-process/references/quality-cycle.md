# Quality cycle (`awm cycle`)

## Availability

This file applies only when `awm help cycle` exits 0.
Neither `awm cycle --help`, which exits 0 on any CLI, nor the word "cycle" in `awm --help` proves it.
Otherwise stop external work. For other work stay in historical mode: run no `awm cycle` verb and change nothing in the flow.

## Entry check

At a direct or orchestrated entry run `awm preflight --require-current` once per session; it runs no sensor.
When its `entry` check reports instructions changed since the session started, ask for a new session before dispatching.
Rereading the files, your own statement or an earlier receipt does not prove a reload.
When the entry is only unverified, keep the conversation and the draft, and claim no reload.

## Open once

For work that will change behavior, run `awm cycle open --flow <development-process|systematic-debugging>`
once, in the checkout where you start (add `--base <ref>` when the branch delivers elsewhere than the default).

- `protocol: quality-evidence/v1`: keep the `runId` in your report and handoff. Continue it with
  `awm cycle resume --run <id>` from its bound checkout.
- `protocol: null`: no registry negotiates the protocol. Release the run with
  `awm cycle abandon --run <id> --reason protocol-not-negotiated` (left open, it freezes the sensors once QA
  marks the plan) and stay in historical mode.
- `incompatible-pair`: stop before any dispatch and follow the printed remedy; never fall back to historical mode.
- Any other error: report it once; it adds no phase block.

Never open a second run for the same work.

## Mark a new plan

Only when the open run returned `protocol: quality-evidence/v1`, write `<!-- AWM:PROTOCOL quality-evidence/v1 -->` alone,
outside code fences, in the header of a new plan before its first `awm plan validate`.
Never edit an admitted plan to add it: it keeps the provenance it was admitted under.
The comment without that run certifies nothing.

## Bind the workspace

Bind only a run whose `open` returned a protocol. Once the workspace is chosen or created, run from the starting checkout:

```
awm cycle bind --run <id> --worktree <root>
```

then `awm cycle resume --run <id>` from `<root>`. Bind before the first change, also when you stay in the current checkout.
The starting checkout keeps no second copy of the run.
`bind` creates an untracked `docs/awm/audit/<runId>.jsonl` in `<root>`: it is the run record, so do not delete or ignore it.

## External plan

External work requires a negotiated quality run and successful structured replies to the real commands below.
Stop before dispatch on missing support, failure or incomplete data, even if `--help` exits zero. Never substitute planless work.
Before approval, run `awm cycle import-plan --preview < package.json` with UTF-8 JSON containing `plan` (text) and
`documents` (one `{path,text}` per accompanying declared source, even when absent from the project).
Check `bundleDigest` and every document path and digest with the owner. Other sources and commands resolve in the project.
After bind, run `awm cycle import-plan --run RUN_ID --ref ALIAS --digest SHA256 < package.json` in the bound checkout
with that approved bundle digest. Verify the run, alias, digest and document fingerprints. Use the returned `planPath` as
`PLAN_PATH` from validation through seal and closure. Keep it, `runId` and `bundleDigest` in the handoff.
Never edit the source or snapshot. Changed sources require fresh approval and admission.
After compaction recover the runId from the handoff or explicit cycle binding. Ask for the correct reference if ambiguous or missing.
At each resumption and transition run `awm cycle resume --run RUN_ID --status-only` in the bound checkout.
Match `runId`, `planKind=external`, `planPath` and `bundleDigest` against the approved binding. Stop on any inconsistency.
This read does not replace normal custody resume or phase admission. Neither hook scans nor evidence capture determine progress.
Follow `next`: reconcile pending obligations for `execution`, enter QA for `qa`, or resume the indicated step below for
`docs`, `retro` or `close` without replaying QA. For `done`, recognize the existing close. Unknown or lost state blocks.
A closed run can still have pending delivery work. Resume steps 4–6 below from the first unfinished action, checking the audit commit and applicable record before the final delivery check. Do not repeat QA.

## Record route facts

Record each route decision before acting on it, with the fact names of the skill's `AWM:FLOW` block:

```
echo '{"type":"route","operationId":"plan.required.1","data":{"fact":"plan.required","value":true}}' | awm cycle observe --run <id>
```

Use a new `operationId` for a changed decision. Record only what was decided or seen; a fact nobody
recorded stays unknown. A declaration can add obligations, never remove them.

## Review, cleanup and seal

For a run that negotiated a protocol and has a plan. Dispatch every delegated role as the Native verdict
contract in `../../subagent-driven-development/references/review-cycle-v1.md` says, from the starting or the
bound checkout, without `--cwd`.

After QA findings are closed and any authorized design cleanup is committed:

1. Leave the tree clean. QA's full run counts: when this run already has a passing no-flag `awm sensors run` receipt for
   exactly this commit (`.awm/sensors/runs/<commit>.json`) and nothing changed since, do not request another; otherwise
   run `awm sensors run` on that commit. A changed candidate takes a new run.
   With a declared limit (`opt-out` or `native-gate`), run no sensor: seal directly and the approval is `limited`.
2. Have `fidelity` and `quality-lens` (or `security`) reviews of that commit, by different non-implementers,
   each reserved with `--phase qa --scope branch`, one reservation per panel lens (Reservation names in
   `../../post-implementation-qa/deep-review-prompt.md`).
3. `awm cycle seal --run <id> --plan <plan>` and follow its `next` when rejected. It runs no test.
4. A technical change after the seal returns to execution and QA: `awm cycle reopen --run <id>`.

## After the seal

For a sealed run with a plan. Docs, retro and finishing launch no sensor and no test. In order:

1. For a local plan commit the mark the seal wrote. External plans receive no marks or checkbox edits.
2. Write a guide or a learning only with `awm cycle apply --run <id> --phase <docs|retro> --file <patch.json>`
   (`{"path","priorDigest","content"}`; `priorDigest` is null for a new file), and only to a destination the
   approved policy grants that phase. Report anything else as a pending proposal: do not write or commit it.
   Delivery is checked commit by commit, so reverting such a commit does not clear it.
3. `awm cycle finish --run <id> --phase docs`, then `--phase retro`; commit what each changed. The CLI writes the
   local phase mark and archives the branch ledger: add neither by hand. A warning, such as an empty audit record,
   does not stop the phase; a rejection does.
   Before finishing retro require terminal journal capture or an evidenced no-journal skip. Verify the archived ledger is empty.
4. Finishing: `awm cycle finish --run <id> --phase close`, then `git add -f -- docs/awm/audit/<id>.jsonl` and commit.
5. For passing sensors (level `certified` or `declared`), with no trivial opt-out: create the record even when the plan declares
   `**Change Record:** ninguno`, and report that. `awm change new <slug>` uses the sealed commit's receipt (run no sensor);
   `awm cycle apply --run <id> --phase record --file <patch.json>` for the narrative, commit the record alone and
   `awm change validate --strict`. A `not_certified` run gets no record: say so.
   Pass `--plan` only for a regular local plan versioned in HEAD. Omit it for external plans even under the root.
   Keep applicable `--issue` and trace external work via `plan.bound`. Refresh with neither flag and never add a private link.
   In a clean clone ordinary validation must pass. Without the receipt strict validation fails only with `receipt-missing`.
   Keep the declared-review notice in risks and the PR when present. A sensor pass alone never proves reviewer identity.
6. Run `awm cycle finish --run <id> --phase close` again: it checks what will be delivered.

A technical change after the seal is rejected as `technical-change`. Only when the owner wants it in this
delivery, `awm cycle reopen --run <id>` returns the same run to execution and QA.

## Planless correction

For a standalone debugging run that negotiated a protocol and has no plan for this correction. Do not invoke
`post-implementation-qa`, `post-implementation-docs` or `finishing-a-development-branch`: they need an admitted
plan, and QA would send the work back to `systematic-debugging`.

1. Commit everything, then run `awm sensors run` on that commit (with a declared `opt-out` or `native-gate` limit, none).
2. Get two clean reviews of the branch from different reviewers, neither the implementer. Reserve each with
   `awm cycle reserve --run <id> --scope branch --phase qa --role <fidelity|quality-lens> --round <n> --implementer <parent|dispatchId>`,
   with `--lens` for a `quality-lens`, as the review argv of the Native verdict contract says;
   start its prompt with the printed header and ask it to end with the `AWM-VERDICT/1` line. `fidelity` checks
   the root cause and the failing test.
3. `awm cycle seal --run <id>`, without `--plan`.
4. `awm cycle finish --run <id> --phase close`, then follow the `next` it prints and deliver as the owner decides.

## Write policy

`awm cycle policy propose --file <path>` writes nothing and prints the approval digest.
Run `awm cycle policy accept --file <path> --approve <digest>` only with the owner's explicit approval of that exact content, before QA.
Without it, no guide is writable after QA.
