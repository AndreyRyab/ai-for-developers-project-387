# Repository Guidelines

## Project Structure

Call Calendar pairs a Fastify API with a Svelte frontend. Define routes in `api/app.ts` so tests can create an app without running the entry point, `api/server.ts`. The frontend starts in `web/src/main.ts`. Edit the main view in `web/src/App.svelte`, shared UI components in `web/src/lib/components/ui/`, and global styles in `web/src/app.css`.

Call the generated SDK from the frontend, following the `getHealth` example in `App.svelte`.

## Development Commands

Run these commands from the repository root.

- On first checkout, run `mise trust`, `mise install`, then `mise run setup` to install pinned tools, npm dependencies, and Git hooks.
- `mise run dev` starts Fastify and Vite in the background. Use `mise daemons logs web` to find this checkout’s URL and `mise daemons stop` to stop both servers.
- `mise run build` type-checks both apps and builds the frontend into `web/dist/`.

## Repository Checks

- Run `mise run check` before marking a change complete. Report any failing gate. The dependency scan needs network access.
- Edit the API contract in `spec/main.tsp`, run `mise run generate`, and include the generated files in the same change. The generation check compares `spec/generated/` and `web/src/sdk/` with freshly generated output.
- Fix lint and security findings at their source. Any exception requires human approval, a narrow scope, and a documented reason. Give each security exception a review date.

## Coding Style

Follow the handwritten TypeScript files by using ES module imports, two-space indentation, single quotes, and semicolons. Use camelCase for functions such as `createApp`. Run `npm run lint` to check JavaScript, TypeScript, and Svelte files. ESLint treats warnings as failures.

## Testing

Place Vitest tests beside the code as `*.test.ts`. Follow `api/app.test.ts` for HTTP tests. Listen on port `0`, assert the response status and body, and close the app in `finally`. Run the suite with `mise run test`. The suite has no configured coverage threshold.

Scenarios for the running app are in `e2e/*.e2e.ts`. They start the built app as a separate process with the real time, so take dates and slots from the page. Run them with `mise run e2e`. When you change behavior, cover the main and adjacent scenarios from the issue's spec there, or extend existing ones. The new scenario must fail on the base commit for the expected reason and pass on yours, and the adjacent one must pass on both. To check the base yourself, see [the README section](README.md#check-of-the-running-app).

## Commits and Pull Requests

Earlier commit subjects use imperative verbs such as “Add” and “Remove.” Write Conventional Commit messages such as `fix(api): handle an empty response` or `test: cover app startup`. The commit-message hook enforces this format.

When a commit implements a GitHub issue, append the issue number in parentheses to the commit subject, for example `feat: book an available slot (#12)`.

In the pull request, fill in every section of [the template](.github/pull_request_template.md): behavior, verification, risk, and rollback. `gh pr create --body` skips the template, so copy its sections yourself. Choose the risk level and the checks by the consequences of a mistake, as [REVIEW.md](REVIEW.md#depth-of-checking) describes, not by the number of changed lines. Once CI finishes, add the run links and the checked commit with `gh pr edit`, and update them after each push. A change to workflow permissions, triggers, or secrets needs a person's separate decision before the merge. Link a related issue when one exists. The Quality gates workflow runs `mise run check` on pull requests.

## Agent skills

### Skills

Project skills live in `.claude/skills/`, pinned in `skills-lock.json`. Update them with the `skills` CLI instead of editing the copies.

### Agent on GitHub

`/oc <task>` or `/claude <task>` in a new issue or pull request comment starts `.github/workflows/claude.yml`. Its instructions are in `.github/claude/prompt.md` and its permissions in `.github/claude/settings.json`. A pull request gets three agent runs, counted from the workflow's run history, so do not change `run-name` in that workflow without the budget check. See [the README section](README.md#claude-agent-in-github-actions).

### Automatic triage

Opening an issue as a trusted author starts `.github/workflows/triage.yml`, which holds its own instructions. It skips sub-issues and issues that already have a state label. When you publish a spec or ticket, add `ready-for-agent` in the same `gh issue create` command.

### Pull request review

Opening a pull request, pushing to it, or marking a draft as ready starts `.github/workflows/review.yml`. It passes the calendar criteria in [REVIEW.md](REVIEW.md) to an independent reviewer. Read them before you change booking behavior.

Resolve every finding before the merge: fix it, or answer it by number in a pull request comment with the reason it stays. When a finding could come back, add a test, a lint rule, or a clearer rule in `REVIEW.md` or this file in the same pull request.

### Page speed audit

`.github/workflows/page-speed.yml` audits the live app with Lighthouse when a person starts it manually. It has no schedule. Its agent files an issue labelled `page-speed` and `needs-triage` for each new finding and comments on the **Page speed audit log** issue. Treat such an issue as an incoming request: a person decides on it before a spec. See [the README section](README.md#page-speed-audit).

### Check of the running app

Each push to a pull request starts `.github/workflows/running-app.yml`. It runs the scenarios on the exact head commit and on the base commit, and saves the traces in the `running-app-<SHA>` artifact. Copy both results into the pull request description. The author never ticks the merge checkbox: a person compares the SHA and opens the report.

### Issue tracker

Track tickets and specs in GitHub Issues. See [issue tracker conventions](docs/agents/issue-tracker.md).

### Triage labels

When triaging an issue, use the [triage label mapping](docs/agents/triage-labels.md).

### Domain docs

Call Calendar has one booking domain. When exploring it, follow the [glossary and ADR conventions](docs/agents/domain.md).
