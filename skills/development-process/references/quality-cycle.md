# Quality cycle (`awm cycle`)

## Availability

This file applies only when `awm help cycle` exits 0.
Neither `awm cycle --help`, which exits 0 on any CLI, nor the word "cycle" in `awm --help` proves it.
Otherwise stay in historical mode: run no `awm cycle` verb and change nothing in the flow.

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
- `protocol: null`: no registry negotiates the protocol; stay in historical mode and ignore the `runId`.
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

1. Leave the tree clean and run `awm sensors run` on that commit.
2. Have `fidelity` and `quality-lens` (or `security`) reviews of that commit, by different non-implementers,
   each reserved with `--phase qa --scope branch`.
3. `awm cycle seal --run <id> --plan <plan>` and follow its `next` when rejected. It runs no test.
4. A technical change after the seal returns to execution and QA: `awm cycle reopen --run <id>`.

## Planless correction

For a standalone debugging run that negotiated a protocol and has no plan for this correction. Do not invoke
`post-implementation-qa`, `post-implementation-docs` or `finishing-a-development-branch`: they need an admitted
plan, and QA would send the work back to `systematic-debugging`.

1. Commit everything, then run `awm sensors run` on that commit.
2. Get two clean reviews of the branch from different reviewers, neither the implementer. Reserve each with
   `awm cycle reserve --run <id> --scope branch --phase qa --role <fidelity|quality-lens> --implementer <parent|dispatchId>`,
   start its prompt with the printed header and ask it to end with the `AWM-VERDICT/1` line. `fidelity` checks
   the root cause and the failing test.
3. `awm cycle seal --run <id>`, without `--plan`.
4. `awm cycle finish --run <id> --phase close`, then follow the `next` it prints and deliver as the owner decides.

## Write policy

`awm cycle policy propose --file <path>` writes nothing and prints the approval digest.
Run `awm cycle policy accept --file <path> --approve <digest>` only with the owner's explicit approval of that exact content, before QA.
Without it, no guide is writable after QA.
