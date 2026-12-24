# Decisions made during the run

Yusuf approved the plan on 24 Dec 2026 and asked for no further questions. Each choice and its reason is recorded here.

| # | Choice | Reason |
|---|---|---|
| 1 | Task 3 PDFs are committed. | Both are under 10 MB, which was the limit Yusuf set. |
| 2 | AG1 and AG2 start after D1 and D2 pass the audit. | Their content depends on audited facts. |
| 3 | Family and money messages still go to the AI after de-identification. Health and mental-health messages do not. | Health is a special category in KVKK Art. 6 and GDPR Art. 9; family and money are not listed. S1 checks the law text. |
| 4 | Unit tests use `node:test` with the installed `tsx`. | No new dependency. |
| 5 | Consent is required before an answer report is stored. | Audit S2, confirmed. The first-launch text promises that nothing is stored on the server before the choice. |
| 6 | More stress, sleep and illness words in the health check, and a link to the TEDU Health Unit. | The Task 3 mock-up message "I'm really stressed about my exams and can't sleep" was not recognised. Found in the orchestrator's review. |
| 7 | Audit S2, KYS-YN-34 without a clause: rejected. | The document has no clause numbers; `sources.md` says so. The section name was added. |
| 8 | Audit S2, flowchart note: rejected. | "Show answer" comes before that decision, so the path already shows an answer. |
| 9 | Audit S1, GDPR Art. 3(2) and KVKK Art. 28(1)(b): confirmed and corrected. | Art. 3(3) also exists; Art. 28(1)(b) is an exemption, not a duty. |
| 10 | Audit S1, columns of the gap table: rejected. | Only the compliance table needs before, change and evidence. |
| 11 | The auditor is replaced by a fresh one with `audit/LESSONS.md`. | Two false FAILs were confirmed (rows 7 and 10). |
| 12 | The deck is written once as HTML and converted to PDF and to an editable PPTX. | One source keeps both files equal. Antigravity cannot run commands in this mode. |
| 13 | A prompt rule lets TEDDY comment on a student's own draft without rewriting it. | The guidelines promise this help. |
| 14 | Audit AG1: repeated do/don't bullet confirmed and rewritten; "nothing is saved" now says "nothing about you". | The server creates a technical salt file at start, without user data. |
| 15 | Audit AG2: all six FAILs confirmed. Fixed in `D4/`; the raw agent output stays in `antigravity/AG2/`. | "Open Study Mode" opens the course list and does not carry the question over; "meets" was a compliance claim; the About screen lists main rules, not all sources. |
| 16 | The demo starts with empty key variables. | `server/.env` may hold keys, and then the screen would differ from the slides. A full rehearsal of the demo path passed in this mode. |
| 17 | The PPTX uses Arial; the PDF keeps Space Grotesk and Inter. | The Task 3 fonts are missing on most computers and PowerPoint would replace them. |
| 18 | The teacher dashboard was not built. | Optional in the plan. It needs access control first (gap in D1). |
| 19 | The integrity check reads the whole message; "solve this question" without a graded-work word or "for me" still passes. | Study Mode exists for such questions, so blocking them would stop normal use. Negated requests ("don't write my essay") also pass. |
| 20 | D4 was reworked for one speaker: 7 slides, about 5:40, live demo 70 seconds. | Yusuf presents alone and asked for 5-6 minutes. The research table, the full gap list and the test details stay in D1 and D2. |
| 21 | Slide 5 shows both demo screenshots and is a short recap when the demo works. | One slide serves as the backup without a slide to skip. |
| 22 | The course is shown as TEDU109. | It is the code in the README and on the About screen; the Task 3 files show no course. |
| 23 | No live demo. Slides 4-6 show prototype screenshots; this replaces the demo parts of rows 16, 20 and 21. | Yusuf's request. The deck has 8 slides and the talk is about 5:45. |
| 24 | `screenshots.mjs` also takes `chat-question.png`: the request is held until the picture is taken. | The reply comes too fast to show the student message alone. The reply is not changed. |
| 25 | Slide 3 is a flowchart of the message checks, built from editable PowerPoint shapes; the deck has 9 slides. | Yusuf's request. No separate source in `D2/` is needed. It has 14 shapes, because every requested step is shown. |
| 26 | The last row of the flowchart runs left to right. | Nine levels do not fit on one slide at 16 pt. ISO 5807 allows this direction. |
| 27 | No auditor run for the flowchart; the orchestrator checked symbols, Yes/No labels and font size. | Yusuf's decision. |
