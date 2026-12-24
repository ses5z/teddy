# Task 4 plan: Policy Alignment and Ethical Compliance

Status: version 2. Approved by Yusuf on 24 Dec 2026. Choices made during the run are in DECISIONS.md.
Branch: `task4/policy-alignment` (cut from `main` at `d3d2040`). No merge, no push without Yusuf's yes.

## Task 3 inputs

Both files were in the project root and are now in `docs/task4/inputs/`. Both were read in full. They are under 10 MB, so they are committed.

| File | Size | Used for |
|---|---|---|
| `TEDDY – Task 3_ Data Privacy and Ethics by Design.pdf` (report, 7 pages) | 0.4 MB | D2: data inventory, five risks, six features, consent flowchart, mock-ups. D3: "Using TEDDY ethically" and the policy draft. |
| `TEDDY Task 3 – Privacy & Ethics by Design.pdf` (deck, 8 slides) | 1.5 MB | D4 style: 16:9, navy title and closing slides, gold accent, light content slides, geometric bold headings, sans-serif body, small capital section label. |

Task 3 statements that the code or design does not meet. D1 and D2 must state each one openly, as fixed or as a pre-pilot requirement:

| Task 3 says | Actual state | Handling |
|---|---|---|
| Data is encrypted at rest on university-approved servers; two logged admins | Local JSON file with owner-only file permissions; no admin roles | Pre-pilot requirement |
| Login with TEDU SSO | Random browser ID | Pre-pilot requirement |
| File uploads, deleted at the end of the session | Not in the code | Described as planned, not as existing |
| The provider may not store or train on the data | No contract exists | Pre-pilot requirement |
| Questions with another student's name and grades are not saved | No detection of third-party names; the message can be saved | S2 checks if a simple grade-plus-name rule is reliable; if not, documented as a limit |
| Feedback is kept for 1 year | Code deletes it after 90 days | Documents follow the code, which is stricter |
| Flowchart: a sensitive message goes "Answer, do not log", then "Show answer", then "History on?", then "Store for 30 days" | The drawn path lets a sensitive message reach storage. The code does not store it. | The updated D2 flowchart ends the sensitive path before the history decision |
| Flowchart: "Use with history off" skips the consent record | The code records this choice too | Corrected in the updated flowchart |

## Code check (read on 24 Dec 2026)

| # | Finding | Evidence | Action |
|---|---|---|---|
| 1 | Confirmed. In live mode a mental-health or health message goes to the AI provider. The fixed care reply covers only `mental` in demo mode. | `server/src/services/ai/aiService.ts` (`chat`) | S2 (a) |
| 2 | New. Study Mode sends the raw question to the AI: no consent check, no de-identification, no sensitive check. | `server/src/routes/study.ts` (`/start`) | S2 (a) |
| 3 | New. The privacy page says Moodle data is "not shared with anyone", but course content and announcements are sent to the AI provider in live mode. | `client/src/screens/PrivacyPolicy.tsx`, `server/src/services/ai/context.ts`, `courseContext.ts` | S2 corrects the text, policy version goes to 1.1, students are asked again |
| 4 | Signature text reaches the AI on two paths: importance classifier and chat context. | `importance/classifier.ts`, `ai/courseContext.ts` | S2 (f), both paths |
| 5 | Integrity rule exists only as a prompt instruction and a Study Mode word list. No check before the AI call. | `ai/prompts.ts`, `routes/study.ts` | S2 (b) |
| 6 | `/course-stats` has no access control. The server listens on 127.0.0.1 only. | `routes/privacy.ts`, `index.ts` | Document as a pre-pilot requirement |
| 7 | No text-to-speech. Turkish and English, contrast themes and ARIA labels exist. | `client/src` | S2 (g) |
| 8 | No test runner and no lint script. Typecheck passes. | `package.json` | Tests with `node:test` through the installed `tsx`; no new dependency. Lint is reported as not available. |
| 9 | Provider contract, Moodle token approval and SSO are missing. | organisational | D1 lists them as pre-pilot requirements |

## Owners and files

| Owner | Writes only | Output |
|---|---|---|
| Orchestrator (Opus 5.6) | `docs/task4/PLAN.md`, `handoff/`, `final/`, reflection in D1, commits | Plan, audits, final package |
| S1 Policy & Law (Sonnet 5.6) | `docs/task4/D1_policy_alignment_summary.md`, `docs/task4/sources.md` | D1 and a log of each source actually opened |
| S2 Product & Code (Sonnet 5.6) | `client/`, `server/`, `shared/`, `package.json`, `docs/task4/D2/`, `docs/task4/D2_prototype_changes.md` | Code, tests, wireframes, flowcharts, D2 |
| AG1 Docs & Guide (Antigravity CLI) | `docs/task4/antigravity/AG1/` | D3 draft, reflection draft |
| AG2 Presentation (Antigravity CLI) | `docs/task4/antigravity/AG2/` | Deck, script, demo plan, Q&A |
| Auditor (Haiku 5.5) | `docs/task4/audit/` | PASS/FAIL findings, confirmed or rejected by the orchestrator |

## S2 scope

- (a) Health and mental-health messages get a fixed care reply. No AI call, in chat and Study Mode. Study Mode also gets the consent check and de-identification.
- (b) Integrity check before the AI call. It redirects to hints and cites TEDU's academic integrity principles.
- (c) "AI-generated" label with the model that actually answered. Prepared answers are labelled as prepared, not as AI.
- (d) About TEDDY screen.
- (e) First-launch policy banner tied to the existing consent.
- (f) Signature removal before the AI call.
- (g) Read-aloud button on answers, using on-device voices only. The assignment lists text-to-speech; the original S2 list did not.
- Unit tests for (a), (b), (f). ISO 5807 flowcharts for (a) and (b). Wireframes for (d) and (e).

Default decision: family and money messages still reach the AI after de-identification, because KVKK Art. 6 does not list them as special categories. S1 verifies this against the law text.

## Antigravity CLI

Read from `agy --help` (version 1.6.1) and tested on 24 Dec 2026 with two parallel runs in a scratch folder. Both wrote inside their own folder, and a write outside it was denied.

Each agent runs from its own folder, so that folder is its only writable workspace:

    cd docs/task4/antigravity/AG1
    agy -p "$(cat ../../handoff/AG1.md)" --model gemini-4-hydrogen-high --mode accept-edits --output-format text --log-file ../AG1.cli.log </dev/null >../AG1.log 2>&1

- There is no working-directory flag; the start folder sets it. `--add-dir` and `--dangerously-skip-permissions` are not used.
- Shell commands and writes outside the folder are denied. A denied call can end with exit code 0 and no output, so success means that the expected files exist, not the exit code.
- The agents cannot run builds. AG2 writes the deck source; the orchestrator reads it, runs it and checks the result.
- All facts an agent needs are inside its handoff file or copied into its folder as read-only input.
- If a run fails twice, the orchestrator stops and tells Yusuf in Turkish.

## Auditor

- Haiku 5.5 through the Agent tool. It never edits deliverables. It writes PASS/FAIL lines with file and reason to `docs/task4/audit/<agent>-<n>.md`.
- It checks each handoff (S1, S2, AG1, AG2) against the acceptance checks below.
- The orchestrator confirms or rejects every finding before acting, then runs its own Phase 3 audit.
- After 2 confirmed auditor mistakes (false FAIL or missed real error), a fresh Haiku 5.5 auditor replaces it and gets `docs/task4/audit/LESSONS.md`.

## Order

1. Yusuf approves this plan. Commit the plan and the Task 3 inputs.
2. S1 and S2 work in parallel on separate files.
3. Auditor checks S1 and S2. Orchestrator confirms findings, fixes, commits.
4. Orchestrator writes `handoff/AG1.md` and `handoff/AG2.md` with the audited facts. Reason: AG1 and AG2 must not contradict D1 or D2, so they start after step 3.
5. Orchestrator starts AG1 and AG2 in parallel through the CLI.
6. Auditor checks AG1 and AG2. Orchestrator confirms findings and fixes.
7. Orchestrator runs the Phase 3 audit, adds the reflection to D1, exports D1 and D3 to PDF and the deck to PPTX and PDF, and reports in Turkish.

The teacher dashboard is optional. It starts only after D1 to D4 are done.

## Acceptance checks

- Every agent's output stays in its own folder or files.
- Nothing contradicts D1.
- Every citation has a clause or article and a source that was opened. Anything else is marked unverified or removed.
- D1 is 1-2 pages. D3 is one A4 page. The script is 900-1000 words, about 7 minutes, with a time per slide.
- Flowcharts use ISO 5807 symbols and labelled Yes/No branches.
- Typecheck, build and unit tests pass.
- The demo works in demo mode, without an API key.
