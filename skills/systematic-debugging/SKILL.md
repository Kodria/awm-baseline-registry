---
name: systematic-debugging
version: "1.4.0"
license: Apache-2.0
description: Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes
---

# Systematic Debugging

## Overview

Random fixes waste time and create new bugs. Quick patches mask underlying issues.

**Core principle:** ALWAYS find root cause before attempting fixes. Symptom fixes are failure.

**Violating the letter of this process is violating the spirit of debugging.**

## The Iron Law

```
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

If you haven't completed Phase 1, you cannot propose fixes.

## When to Use

Use for ANY technical issue:
- Test failures
- Bugs in production
- Unexpected behavior
- Performance problems
- Build failures
- Integration issues

**Use this ESPECIALLY when:**
- Under time pressure (emergencies make guessing tempting)
- "Just one quick fix" seems obvious
- You've already tried multiple fixes
- Previous fix didn't work
- You don't fully understand the issue

**Don't skip when:**
- Issue seems simple (simple bugs have root causes too)
- You're in a hurry (rushing guarantees rework)
- Manager wants it fixed NOW (systematic is faster than thrashing)

## Route Index

A diagnosis without a correction ends at `diagnose`. A correction always goes through TDD: with a plan
(non-trivial fix) or directly (straightforward fix). Decide `plan.required` before writing any plan.

The rows after `tdd` apply only when all three hold: debugging is the standalone entry, `awm help cycle`
exits 0, and `cycle open` returned a protocol (not `protocol: null`). Otherwise they do not apply: after `tdd`
continue as Phases 4 and 5 say and return to the caller when another skill invoked this one. These rows add no
QA, docs or finishing here, and remove none: a fix with a plan still goes through the mandatory QA, docs, retro
and finishing of `development-process`.
When they apply and there is no plan for this correction, follow `Planless correction` in the quality cycle
reference instead of those skills: never send a planless correction to `post-implementation-qa`, which
delegates it back here.

| Instructions | Step | After |
|---|---|---|
| Phase 1, Phase 2, Phase 3: root cause | `diagnose` | |
| `brainstorming` then `writing-plans`, when the fix is not trivial | `write-plan` | `diagnose` |
| Phase 4: failing test, one fix | `tdd` | `diagnose`, `write-plan` |
| `post-implementation-qa` | `qa` | `tdd` |
| `post-implementation-docs`, when documentation is stale | `docs` | `qa` |
| Phase 5: `harness-retro` on a second occurrence | `retro` | `qa`, `docs` |
| `finishing-a-development-branch`, when the branch is delivered | `finishing` | `qa`, `docs`, `retro` |

WHEN `awm help cycle` exits 0, read `../development-process/references/quality-cycle.md` before Phase 1; otherwise nothing changes.

<!-- AWM:FLOW v1 -->
```json
{"flowId":"systematic-debugging","revision":2,"steps":[
  {"id":"diagnose","phase":"debugging","after":[],"alternatives":["write-plan","tdd"],"repeat":"once","when":"always","kind":"required"},
  {"id":"write-plan","phase":"planning","after":["diagnose"],"alternatives":["tdd"],"repeat":"once","when":{"all":["change.required","plan.required"]},"kind":"conditional"},
  {"id":"tdd","phase":"execution","after":["diagnose","write-plan"],"alternatives":[],"repeat":"round","when":"change.required","kind":"conditional"},
  {"id":"qa","phase":"qa","after":["tdd"],"alternatives":[],"repeat":"round","when":"change.required","kind":"conditional"},
  {"id":"docs","phase":"docs","after":["qa"],"alternatives":[],"repeat":"once","when":{"all":["change.required","docs.required"]},"kind":"conditional"},
  {"id":"retro","phase":"retro","after":["qa","docs"],"alternatives":[],"repeat":"once","when":{"all":["change.required","retro.required"]},"kind":"conditional"},
  {"id":"finishing","phase":"close","after":["qa","docs","retro"],"alternatives":[],"repeat":"once","when":{"all":["change.required","delivery.integrate"]},"kind":"conditional"}
]}
```
<!-- /AWM:FLOW -->

## The Four Phases

You MUST complete each phase before proceeding to the next.

### Phase 1: Root Cause Investigation

**BEFORE attempting ANY fix:**

1. **Read Error Messages Carefully**
   - Don't skip past errors or warnings
   - They often contain the exact solution
   - Read stack traces completely
   - Note line numbers, file paths, error codes

2. **Reproduce Consistently**
   - Can you trigger it reliably?
   - What are the exact steps?
   - Does it happen every time?
   - If not reproducible → gather more data, don't guess

3. **Check Recent Changes**
   - What changed that could cause this?
   - Git diff, recent commits
   - New dependencies, config changes
   - Environmental differences

4. **Gather Evidence in Multi-Component Systems**

   **WHEN system has multiple components (CI → build → signing, API → service → database):**

   **BEFORE proposing fixes, add diagnostic instrumentation:**
   ```
   For EACH component boundary:
     - Log what data enters component
     - Log what data exits component
     - Verify environment/config propagation
     - Check state at each layer

   Run once to gather evidence showing WHERE it breaks
   THEN analyze evidence to identify failing component
   THEN investigate that specific component
   ```

   **Example (multi-layer system):**
   ```bash
   # Layer 1: Workflow
   echo "=== Secrets available in workflow: ==="
   echo "IDENTITY: ${IDENTITY:+SET}${IDENTITY:-UNSET}"

   # Layer 2: Build script
   echo "=== Env vars in build script: ==="
   env | grep IDENTITY || echo "IDENTITY not in environment"

   # Layer 3: Signing script
   echo "=== Keychain state: ==="
   security list-keychains
   security find-identity -v

   # Layer 4: Actual signing
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   **This reveals:** Which layer fails (secrets → workflow ✓, workflow → build ✗)

5. **Trace Data Flow**

   **WHEN error is deep in call stack:**

   See `root-cause-tracing.md` in this directory for the complete backward tracing technique.

   **Quick version:**
   - Where does bad value originate?
   - What called this with bad value?
   - Keep tracing up until you find the source
   - Fix at source, not at symptom

6. **Investigate Data-Dependent Behavior Over Time**

   **WHEN the observed behavior depends on stored data (records, configuration, user or role assignments,
   catalogs), or the reporter says the system shows a value that should be a different one:**

   - **Reconstruct the timeline** of the affected entity and of every piece of data its behavior depends on:
     creation, each state change, each re-submission or re-processing, and the last modification of the
     referenced data (audit or event logs, `updatedAt`, history tables). Put all events in one ordered list.
   - **Separate snapshots from live reads.** For each value the code uses, determine whether it was copied
     when the entity was created (a snapshot) or is read at the moment of the action. A snapshot reused after
     its source changed is a classic stale-data defect.
   - **Recompute the outcome with the data that was current at each action**, especially the latest one, and
     compare it with what the system produced. If they differ, the code used stale data: that is a code-level
     root cause candidate, not "just data".
   - **Test the reporter's expectation against the data before dismissing it.** Find the expected value,
     person or item through stable identifiers and through the relationships the code uses, not by display
     name: names, labels and translations often differ from what a user writes.
   - **Look at sibling records.** A newer or similar record that shows the expected outcome usually reveals
     which input changed.

### Phase 2: Pattern Analysis

**Find the pattern before fixing:**

1. **Find Working Examples**
   - Locate similar working code in same codebase
   - What works that's similar to what's broken?

2. **Compare Against References**
   - If implementing pattern, read reference implementation COMPLETELY
   - Don't skim - read every line
   - Understand the pattern fully before applying

3. **Identify Differences**
   - What's different between working and broken?
   - List every difference, however small
   - Don't assume "that can't matter"

4. **Understand Dependencies**
   - What other components does this need?
   - What settings, config, environment?
   - What assumptions does it make?

### Phase 3: Hypothesis and Testing

**Scientific method:**

1. **Form Single Hypothesis**
   - State clearly: "I think X is the root cause because Y"
   - Write it down
   - Be specific, not vague

2. **Test Minimally**
   - Make the SMALLEST possible change to test hypothesis
   - One variable at a time
   - Don't fix multiple things at once

3. **Verify Before Continuing**
   - Did it work? Yes → Phase 4
   - Didn't work? Form NEW hypothesis
   - DON'T add more fixes on top

   On confirmed root cause, record it to the ledger so a second occurrence is detectable:

   Append `--defect-class <exact-catalog-id>` only when the root cause maps to an exact class in the active sensor-pack coverage catalog. Omit the flag when the class is not known; do not infer it from the symptom, signature, or root-cause narrative.

   ```
   awm ledger add --phase debugging --source-skill systematic-debugging --polarity finding --class <structural|logica|seguridad> --signature <root-cause-slug> --severity <blocker|important> --desc "<root cause, one line>" --ref <file:line>
   ```

   (Best-effort — skip if `awm` is unavailable.)

4. **When You Don't Know**
   - Say "I don't understand X"
   - Don't pretend to know
   - Ask for help
   - Research more

### Phase 4: Implementation

**Fix the root cause, not the symptom:**

1. **Create Failing Test Case**
   - Simplest possible reproduction
   - Automated test if possible
   - One-off test script if no framework
   - MUST have before fixing
   - Use the `test-driven-development` skill for writing proper failing tests

2. **Implement Single Fix**
   - Address the root cause identified
   - ONE change at a time
   - No "while I'm here" improvements
   - No bundled refactoring

3. **Verify Fix**
   - Test passes now?
   - No other affected tests broken?
   - Issue actually resolved?
   - With no plan or QA ahead, the commit being delivered IS the candidate: before claiming it done or opening a PR, run the full suite once (a CI run of the same commit counts) and, when the repo declares sensors, one no-flag `awm sensors run`. Whether that sensor run counts as the suite: `../subagent-driven-development/references/review-cycle-v1.md`, Full suite frequency.

4. **If Fix Doesn't Work**
   - STOP
   - Count: How many fixes have you tried?
   - If < 3: Return to Phase 1, re-analyze with new information
   - **If ≥ 3: STOP and question the architecture (step 5 below)**
   - DON'T attempt Fix #4 without architectural discussion

5. **If 3+ Fixes Failed: Question Architecture**

   **Pattern indicating architectural problem:**
   - Each fix reveals new shared state/coupling/problem in different place
   - Fixes require "massive refactoring" to implement
   - Each fix creates new symptoms elsewhere

   **STOP and question fundamentals:**
   - Is this pattern fundamentally sound?
   - Are we "sticking with it through sheer inertia"?
   - Should we refactor architecture vs. continue fixing symptoms?

   **Discuss with your human partner before attempting more fixes**

   This is NOT a failed hypothesis - this is a wrong architecture.

## Red Flags - STOP and Follow Process

If you catch yourself thinking:
- "Quick fix for now, investigate later"
- "Just try changing X and see if it works"
- "Add multiple changes, run tests"
- "Skip the test, I'll manually verify"
- "It's probably X, let me fix that"
- "I don't fully understand but this might work"
- "Pattern says X but I'll adapt it differently"
- "Here are the main problems: [lists fixes without investigation]"
- Proposing solutions before tracing data flow
- **"One more fix attempt" (when already tried 2+)**
- **Each fix reveals new problem in different place**

**ALL of these mean: STOP. Return to Phase 1.**

**If 3+ fixes failed:** Question the architecture (see Phase 4.5)

## your human partner's Signals You're Doing It Wrong

**Watch for these redirections:**
- "Is that not happening?" - You assumed without verifying
- "Will it show us...?" - You should have added evidence gathering
- "Stop guessing" - You're proposing fixes without understanding
- "Ultrathink this" - Question fundamentals, not just symptoms
- "We're stuck?" (frustrated) - Your approach isn't working

**When you see these:** STOP. Return to Phase 1.

## Common Rationalizations

| Excuse | Reality |
|--------|---------|
| "Issue is simple, don't need process" | Simple issues have root causes too. Process is fast for simple bugs. |
| "Emergency, no time for process" | Systematic debugging is FASTER than guess-and-check thrashing. |
| "Just try this first, then investigate" | First fix sets the pattern. Do it right from the start. |
| "I'll write test after confirming fix works" | Untested fixes don't stick. Test first proves it. |
| "Multiple fixes at once saves time" | Can't isolate what worked. Causes new bugs. |
| "Reference too long, I'll adapt the pattern" | Partial understanding guarantees bugs. Read it completely. |
| "I see the problem, let me fix it" | Seeing symptoms ≠ understanding root cause. |
| "One more fix attempt" (after 2+ failures) | 3+ failures = architectural problem. Question pattern, don't fix again. |

## Quick Reference

| Phase | Key Activities | Success Criteria |
|-------|---------------|------------------|
| **1. Root Cause** | Read errors, reproduce, check changes, gather evidence | Understand WHAT and WHY |
| **2. Pattern** | Find working examples, compare | Identify differences |
| **3. Hypothesis** | Form theory, test minimally | Confirmed or new hypothesis |
| **4. Implementation** | Create test, fix, verify | Bug resolved, tests pass |

## Phase 5: Pattern Recognition (AWM harness-retro)

<!-- AWM-INTEGRATION: debugging-retro -->

After the fix is verified, ask one question:

> "Have I debugged this same root cause before in this repo?"

Check `docs/harness-retros.md` (if it exists) and recent commit messages matching `harness-retro:` for prior instances. If you find one:

- **Yes, second occurrence** → invoke the `harness-retro` skill. The fix you just shipped is one sample; the rule from harness-retro turns it into a class.
- **No, first occurrence** → ship the regression test (Phase 4 Step 1 already covers this) and move on. Don't structuralize on a single sample.

This is what closes the loop between debugging and the harness. Without it, every recurrence costs a full debug cycle.

## Before Concluding "Not a Code Defect"

"The system does what its data says", "it is a configuration issue" or "it works as designed" is a
conclusion, not a starting point. Before you reach it, and before you stop or close the investigation with
that answer, all of these must be true:

- [ ] You built the timeline (Phase 1, step 6) and you can state, for each relevant data change, whether the
      latest action happened before or after it.
- [ ] For every value the code used, you know whether it was a snapshot or a live read, and you compared each
      snapshot with the current value.
- [ ] You recomputed the outcome with the data current at the latest action, and it matches what the system
      produced.
- [ ] You searched for the reporter's expected value by stable identifiers and relationships, not only by
      display name.

If any box is unchecked, the investigation is incomplete. If the recomputed outcome differs from what the
system produced, it is a code defect candidate; whether the fix also needs a business decision is a separate
question.

## When Process Reveals "No Root Cause"

If systematic investigation reveals issue is truly environmental, timing-dependent, or external:

1. You've completed the process
2. Document what you investigated
3. Implement appropriate handling (retry, timeout, error message)
4. Add monitoring/logging for future investigation

**But:** 95% of "no root cause" cases are incomplete investigation.

## Supporting Techniques

These techniques are part of systematic debugging and available in this directory:

- **`root-cause-tracing.md`** - Trace bugs backward through call stack to find original trigger
- **`defense-in-depth.md`** - Add validation at multiple layers after finding root cause
- **`condition-based-waiting.md`** - Replace arbitrary timeouts with condition polling

**Related skills:**
- **test-driven-development** - For creating failing test case (Phase 4, Step 1)
- **verification-before-completion** - Verify fix worked before claiming success

## Real-World Impact

From debugging sessions:
- Systematic approach: 15-30 minutes to fix
- Random fixes approach: 2-3 hours of thrashing
- First-time fix rate: 95% vs 40%
- New bugs introduced: Near zero vs common
