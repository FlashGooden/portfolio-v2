# How to deliver a portfolio feature

Start from [AGENTS.md](../AGENTS.md). Find the GitHub issue for the feature or draft one if it is missing.
Use the issue for scope and decisions. Use each pull request for its own tests, review and results.
Link the two so the next contributor can find the approvals.

## Agree on the outcome

1. Identify the visitor or maintainer, the current behavior and the outcome they need.
   Record what is in scope, what can wait and which dependencies must land first.
2. Write Gherkin examples under `## Acceptance criteria` in the issue.
   Use Given for the starting state, When for the action and Then for the observable result.
   Include any relevant failure cases, keyboard interactions and differences between desktop and mobile.
3. Trace the affected content, queries, routes and components.
   Describe the smallest design that meets the criteria, its risks and how to verify it.
4. Ask the maintainer to approve the scope, criteria, design and verification plan explicitly.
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
| Tests | Named checks, expected results and how to run them |
| Estimate | Additions plus deletions, including tests and documentation |
| Deferred work | What remains and which slice will cover it |

Confirm the actual default branch with `git ls-remote --symref origin HEAD`.
Start the first PR and any independent PRs from the updated default branch.
If a slice requires an unmerged predecessor, create a GitHub stack.
Branch each dependent layer from its immediate predecessor and target that predecessor's branch in the PR.
Link the PRs in order and repeat test approval and final review for each layer.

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
2. Run the named tests against the unchanged product. Record the base SHA, test commit SHA, command and actual failure.
   RED means the intended assertion failed for the expected missing behavior.
   A broken install, missing fixture or unrelated error cannot establish RED.
   If a test already passes, explain what it covers and resolve the mismatch with the maintainer.
3. Explain each assertion in terms of the visitor's experience.
   For the archive example, a test that only finds the React project would pass even if the filter did nothing.
   Check that the nonmatching project disappears too.
4. Ask the maintainer to review the executable tests and their failure.
   **Stop here until the maintainer explicitly approves the exact test commit.**
   Link the human decision and full test SHA in the PR before writing product code.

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
Run applicable lint and required CI checks. Report unavailable checks as gaps.

Open [the served site](http://localhost:9000/) in a fresh browser profile for each build.
For a fresh private session, open a new private window when no other private windows are open.
Gatsby's service worker can serve a previous build on the first visit. Keep any returning-visitor profile separate.
Wait for the homepage animation to finish.
Follow **Archive of projects** and verify the rows on `/archive/`.
Exercise the changed flow on the affected routes with a keyboard and at desktop and mobile widths.
Record the browser, viewport, expected result and actual result. Stop the server with Ctrl+C.

## Hand off for human review

Update the PR with the issue, approved plan, target, dependencies, diff size and deferred work.
Link the approved test revision and RED results or the reviewed documentation checklist.
For each feature criterion, identify the named test and its GREEN result on the final head SHA.
Attach final commands, results and relevant screenshots for the current head and environment.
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

Update the existing Portfolio Refactor board as work moves into implementation and review.
Link the merged PRs and verify the combined result against every criterion on the integrated revision.
Only close the issue and mark it done once all required layers have merged and acceptance passes.
Avoid automatic closing keywords on intermediate PRs.

Record release status separately. If deployment is pending, say so.
After an authorized release, confirm the deployed SHA and check the affected public routes signed out.
Record results, gaps and the last known good deploy for rollback.
If a release check fails, notify the maintainer and agree on recovery before acting.
