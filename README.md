# Call Calendar

[![hexlet-check](https://github.com/AndreyRyab/ai-for-developers-project-387/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/AndreyRyab/ai-for-developers-project-387/actions)

Build a calendar booking service with AI as part of Hexlet's [AI for Developers course](https://ru.hexlet.io/programs/ai-for-developers). See the [demo of the expected behavior](https://files.hexlet.app/a/2ipc5m).

**Live app: [call-calendar-sd42.onrender.com](https://call-calendar-sd42.onrender.com)**

The app runs on Render's free plan, which stops it after 15 minutes without traffic. The next visit starts it again and can take about a minute. [Each restart resets the data](#data-resets).

## About the service

This is a minimal online booking service. For reference, see [Cal.com](https://cal.com/).

The calendar has one owner. The current version has no user roles, profiles, or integrations with external calendars. Booking data stays in process memory, so no database is required.

### Data resets

**All data resets whenever the app restarts.** This includes every deploy and each time Render stops the idle app. Bookings and meeting types added by the owner are deleted, and the two default meeting types return. The calendar's time zone returns to `CALENDAR_TIME_ZONE`, if set.

### Meeting types

Two meeting types are available by default:

- Short session — 15 minutes
- Long session — 30 minutes

Every meeting type requires a title, description, and duration.

### Calendar owner

The owner is available Monday through Friday, 09:00–18:00. Set the `CALENDAR_TIME_ZONE` environment variable to an IANA time zone to fix the calendar’s time zone at startup. The Docker image sets it to `Europe/Belgrade`. Without it, the calendar adopts the owner’s device time zone on their first visit. Either way, it keeps that zone when they travel. Both the working hours and the calendar’s time zone are fixed for this release. The owner can add meeting types and view upcoming meetings for today and the following 13 days.

### Booking a meeting

Visitors can book a meeting for today or any of the following 13 dates in the calendar’s base time zone. Start times are spaced 15 minutes apart. The full meeting must fit within working hours and be free of bookings. If one meeting ends at 10:30, the next can start at 10:30.

## Technology stack

- Fastify and TypeScript for the API
- Svelte, TypeScript, and Vite for the web app, with shadcn-svelte components and Tailwind CSS
- TypeSpec for the HTTP contract, OpenAPI 3.1 for the generated specification, and Hey API for the TypeScript SDK
- Vitest for HTTP tests, Playwright Core for browser tests, and Playwright Test for scenarios in the running app

## Installation

Install [mise](https://mise.jdx.dev/getting-started.html) to use the project's pinned versions of Node.js, hk, and Pitchfork.

```bash
git clone https://github.com/AndreyRyab/ai-for-developers-project-387.git
cd ai-for-developers-project-387
mise trust
mise install
mise run setup
```

`mise run setup` installs npm dependencies and enables the repository's hk hooks. Before commit, hk lints staged JavaScript, TypeScript, and Svelte files and scans staged content for secrets. Before push, it runs `mise run check`.

The browser tests use an installed copy of Google Chrome. On a development machine without Chrome, run `mise exec -- npx playwright-core install chrome`.

## Commit messages

Use Conventional Commits for new commits. Write `type: description` or add a scope, as in `feat(api): add a health endpoint` and `fix(web): show the API connection status`. Use `!` before the colon or a `BREAKING CHANGE:` footer for a breaking change. [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)

Use `feat` for features and `fix` for bug fixes. Other accepted types are `build`, `chore`, `ci`, `docs`, `perf`, `refactor`, `revert`, `style`, and `test`. The hk commit-message hook checks the message locally. The full quality gate checks non-merge commits whose tree contains the hook.

## Releases

Before enabling Release Please on `main`, add the Actions repository secret `RELEASE_PLEASE_TOKEN` under **Settings → Secrets and variables → Actions**. Use a fine-grained personal access token restricted to this repository, with read and write access to **Contents** (release branch, tags and releases), **Pull requests** (release PR), and **Issues** (labels). The token lets release PR creation and updates trigger the existing Quality gates workflow automatically. Only the release job receives it.

On each push to `main`, Release Please uses Conventional Commits to open or update one release PR for the root Node package. The starting version is `0.1.0`. Review the proposed version in `package.json`, `package-lock.json`, and `.release-please-manifest.json`, and read the release notes in `CHANGELOG.md`.

The repository allows only rebase merges, so each Conventional Commit reaches `main` once. A merge commit would carry the PR title in its body, and Release Please would list a Conventional PR title as a second changelog entry.

Before merging, verify that Quality gates succeeded for the latest release PR commit. From the checkout, set `pr` to the release PR number and run:

```sh
head_sha=$(gh pr view "$pr" --json headRefOid --jq .headRefOid)
gh run list --workflow quality.yml --event pull_request --commit "$head_sha" --limit 1 \
  --json headSha,status,conclusion,url
```

Merge when the returned SHA matches the current PR head and the run shows `completed` and `success`. An empty list means a matching run has yet to appear. Merging the release PR triggers Release Please to tag the reviewed version (for example, `v0.1.1`) and publish its changelog entry as a GitHub Release. The npm package stays private.

## Usage

Run `mise run dev` to start Fastify and Vite as background daemons. Open the local URL printed by Vite. Mise assigns ports per checkout so multiple worktrees can run at once. The main page displays the API connection status and introduces Call Calendar. Choose **Go as a calendar owner** to see the meeting types and durations, or **Go as a visitor** to open the booking page.

| Command | Purpose |
| --- | --- |
| `mise daemons status` | Show the API and frontend status and ports. |
| `mise daemons logs web` | Read Vite's output. Use `api` for Fastify's output. |
| `mise daemons stop` | Stop both development servers. |
| `mise run generate` | Compile `spec/main.tsp` to `spec/generated/openapi.yaml` and regenerate the client in `web/src/sdk/`. Run after editing the contract. |
| `mise run test` | Run the HTTP and browser tests against local servers on temporary ports. |
| `mise run e2e` | Build the web app and run the scenarios in `e2e/` against it. The report is in `e2e/results/report/`. |
| `mise run check` | Run ESLint, type checks, the HTTP and browser tests, generation checks, OpenAPI and workflow linting, a Git history secret scan, and a dependency vulnerability scan. |
| `mise run build` | Type-check both apps and build the web app into `web/dist/`. |
| `mise exec -- npx shadcn-svelte add <component>` | Add a UI component to `web/src/lib/components/ui/` from the repository root. |

The Quality gates workflow runs the same command on pull requests, pushes to `main`, and every Monday. The OSV scan requires network access and includes development dependencies from `package-lock.json`. The generation check uses a temporary directory and compares both generated outputs with the working tree.

## Check of the running app

`.github/workflows/running-app.yml` starts the built app and goes through the scenarios in `e2e/` in Chrome. It runs separately from the session that wrote the change. Quality gates checks GitHub's temporary merge commit, while this workflow checks the exact head commit of the pull request.

| Setting | Value |
| --- | --- |
| Event | `pull_request`, so each push repeats the check. A new push cancels the stale run. |
| Versions | The head commit, confirmed with `git rev-parse HEAD`, and the commit the branch started from. Both run the scenarios from the head commit. |
| Scenarios | **Main:** a visitor books a slot and the calendar owner sees the meeting. **Adjacent:** a visitor who loses a slot keeps the text, sees no private details, and books the next one. They come from the [visitor workflow specification](https://github.com/AndreyRyab/ai-for-developers-project-386/issues/16). A new spec names its own. |
| Result | The job fails when a scenario fails on the head commit. The base result only goes into the table, because a scenario for new behavior should fail there. |
| Evidence | The `running-app-<SHA>` artifact, kept for 30 days: `result.md` with the commits and the table, and an HTML report with traces and screenshots for each version. Successful scenarios have traces too. |
| Access | `contents: read` and no secrets |

Before merging, a person opens the evidence for the current head commit. Set `pr` to the pull request number and run:

```sh
head_sha=$(gh pr view "$pr" --json headRefOid --jq .headRefOid)
gh run download --name "running-app-$head_sha" --dir "running-app-$head_sha"
cat "running-app-$head_sha/result.md"
npx playwright show-report "running-app-$head_sha/head/report"
```

The download fails when the current commit has no evidence yet. An artifact for an older commit proves nothing about the current one. If a scenario failed on the base, open `base/report` too and make sure it failed for the expected reason. The automatic review can finish before this check, so its comment does not replace this step.

To compare with another commit locally, build it in its own directory and pass the path:

```sh
git worktree add --detach ../base "$(git merge-base origin/main HEAD)"
(cd ../base && npm ci && npx vite build web)
APP_DIR=../base RESULTS_DIR=e2e/results/base npx playwright test
git worktree remove ../base
```

## Claude agent in GitHub Actions

`.github/workflows/claude.yml` runs [Claude Code](https://code.claude.com/docs) on a GitHub runner when a trusted participant calls it from a comment. Use it to explain issues, answer questions about the repository, manage issues, and make small changes.

A second workflow, `.github/workflows/triage.yml`, triages new issues without a command. See [Automatic triage of new issues](#automatic-triage-of-new-issues). A third, `.github/workflows/review.yml`, reviews pull requests. See [Automatic pull request review](#automatic-pull-request-review). A fourth, `.github/workflows/page-speed.yml`, audits the speed of the live app's pages every day. See [Page speed audit](#page-speed-audit).

### Call the agent

Start a new comment on an issue, a pull request, or a pull request diff with one of these commands. The task follows on the same line and can continue below.

| Command | Example |
| --- | --- |
| `/oc <task>` | `/oc explain this issue` |
| `/claude <task>` | `/claude fix the typo in README.md` |

| Setting | Value |
| --- | --- |
| Events | `issue_comment` and `pull_request_review_comment`, only `types: [created]` |
| Who can call it | Repository owner, organization members, and collaborators. The workflow ignores bots and everyone else. |
| Forks | The agent does not run on pull requests from forks. The run stops before any step that uses a secret. |
| Model | `claude-sonnet-5-5`, set in the **Run the agent** step |
| CLI version | Claude Code 2.1.353, locked in `.github/claude/package-lock.json` |
| Runs per pull request | 3, set by `MAX_RUNS` in the `agent` job. See [Run limit for a pull request](#run-limit-for-a-pull-request). |
| Time limits | 18 minutes for the call to the model, 30 minutes for the `agent` job, 10 minutes for `publish`, 5 minutes for `report` |
| Parallel runs | One per issue or pull request. The next command waits. GitHub keeps one waiting run, so a third command replaces the second. |

### Results

- **Answer:** a comment from `github-actions[bot]` with a link to the run in **Actions**.
- **File changes from an issue:** a new `agent/issue-<number>-<run>` branch and a pull request, which starts Quality gates. The agent fills in the pull request template, and the workflow adds the commit and the run links. Check its risk assessment yourself.
- **File changes from an open pull request:** a commit pushed to its branch.
- **Failure:** a comment from the `report` job with the reason, the last commit, a link to the log, and the status "needs a person". See [Why the agent stopped](#why-the-agent-stopped).

Review agent pull requests like any other. The agent can misread a task, and text in a public issue can try to mislead it.

### Run limit for a pull request

One pull request gets three agent runs. The `agent` job counts them before it installs anything or calls the model. After that, `/oc` and `/claude` end with `limit_exhausted`, and a person decides what to do next.

- **What counts:** every command from a trusted person in a general or line comment, whatever its result. Canceled runs, timeouts, commands replaced in the queue, and each **Re-run** count too. Ignored comments do not.
- **Where the count comes from:** the history of `claude.yml` runs, matched by the number in the run name, plus `run_attempt` for repeated runs. The job reads it with `actions: read`, so the agent cannot delete runs or reset the count. Comments only report the count, and editing or deleting them changes nothing.
- **If the history cannot be read:** the run ends with `infra`, without a call to the model.
- **What it does not limit:** commands on issues, automatic triage and review, and new pull requests, which start with a new budget. Runs from before this limit was added do not count.
- **What it relies on:** the preserved run history and the reviewed workflow file. A repository administrator can delete runs or change the limit. For line comments, GitHub takes `claude.yml` from the pull request, so check any change to it there. Do not give `AGENT_GITHUB_TOKEN` access to **Actions** or **Workflows**.

### Why the agent stopped

| Reason | Meaning |
| --- | --- |
| `limit_exhausted` | The pull request has used all its runs. The model was not called. |
| `timeout` | The call to the model did not finish within 18 minutes. |
| `infra` | A step around the agent failed, such as installing a tool or reading the run history, or `CLAUDE_CODE_OAUTH_TOKEN` is missing. |
| `agent_failed` | Any other error of the agent, or no answer. |
| `fork_rejected` | The pull request comes from a fork. |
| `unknown` | The workflow could not tell, for example after a cancellation. Check the log. |

Nothing retries by itself. A person reads the log and chooses the next step.

### Find the result and logs of a run

- **Comment:** the answer or failure notice appears in the same issue or pull request, with a link to the run.
- **Actions tab:** open **Actions**, choose the **Claude agent** workflow, and open the run. The `agent` job log shows each step, `publish` shows the comment, branch, and pull request, and `report` shows why a run stopped. For automatic triage, choose **Issue triage**, which has one `triage` job. For reviews, choose **Pull request review**, which has one `review` job.
- **Command line:** list recent runs with `gh run list --workflow claude.yml`, `--workflow triage.yml` for automatic triage, or `--workflow review.yml` for reviews, then read a log with `gh run view <run-id> --log`. Add `--log-failed` to see only failed steps.

### Automatic triage of new issues

`.github/workflows/triage.yml` runs when somebody opens an issue. The agent compares the request with the existing application, then the workflow posts one comment and sets a category and a state from the [triage labels](docs/agents/triage-labels.md). It never closes an issue, changes files, or starts an implementation.

| Setting | Value |
| --- | --- |
| Event | `issues`, only `types: [opened]` |
| Whose issues | Repository owner, organization members, and collaborators. The workflow ignores bots and everyone else. |
| Skipped issues | Sub-issues and issues labelled `needs-info`, `ready-for-agent`, `ready-for-human`, or `wontfix`. Specs and tickets that the Claude agent publishes with `GITHUB_TOKEN` start no workflow at all. |
| Instructions | In the request to `claude --print`, in the **Run the triage agent** step |
| Agent access | `Read`, `Glob`, and `Grep` only, set in the workflow and `.github/claude/triage-settings.json`. The agent gets no GitHub token. |
| Time limits | 15 minutes for the job, 10 minutes for the agent |
| Parallel runs | One for the whole repository. GitHub keeps one waiting run, so a third issue opened at the same time cancels the second one's triage. |

To triage an issue again, or one whose run was canceled, comment `/claude run triage`.

### Automatic pull request review

`.github/workflows/review.yml` reviews a pull request against the calendar criteria in [REVIEW.md](REVIEW.md). The reviewer is independent of the author: it starts with an empty context and gets only the criteria, the pull request's description, commits, diff, and comments, the source issue with its comments, and the CI results. It prepares the text, and a separate step publishes it with `gh pr comment`. The review never changes code, and it never approves or blocks a merge.

The two agents have separate events. `review.yml` reacts to pull request changes and only comments. `claude.yml` reacts to comments and changes code only when a person asks with `/oc` or `/claude`. To have the agent fix a finding, comment `/claude fix finding 1`.

| Setting | Value |
| --- | --- |
| Events | `pull_request`, only `types: [opened, synchronize, reopened, ready_for_review]`, so each push starts a new review |
| Whose pull requests | Repository owner, organization members, collaborators, and `github-actions[bot]`, from branches in this repository. This includes pull requests that the Claude agent opens. |
| Skipped pull requests | Drafts, forks, other authors, and Release Please |
| Criteria | `REVIEW.md` from the base commit, so a pull request cannot relax its own criteria. The workflow puts the text into the request to `claude --print`. |
| Source issue | Issues that the pull request closes, or names in a `(#12)` suffix |
| CI results | The job waits up to five minutes for the other checks, then passes on their results and the end of each failed log |
| Instructions | In the **Run the reviewer** step. Its log lists every file and command the reviewer used. The run fails when the reviewer did not open `AGENTS.md`, `GLOSSARY.md`, or a changed file, except deleted files, generated files, and lockfiles. |
| Result | Each finding has a file, a line, the conditions that trigger it, and its consequence. Without findings, the comment says that no confirmed defects were found. The summary also judges the description's risk level, verification, and rollback. |
| Severity | `must-fix` for a defect or a broken rule, `consider` for a judgement call |
| Agent access | Reading files, and a fixed list of read-only shell commands: `gh pr view`, `gh pr diff`, `gh pr checks`, `gh issue view`, `gh run view`, `git diff`, `git log`, `git show`, and `git status`. `.github/claude/review-settings.json` allows them and denies file changes and web access. The workflow adds `gh api` for the exact comment and review URLs of the pull request. Every other command is denied. |
| Isolation | Shell commands run in a sandbox without the Claude token. The reviewer's settings, schema, and CLI version come from the base commit, and `--setting-sources user` ignores the project settings in the pull request. The workflow file itself comes from the pull request, so review changes to `.github/workflows/` yourself. |
| Job permissions | Read access to `contents`, `issues`, `actions`, `checks`, and `statuses`, and `pull-requests: write` for the comment |
| Time limits | 25 minutes for the job, 15 minutes for the agent |
| Parallel runs | One per pull request. A new commit cancels the stale review that is still running. |

A pull request from a fork never receives `CLAUDE_CODE_OAUTH_TOKEN`. Do not switch the workflow to `pull_request_target`, which would run with secrets on code from forks.

Resolve every finding before the merge: fix it, or answer it by number in a pull request comment with the reason it stays. The next review reads the answer. Turn a mistake that could come back into a test, a lint rule, or a clearer instruction.

While you push often, keep the pull request a draft to save model usage. The review starts when you mark it ready.

### Page speed audit

`.github/workflows/page-speed.yml` checks how fast the pages of the live app load. An ordinary step collects a Lighthouse report. The agent reads it, looks for issues about the same problem, files a separate issue for each new finding, and records the conclusion of every run in the log issue.

| Setting | Value |
| --- | --- |
| Events | `schedule` with the cron expression `17 3 * * *`, once a day at 03:17 UTC, and `workflow_dispatch` for a manual run. Both run the file from `main`. |
| App | The live app at [call-calendar-sd42.onrender.com](https://call-calendar-sd42.onrender.com): `/`, `/booking`, and `/owner`. The step first calls `/api/health` until Render wakes the app, so the start-up time does not count. |
| Report | Lighthouse 13.7.0, locked in `.github/lighthouse/package-lock.json`. The performance category on a mobile device with simulated throttling. Each page runs three times, and the run with the median score is kept. |
| Candidates | `.github/lighthouse/summarize.jq` turns the reports into `summary.json`. A candidate is a metric outside Lighthouse's "good" range, or an insight or diagnostic that would save at least 300 ms of LCP or FCP, 100 ms of TBT or INP, 0.05 of CLS, or 100 KiB. Smaller results are minor and only go into the log. |
| Instructions | In the request to `claude --print`, in the **Run the audit agent** step |
| Agent access | Reading the repository and the report, writing drafts to the report's `drafts/` folder, and four shell commands: `gh issue list`, `gh issue view`, `gh issue create`, and `gh issue comment`. `.github/claude/audit-settings.json` allows them and denies the rest. |
| Job permissions | `contents: read` and `issues: write`. The agent's commands use `GITHUB_TOKEN`, passed as `GH_TOKEN`. The audit changes no code and opens no pull requests, so it gets no `AGENT_GITHUB_TOKEN`. |
| Time limits | 30 minutes for the job, 15 minutes for the agent step, which stops the model after 13 |
| Parallel runs | One audit at a time, through `concurrency: page-speed-audit`, so two runs cannot both miss each other's issue. A manual run during the scheduled one waits. |
| Evidence | The `page-speed-audit-<run>-<attempt>` artifact, kept for 90 days: `summary.json`, `run.json` with the app and the commit, `reports/` with the JSON and HTML report of each page, and `runs/` with the JSON of every run. `page-speed-agent-<run>-<attempt>` keeps the agent's request, answer, and drafts. |

#### What the agent does

1. It takes findings only from the candidates. Candidates with one cause, such as an oversized image and a slow LCP, form one finding.
2. It looks for an issue about the same problem: by the marker `<!-- page-speed-audit keys=... -->` in issues labelled `page-speed`, and by title, for issues that a person filed by hand.
   - An open issue gets a comment only with new information: a value at least 20% worse, a new page, or a different cause. Otherwise the agent leaves it unchanged.
   - An issue closed as completed means the problem came back, so the agent files a new issue that links the old one.
   - An issue closed as not planned stays as it is.
3. A new issue describes the problem with its values, proposes an action, and links the report: the app, the commit of `main`, the Lighthouse settings, the run, and the artifact. It gets the labels `page-speed` and `needs-triage`.
4. It posts one comment in the **Page speed audit log** issue, labelled `page-speed-log`: the app, a table of scores and metrics for each page, the conclusion, and the run link. When nothing reaches the thresholds, the conclusion says so. The values stay in the comment after the artifact expires.

The agent publishes by itself, so the **Check the published result** step confirms what it did. The run fails when the log has no comment or several comments for this run, when a comment with the run link is on an issue that the agent did not report, when the agent reports a finding without candidates or a finding without its issue, when a new issue lacks its labels or marker, or when two open `page-speed` issues share a key. A failed run leaves a comment in the log.

#### A finding is an incoming request

Issues created with `GITHUB_TOKEN` start no workflow, so automatic triage skips them, and `needs-triage` marks them for a person. The person decides whether the finding is worth the work. If it is, the usual chain follows: a spec, then tickets. The agent never starts an implementation. A pull request for a finding is an optional next step that this workflow does not take. If you add it, give the pull request its own job with `AGENT_GITHUB_TOKEN`, as in `claude.yml`, and check open pull requests for the same issue first.

#### Training report

The live app may have nothing to report. To show how an issue is filed, run the audit with the training report:

```sh
gh workflow run page-speed.yml --ref main -f report=training
```

The step then skips Lighthouse and uses `.github/lighthouse/training-report.json`, a hand-written report with one prepared finding: an image that Call Calendar does not have. Its notice and every issue from it say that it is a training example and not a confirmed defect. The title starts with `[Training]`, the issue gets the `training` label, and its keys start with `training/`, so a training issue never matches a real finding.

#### Run it and read the results

```sh
gh workflow run page-speed.yml --ref main
gh run list --workflow page-speed.yml --limit 3
gh run view <run-id> --log
gh run download <run-id> --dir page-speed-<run-id>
```

The job summary shows the table, the candidates, the conclusion, and links to the issues. The workflow writes reports to the runner's temporary directory, outside the checkout. `.gitignore` lists `page-speed-*/`, so a downloaded report stays out of commits.

#### If the schedule does not start

- **Main branch:** GitHub runs schedules only from the default branch. Check that `.github/workflows/page-speed.yml` is on `main`.
- **Enabled workflow:** `gh workflow list --all` shows **Page speed audit** as `active`. Turn it on with `gh workflow enable page-speed.yml`. GitHub turns off schedules in a public repository after 60 days without activity.
- **Cron:** five fields in UTC. GitHub can delay a scheduled run, or drop it under heavy load.
- **GitHub Actions:** Actions must be allowed under **Settings → Actions**, and [githubstatus.com](https://www.githubstatus.com) should show no incident.

A successful manual run checks the same steps without waiting for the schedule.

#### Results of the first runs

All runs started manually from `main` on 2026-12-21. Each one has a comment in the log issue [#28](https://github.com/AndreyRyab/ai-for-developers-project-387/issues/28), and the reports are in the artifacts of the runs.

| Run | Report | Result | Agent |
| --- | --- | --- | --- |
| [50899920304](https://github.com/AndreyRyab/ai-for-developers-project-387/actions/runs/50899920304) | live, commit `169c11d` | **Failed.** The agent found a layout shift (CLS 0.779 on `/owner`, 0.161 on `/booking`) but could not write its drafts and published nothing. **Check the published result** caught the missing log comment. Fixed in [#29](https://github.com/AndreyRyab/ai-for-developers-project-387/pull/29). | 11 turns, 28 s |
| [50902079491](https://github.com/AndreyRyab/ai-for-developers-project-387/actions/runs/50902079491) | live, commit `807cd3a` | Scores 99, 94, and 99 for `/`, `/booking`, and `/owner`. Two new issues: [#30](https://github.com/AndreyRyab/ai-for-developers-project-387/issues/30), a slow document response on `/` (651 ms), and [#31](https://github.com/AndreyRyab/ai-for-developers-project-387/issues/31), Total Blocking Time of 280 ms on `/booking`. | 18 turns, 41 s |
| [50902784423](https://github.com/AndreyRyab/ai-for-developers-project-387/actions/runs/50902784423) | training | The training issue [#32](https://github.com/AndreyRyab/ai-for-developers-project-387/issues/32), with the `training` label and notice. The agent merged the three candidates (image, LCP, Speed Index) into one finding with the image as the cause. | 9 turns, 26 s |
| [50903048937](https://github.com/AndreyRyab/ai-for-developers-project-387/actions/runs/50903048937) | training, repeated | **No duplicate.** The agent matched #32 by its marker, found the same values, and neither created an issue nor commented on #32. Only the log got this run's conclusion. | 4 turns, 12 s |

The findings in #30 and #31 wait for a person's decision. They are not confirmed defects yet.

#### What I learned about the agent

- **Live results vary between runs.** The first live run showed a large layout shift and no blocking time. About ten minutes later the same pages had no layout shift, 280 ms of blocking time, and a slow document response. Keeping the median of three runs does not remove this, and the free Render plan adds its own latency. A finding is therefore a request to look closer, and the person who triages it should compare it with the log. A finding that has to appear in two runs in a row before it becomes an issue would cut the noise. That is the next change to consider.
- **The agent stayed inside its inputs.** It filed only candidates, kept minor results in the log, and grouped candidates with one cause. In #30 it said itself that one observation cannot tell a cold start from a slow server.
- **Its proposed actions are hypotheses.** For #31 it suggests splitting the bundle by page and loading the booking dialog later. That is plausible, but the agent cannot run the app, so a person should confirm the cause first.
- **Check what the agent did, not what it says.** In the failed run the agent answered `new_finding` with no issues. Only the step that counts the log comments failed the run. Since then, the check also compares the answer with the issues.
- **Permissions need a real run.** Claude Code checks the Write tool against `Edit` rules, so a `Write(...)` rule next to a denied `Edit` silently blocked every draft. Lint and review passed, and only a run on `main` showed it. Testing the permissions locally with the pinned CLI first would have saved one round trip.
- **Deduplication works because of the marker.** The key in the issue body is stable, so the repeated run found its issue without guessing from the title.
- **Cost:** one audit takes 1–3 minutes on the runner, and the agent needs 12–41 seconds of model time.

### Tokens and permissions

Add these Actions repository secrets under **Settings → Secrets and variables → Actions**.

| Secret | Purpose |
| --- | --- |
| `CLAUDE_CODE_OAUTH_TOKEN` | Pays for the model from a Claude subscription. Create it with `claude setup-token` and replace it within a year. |
| `AGENT_GITHUB_TOKEN` | Pushes branches and opens pull requests. Use a fine-grained token restricted to this repository, with read and write access to **Contents** and **Pull requests** only. |

The `agent` and `publish` jobs in `claude.yml` give `GITHUB_TOKEN` `contents: read`, `issues: write`, and `pull-requests: write`. The `agent` job also has `actions: read` for the run limit, and `report` has only the two write permissions. Comments and issues use this token. The agent leaves its changes as a patch, and the separate `publish` job applies the patch on a fresh runner. `AGENT_GITHUB_TOKEN` exists only in that job, so the agent and the code it runs never see it. The page speed audit gets `contents: read` and `issues: write`, and no `AGENT_GITHUB_TOKEN`.

`.github/claude/settings.json` applies only on the runner. It limits file tools to the repository, allows a fixed list of shell commands, and denies the rest. Shell commands run in a sandbox that hides the runner's home directory, except for the tools mise installed. Programs that an allowed command starts, such as tests, can read the job's `GITHUB_TOKEN`, which expires with the job, but not the Claude token.

### Differences from OpenCode

The course describes OpenCode CLI. This project uses Claude Code for the same scenarios:

| OpenCode | This repository |
| --- | --- |
| `opencode run` | `claude --print` |
| `OPENCODE_API_KEY` | `CLAUDE_CODE_OAUTH_TOKEN` |
| `external_directory` in `opencode.json` | `blockReadsOutsideWorkingDirectories` and `blockWritesOutsideWorkingDirectories` in `.github/claude/settings.json` |
| `permission` rules in `OPENCODE_CONFIG_CONTENT` for the review | `.github/claude/review-settings.json`, passed with `--settings` |
| `/oc`, `/opencode` | `/oc`, `/claude` |

The runner gets its skills from `.claude/skills/`. They are copied from [mattpocock/skills](https://github.com/mattpocock/skills) at the commit recorded in `skills-lock.json`.

## Run with Docker

The image contains the API and the built web app, and it needs no database or other services. From the repository root, run:

```bash
docker build -t call-calendar .
docker run --rm -e PORT=8080 -p 8080:8080 call-calendar
```

Open <http://localhost:8080>.

| Variable | Default in the image | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | The port the app listens on. |
| `CALENDAR_TIME_ZONE` | `Europe/Belgrade` | The calendar's IANA time zone. |
| `HOST` | `0.0.0.0` | The address the app listens on. |

## Deployment

Render builds the `Dockerfile` using the settings in `render.yaml`. It deploys each push to `main` after the CI checks pass. To deploy your own copy, choose **New → Blueprint** in the [Render Dashboard](https://dashboard.render.com) and select your fork.

### Render MCP server

`.mcp.json` connects Claude Code to [Render's MCP server](https://render.com/docs/mcp-server), so you can ask about deploys and logs. Sign-in uses OAuth, and the file contains no key.

1. Run `claude` in the repository and approve the `render` server.
2. Enter `/mcp`, select `render`, and sign in to Render in your browser.

The server can change environment variables and trigger deploys, so review each action before approving it. Keep API keys and tokens out of `.mcp.json`.

## Planned booking scenarios

### Scenario 1 — The owner creates a meeting type

1. From the main page, choose **Go as a calendar owner**, then click **Create a new meeting type**. A dialog opens.
2. Enter the title, description, and duration, then click **Create**.
3. The new meeting type appears in the list of meeting types.

### Scenario 2 — A visitor books a slot

1. Choose **Go as a visitor**. Once the calendar has a time zone, the page shows slots for **Short session**, grouped by date. Choose another meeting type to see the times that fit its duration.
2. Choose a slot. The dialog shows the meeting type, date, start and end times, and calendar time zone.
3. Enter a title and description, then confirm. If the start time has passed or another visitor booked an overlapping interval, choose a new slot. The form keeps your text.
4. After confirmation, the page stays on the selected date and meeting type. The confirmation shows the booked date, time range, and time zone. Other visitors see the interval as **Occupied**. Your title and description stay private.

See the [visitor workflow specification](https://github.com/AndreyRyab/ai-for-developers-project-386/issues/16) for the full booking and availability rules.

<!-- Add examples of how to run the service and an asciinema recording for prospective employers to review. -->

---

<details>
<summary>Hexlet automated tests</summary>

The tests run on each commit through `.github/workflows/hexlet-check.yml`. Keep the workflow file and preserve both its name and the repository name.

</details>

## About Hexlet

[Hexlet](https://ru.hexlet.io/) is a programming school that offers courses with hands-on practice, mentor support, and real projects that students can include on their résumés. This repository is one of those projects.
