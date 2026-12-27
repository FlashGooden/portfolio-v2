# Working on Troy Gooden's portfolio

Start with the [feature workflow](docs/feature-workflow.md). Keep decisions and evidence in the linked GitHub issue and PR.

## Optional skills

Follow the linked steps manually if a skill is unavailable. Only humans grant approvals.

- Before plan approval, [challenge the proposal](docs/feature-workflow.md#challenge-the-proposal) with `challenge-the-feature`.
- During planning, test review and handoff, [verify each slice](docs/feature-workflow.md#verify-each-slice) with `verify-the-feature`.
- After delivery, rejection or regression, [review what happened](docs/feature-workflow.md#learn-from-the-outcome) with `learn-from-the-feature`.

## Before editing

- Check `git rev-parse --show-toplevel`, `git remote get-url origin` and `git status -sb`. The repository is `FlashGooden/portfolio-v2`. Preserve unrelated work.
- Follow the [content and architecture conventions](docs/feature-workflow.md#content-and-architecture). Edit source files. Leave generated output alone.
- Follow the [clean setup](README.md#start-from-a-clean-checkout) with the versions in `.nvmrc` and `package.json`. Run `node scripts/check-runtime.js && npm ci` in a fresh checkout. This replaces `node_modules/`.

## Human decisions

Get explicit maintainer approval of the [plan and acceptance criteria](docs/feature-workflow.md#agree-on-the-outcome).
[Plan each PR](docs/feature-workflow.md#plan-the-pull-requests) against its own base. Aim for 600 changed lines and stop before exceeding 800, including tests.
Exclude only the root `package-lock.json` from the [review budget](docs/feature-workflow.md#check-the-review-budget). Report and review it separately.

- For each feature slice, open a [test-only draft](docs/feature-workflow.md#review-the-tests-before-implementation) with named RED evidence. **Stop before product code until the maintainer understands the tests and explicitly approves the exact test SHA.** Renew approval if criteria or tests change.
- For [maintenance](docs/feature-workflow.md#verify-maintenance), record baseline and final results. Tests that characterize existing behavior can pass from the start.
- For [documentation only](docs/feature-workflow.md#verify-documentation-only-changes), review the verification checklist with the maintainer. Skip artificial failures.

Request [final human review](docs/feature-workflow.md#hand-off-for-human-review) on the verified head. A human merges. An agent or passing CI cannot grant approval.

## Local checks

- Use `npm run develop` for live editing. Stop it before building in the same checkout.
- Add tests for changed behavior and run `npm run typecheck` when adding code. TypeScript currently checks the verification scripts and tests only.
- Run `npm test` for the runtime check, type check, Gatsby build and HTTP smoke tests. Use `npm run serve` and a fresh browser profile for each build.
- See the [available commands](README.md#develop-and-verify) and [test review steps](docs/feature-workflow.md#review-the-tests-before-implementation). [Issue #50](https://github.com/FlashGooden/portfolio-v2/issues/50) tracks the forthcoming `docs/testing.md`.

## Safety and completion

Never push directly to `master` or any protected branch.
Do not access secrets or production data, change hosting settings or deploy without explicit maintainer authorization.
If a step requires authorization you don't have, stop and ask the maintainer before proceeding.
Check [whether a merge could publish the site](docs/feature-workflow.md#check-the-release-before-merging). Pause if the effect is unknown. If merging would publish, get separate release approval first.

Keep the issue open until all required PRs have merged and acceptance passes.
[Record the result](docs/feature-workflow.md#finish-the-feature) on the board and report release status separately.
