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
