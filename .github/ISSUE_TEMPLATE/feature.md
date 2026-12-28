---
name: Feature request
about: Propose a change to what visitors or maintainers can do.
labels: enhancement
---

## User story

As a …, I want … so that …

## Problem

<!-- What happens today? Why does it matter? Link an example or mark the baseline unknown. -->

## Scope

- In scope — …
- Out of scope — …

## Design and dependencies

<!-- Describe the smallest change, link any designs or ADRs and name the main risk.
List prerequisites and what must happen before work can start. -->

## Acceptance criteria

<!-- Replace this example. Give each scenario an ID. Cover failure cases, keyboard use
and differences between desktop and mobile where relevant. -->

```gherkin
Scenario: F1 Filter the archive by technology
  Given the archive has one React project and one project without React
  When a visitor selects React
  Then the React project remains visible
  And the other project disappears
```

## Verification plan

<!-- For each result, name the check, how to run it and the failure it should catch.
Keep proposed checks separate from approved criteria. -->

Link or include one [evidence table](https://github.com/FlashGooden/portfolio-v2/blob/master/docs/feature-workflow.md#verify-each-slice) per PR.

## Proposed pull requests

<!-- Prefer one PR. Estimate additions plus deletions, including tests and docs.
Report the root package-lock.json separately. -->

| Outcome and criteria | Base and dependencies | Checks | Estimated lines | Deferred work |
| --- | --- | --- | --- | --- |
| | | | | |

## Approvals

<!-- Link the human decisions. Repeat the last two steps per PR. -->

- [ ] Maintainer approved the scope, criteria, design and verification plan before edits.
- [ ] Maintainer reviewed the failing tests and approved the exact test commit before implementation.
- [ ] A human reviewed and approved the final verified head.
