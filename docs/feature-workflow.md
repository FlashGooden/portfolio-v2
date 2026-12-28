# How to deliver a portfolio feature

Start from [AGENTS.md](../AGENTS.md). Find the GitHub issue for the feature or draft one if it is missing.
Use the issue for scope and decisions. Use each pull request for its own tests, review and results.
Link the two so the next contributor can find the approvals.

The steps below work without installing any skills. Reuse prior findings and link to the original evidence.
Use Grilling for product decisions with the maintainer and Ponytail to review complexity and find simpler options.
Use Pstack for architecture, impact analysis, direct verification, root causes and structural fixes.
These tools cannot approve work.

Choose a [feature](../.github/ISSUE_TEMPLATE/feature.md), [bug](../.github/ISSUE_TEMPLATE/bug.md)
or [maintenance](../.github/ISSUE_TEMPLATE/maintenance.md) template when [opening an issue](https://github.com/FlashGooden/portfolio-v2/issues/new/choose).
Use the [PR template](../.github/pull_request_template.md) for each layer.
Follow `docs/testing.md` once [#50](https://github.com/FlashGooden/portfolio-v2/issues/50) adds it.

## Triage an issue

Add the issue to [Portfolio Refactor](https://github.com/users/FlashGooden/projects/2) if it is missing.
Check the [labels](https://github.com/FlashGooden/portfolio-v2/labels). The templates apply `enhancement` for features,
`bug` for defects and `maintenance` for tooling, dependencies or contributor documentation.
For a blank issue, add the appropriate label during triage.

| Status | Use it when |
| --- | --- |
| Backlog | Work hasn't started and the plan still needs approval or a dependency is open. |
| Ready | The maintainer has approved the plan, dependencies are complete and work can start. |
| In progress | Work is underway, including a test-only draft awaiting approval or checks after a merge. |
| In review | The verified PR is waiting for final human review. |
| Done | All required PRs have merged and acceptance passes on the integrated revision. |

Add `blocked` when a specific dependency or decision stops work.
This includes Backlog issues waiting on another issue. Record what will unblock the work.
Move a blocked Ready item back to Backlog. For work already underway, keep its current stage.
Routine approval waits alone do not need `blocked`. Remove the label when the obstacle clears and reassess the status.

Reference the issue in the PR body with plain text such as `Refs #123`.
Avoid [closing keywords and Development sidebar links](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)
that could close the issue at merge before [integrated acceptance](#finish-the-feature).

## Agree on the outcome

1. Identify the visitor or maintainer, the current behavior and the outcome they need.
   Record what is in scope, what can wait and which dependencies must land first.
2. Write Gherkin examples under `## Acceptance criteria` in the issue.
   Use Given for the starting state, When for the action and Then for the observable result.
   Include any relevant failure cases, keyboard interactions and differences between desktop and mobile.
3. Trace the affected content, queries, routes and components.
   Describe the smallest design that meets the criteria, its risks and how to verify it.
4. [Challenge the proposal](#challenge-the-proposal) and separate proposed checks from agreed requirements.
5. Ask the maintainer to approve the scope, criteria, design and verification plan explicitly.
   Wait for that decision before starting tests or edits. Link the approval in the issue.

For example, a proposed archive filter might have this criterion.

```gherkin
Scenario: A visitor narrows the archive by technology
  Given the archive includes one React project and one project without React
  When the visitor selects React
  Then the React project remains visible
  And the other project disappears
```

Keep small design decisions in the issue.
For a consequential choice such as changing how Gatsby generates routes, write a short architecture decision record (ADR) in `docs/adr/`.
Create the directory with the first record. Describe the context, alternatives, decision and consequences.
Link the record from the issue.

### Challenge the proposal

Use `challenge-the-feature` or compare the proposed change with what a visitor can do today.
Keep settled Grilling decisions and deferrals. Take only unresolved choices back to Grilling or ask the maintainer directly.
In the issue or linked design, record the outcome and baseline once. Mark unknowns explicitly.

1. Rank up to three assumptions that could change the plan. Give evidence or a counterexample for each.
2. Recommend whether to proceed, narrow, reframe or defer. Explain why and what would change the recommendation.
3. Carry risks into [proposed checks](#verify-each-slice). Keep them separate from approved criteria until the maintainer accepts them.

For the [proposed pilot in #54](https://github.com/FlashGooden/portfolio-v2/issues/54), a signed-out visitor should reach the intended résumé on desktop and mobile.
The [desktop link](../src/components/nav.js) and [mobile link](../src/components/menu.js) point to the same Drive URL.
Both could point to an old or private PDF. Defer changing the links until the maintainer identifies the intended PDF and confirms the baseline.
The pilot requires separate approval.

### Content and architecture

- Follow the existing JavaScript and JSX patterns in [React components](../src/components/) and [Gatsby pages](../src/pages/).
  Reuse [styled-components and theme values](../src/styles/) for presentation.
- For copy and projects, edit [Markdown content](../content/) and match the frontmatter of a neighboring entry.
  Check both the [homepage query](../src/pages/index.js) and [archive query](../src/pages/archive.js).
  Both exclude projects with `showInProjects: false`.
- Trace shared navigation through [site configuration](../src/config/index.js), [desktop navigation](../src/components/nav.js) and the [mobile menu](../src/components/menu.js).
  Check each affected view on the built site.
- Check [Gatsby plugins and sources](../gatsby-config.js) and [page creation and aliases](../gatsby-node.js) before changing routes.
  See [where to make changes](../README.md#where-to-make-changes) for other entry points.
- Keep generated files out of the change. Leave `.cache/`, `public/` and the historical `public copy2/` alone.
  Use a disposable checkout for a clean build if local files might be lost.

## Plan the pull requests

Prefer one PR. Split work that exceeds the review budget or needs separate decisions.
For each slice, record the following in the issue before writing tests.

| Field | What the reviewer needs |
| --- | --- |
| Outcome | A result they can verify and the criteria this slice covers |
| Dependency and base | Any prerequisite PR and the branch this PR targets |
| Tests | Link to the [checks for this slice](#verify-each-slice) and how to run them |
| Estimate | Additions plus deletions, including tests and documentation |
| Deferred work | What remains and which slice will cover it |

Confirm the actual default branch with `git ls-remote --symref origin HEAD`.
Start the first PR and any independent PRs from the updated default branch.
If a slice requires an unmerged predecessor, create a GitHub stack.
Branch each dependent layer from its immediate predecessor and target that predecessor's branch in the PR.
Link the PRs in order and repeat test approval and final review for each layer.

### Verify each slice

Keep one table per slice, either manually or with `verify-the-feature`.
Start it in the issue during planning and link it from the draft PR.
Keep the criterion IDs. Give each distinct result a row and update it through test review and final handoff.
Mark proposed checks as planned. Record the failure each named test or manual procedure should catch.

Suppose the only evidence for #54 is a test that finds the word `Resume`.
These example rows show what remains to verify. The check names are proposals.

| Criterion | Observable result | Named check | Failure it catches | Evidence and revision | Status |
| --- | --- | --- | --- | --- | --- |
| R1 desktop | Navigation opens the approved PDF | Desktop résumé destination | Old file | Label only, no build SHA | Unverified |
| R1 mobile | Menu opens the approved PDF | Mobile résumé destination | Wrong menu URL | Label only, no build SHA | Unverified |

At [test review](#review-the-tests-before-implementation), try a broken example that could pass the assertion.
`<a href="/archive/">Resume</a>` passes a label check. Compare each destination with the approved target independently.
Record the actual RED result and wait for explicit human approval of the corrected test SHA before implementation.
At [handoff](#hand-off-for-human-review), update the same rows with the final build and browser results.

### Check the review budget

Aim for **600 changed lines per PR**. The hard cap is **800**.
Count additions plus deletions, including tests, against the merge base with that PR's own target.
Include uncommitted work in estimates. Exclude only the root `package-lock.json` from the budget.
Report its additions and deletions separately and review them with the dependency changes.

After committing the slice, refresh the target and measure the diff.
Set `base` to the actual remote target. This example assumes a PR targeting `master`.

```sh
git fetch origin
base=origin/master
git rev-parse "$base" HEAD
git merge-base "$base" HEAD
git diff --shortstat "$base"...HEAD -- ':(top,exclude)package-lock.json'
git diff --numstat "$base"...HEAD -- ':(top)package-lock.json'
git diff --check "$base"...HEAD
```

`--shortstat` shows the budgeted changes. `--numstat` lists lockfile additions, deletions and path. Empty output means zero changes for that group.
Report the estimate, both counts, base and head SHAs.
If the next change would exceed scope or the cap, pause and agree on a revised plan first.
After excluding the lockfile, 800 lines fit and 801 require a split.

For example, a 950-line archive change could start with a filter function, fixtures and tests in a 410-line PR.
The second PR adds the controls and keyboard tests in 540 lines. It targets the first branch because the controls call the filter.
Reviewers should be able to run each layer's tests without checking out a later one.

## Review the tests before implementation

Apply the RED steps below only to new or changed product behavior, including visible site content.
For tooling, dependencies or tests that preserve behavior, use the [maintenance checklist](#verify-maintenance).
For changes confined to contributor documentation, use the [documentation checklist](#verify-documentation-only-changes).

1. Start from the agreed base. Commit only the executable tests and any necessary test fixtures or setup.
   Open a draft PR and link the approved plan. Keep product changes out of this revision.
2. Run the named tests against the unchanged product. Record the base SHA, test commit SHA, command and actual failure in the slice's table.
   RED means the intended assertion failed for the expected missing behavior.
   A broken install, missing fixture or unrelated error cannot establish RED.
   If a test already passes, explain what it covers and resolve the mismatch with the maintainer.
3. Explain each assertion in terms of the visitor's experience. Try to find a broken case that still passes.
   Record any counterexample and correct the test before requesting approval.
   For the archive example, a test that only finds the React project would pass even if the filter did nothing.
   Check that the nonmatching project disappears too.
4. Ask the maintainer to review the executable tests and their failure.
   **Stop here until the maintainer explicitly approves the exact test commit.**
   Before writing product code, link the maintainer's approval beside the full test SHA in the table.

Plan approval, silence, a passing check and an agent review cannot substitute for test approval.
If the criteria, assertions or test revision change, stop affected implementation.
Get renewed plan approval for changed criteria. Present the current test-only commit against its base and rerun the checks.
Wait for fresh human approval of that exact test SHA before resuming.
Keep the original evidence linked so reviewers can see what changed.

### Verify maintenance

For dependency updates, lint setup or tests of existing behavior, keep plan approval and final human review.
At handoff, link this completed checklist in place of RED evidence.
If product behavior must change, stop and follow the [feature test review](#review-the-tests-before-implementation).

- [ ] Record the behavior to preserve and the baseline checks. Passing characterization tests are valid without RED.
- [ ] Verify the change directly. For a new check, show that it catches a known bad example and accepts a valid one.
- [ ] Rerun the applicable checks and record the commands, revisions and results in the PR.

### Verify documentation-only changes

For documentation only, use this checklist in place of a test-only draft and RED run.
Review it with the maintainer against the issue's criteria.
Record the checklist decision, revision, results and any gaps in the PR. Keep final human review separate.

- [ ] Read the rendered Markdown from the entry point. Follow each link and heading anchor.
- [ ] Check commands and paths against the proposed checkout. Try applicable commands in a clean environment.
- [ ] Walk through each acceptance scenario, including when to stop and who can authorize the next step.
- [ ] Inspect the full diff and line count against the PR base. Confirm that site behavior and build inputs are unchanged.

## Implement and verify

After test approval, make the smallest change that passes the approved tests.
Run the same named checks and record GREEN. Refactor while keeping the approved behavior intact.
Rerun the checks after refactoring and on the final PR head.

Use the [pinned environment and install steps](../README.md#start-from-a-clean-checkout).
Run `npm run typecheck` while editing code. For final verification, stop the development server before building in the same checkout.

```sh
npm test && npm run serve
```

The type check covers [scripts](../scripts/) and [tests](../test/).
`npm test` checks the runtime and types, builds Gatsby and runs the [smoke tests](../test/smoke.test.js).
Run feature tests separately if the script does not include them.
Run the [code quality checks](../README.md#check-code-quality) for each PR and record the results separately from `npm test`.
Run required CI checks. Report unavailable checks as gaps.

Open [the served site](http://localhost:9000/) in a fresh browser profile for each build.
For a fresh private session, open a new private window when no other private windows are open.
Gatsby's service worker can serve a previous build on the first visit. Keep any returning-visitor profile separate.
Wait for the homepage animation to finish.
Follow **Archive of projects** and verify the rows on `/archive/`.
Exercise the changed flow on the affected routes with a keyboard and at desktop and mobile widths.
Record the browser, viewport, expected result and actual result. Stop the server with Ctrl+C.

## Hand off for human review

Update the PR with the issue, approved plan, target, dependencies, diff size and deferred work.
Include the evidence for each applicable type of change.

- For product changes, link the approved test revision and RED results. Record named GREEN results for the approved tests.
- For maintenance, link the completed [maintenance checklist](#verify-maintenance) with baseline and final results.
- For documentation only, link the [documentation checklist](#verify-documentation-only-changes) reviewed with the maintainer.

Update the [slice's table](#verify-each-slice) with results for the current head SHA and environment.
Link commands, logs and relevant screenshots once. Mark a result verified only when direct evidence covers that behavior.
Mark stale, missing, skipped or indirect evidence unverified. Report observed failures separately.
See [browser checks in #51](https://github.com/FlashGooden/portfolio-v2/issues/51) and [PR evidence in #52](https://github.com/FlashGooden/portfolio-v2/issues/52).

For the résumé example, follow each link in a fresh signed-out browser and confirm the approved PDF opens without a login.
Record the build SHA, route, browser, viewport, actual destination, result and gaps for each view.
A passing desktop check leaves an untested mobile destination unverified.

Explain any risk, rollback option and outstanding verification.

Keep the PR in draft while required checks fail or evidence is missing.
Request a separate human review of the final diff after verification.
If the head changes, refresh the diff and checks and return the updated head for review.
Only a human merges an approved PR.

### Check the release before merging

Before each merge, confirm the actual Netlify production branch, automatic publishing behavior and whether this merge could publish.
The GitHub default branch and a successful deploy preview cannot establish those facts.
If the release effect is unknown, stay in non-production validation until it is clear.
If merging would publish, obtain explicit maintainer release approval **before** the human merges.
Final code approval alone does not authorize publication.

Keep deployment and hosting settings unchanged without authorization.
Never push directly to `master` or any protected branch. Keep production data and secrets out of local checks, logs and PRs.
Use the [build baseline](build-baseline.md) for known gaps.

### Merge a stack in order

1. Have a human merge the lowest approved layer into the default branch first.
2. Confirm the next PR targets the updated default branch. Retarget it if necessary.
   Check that the new diff contains only that layer, especially after a squash merge.
3. Recalculate the budget, rerun checks against the new base and refresh the evidence.
   If the test SHA changed, repeat [test review](#review-the-tests-before-implementation).
   Obtain final human review and check release impact again.
4. Repeat bottom-up. Keep the issue open while any required layer is outstanding.

## Finish the feature

Update the [board status](#triage-an-issue) as work moves into implementation and review.
Link the merged PRs and verify the combined result against every criterion on the integrated revision.
Only close the issue and mark it done once all required layers have merged and acceptance passes.

Record release status separately. If deployment is pending, say so.
After an authorized release, confirm the deployed SHA and check the affected public routes signed out.
Record results, gaps and the last known good deploy for rollback.
If a release check fails, notify the maintainer and agree on recovery before acting.

## Learn from the outcome

After delivery, rejection or regression, use `learn-from-the-feature` or review the same evidence in the existing issue or PR.
Group repeated reports and retries into one incident. Exclude expected RED during development from escaped defects.

1. Compare the expected and actual results. Record where someone noticed the problem and where a check could first have caught it.
2. Link existing follow-ups first. Check which safeguards ran on the affected revision and whether they could detect the failure.
   Distinguish a skipped check from a missing assertion. Keep suspected causes separate from confirmed ones.
3. Explain why no change is needed or recommend up to three actions justified by the evidence.
   Give each action an owner if known and a closure check that distinguishes a broken case from a working one.
   Do not automatically create tickets or edit policy.

### Example of a returning visitor

Suppose a service worker is active and the release plan requires a browser profile that visited before the update.
A fresh preview can pass while a returning visitor still sees an old link.
With only fresh preview results, mark returning-visitor behavior **unverified**. The missing evidence alone does not establish a regression.
Link the [revisit check in #54](https://github.com/FlashGooden/portfolio-v2/issues/54) and [release verification in #53](https://github.com/FlashGooden/portfolio-v2/issues/53).

To check the procedure without deploying, serve the previous build locally and confirm the worker controls the page.
Switch to the candidate build on the same origin. Revisit and reload online with the same profile, cache and worker intact.
The check should reject an old destination and pass the approved one on both layouts.
Record both revisions and the observed worker status. A local rehearsal leaves production unverified.
For a separately authorized release, preserve a production profile before publication and repeat the check with it afterward.
