# Decisions made during the run

Yusuf approved the plan on 24 Dec 2026 and asked for no further questions. Each choice and its reason is recorded here.

| # | Choice | Reason |
|---|---|---|
| 1 | Task 3 PDFs are committed. | Both are under 10 MB, which was the limit Yusuf set. |
| 2 | AG1 and AG2 start after D1 and D2 pass the audit. | Their content depends on audited facts. |
| 3 | Family and money messages still go to the AI after de-identification. Health and mental-health messages do not. | Health is a special category in KVKK Art. 6 and GDPR Art. 9; family and money are not listed. S1 checks the law text. |
| 4 | Unit tests use `node:test` with the installed `tsx`. | No new dependency. |
