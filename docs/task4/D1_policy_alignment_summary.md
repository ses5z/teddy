# TEDDY: Policy Alignment Summary (Task 4)

**Team:** Duru İçli, Yusuf Cem Yılmaz, Sudenaz Kılıç, Beril Ak. TED University (TEDU), 24 December 2026

TEDDY is a student-built prototype of an AI study assistant, not an official TEDU product. We checked it against TEDU policy, Turkish data protection law and international frameworks. We changed it where the gap could be closed in code. It is not ready for a pilot with real students. It has no TEDU approval, and we do not claim full legal compliance.

## Policies consulted

| Member | Framework and sources |
|---|---|
| Yusuf Cem Yılmaz | TEDU Generative AI Policy KYS-PL-02 (13.02.2025); AI Committee Directive KYS-YN-48 |
| Duru İçli | Academic integrity: TEDU principles page, KYS-YN-34, Code of Ethical Conduct KYS-PL-01 |
| Sudenaz Kılıç | KVKK (Law 6698); Board decision 2019/10; KVKK Generative AI Guide (Pub. 113); TEDU clarification text and IT Resources Directive |
| Beril Ak | GDPR; EU AI Act (amended by Regulation 2026/1744); UNESCO guidance (2023); WCAG 2.2 |

The GDPR reaches non-EU controllers mainly through Art. 3(2), and the AI Act has its own territorial test (Art. 2(1)). We use both as design benchmarks. AI Act Art. 50 transparency duties have applied since 2 August 2026. Its Annex III point 3 (education) high-risk duties apply from 2 December 2027. TEDDY does not grade; any assessment feature needs a new classification.

## Compliance

"Before" means the Task 3 version.

| Requirement | Source (clause) | Status before | Change made | Evidence |
|---|---|---|---|---|
| Transparency | PL-02 1.2; KVKK Art. 10; AI Act Art. 50(1) | Partial: consent screen and privacy page; answers unlabelled; page wrongly said Moodle data is shared with no one | AI answers labelled with model; prepared answers marked; About screen; privacy text corrected; policy 1.1 asks consent again | `/about`; `OriginLabel.tsx`; `/privacy` |
| Academic integrity | PL-02 4.2; KYS-PL-01, Academic Integrity; KYS-YN-34 | Partial: prompt rule and Study Mode word list only | Check before the AI call redirects graded-work requests to hints and cites TEDU principles; first-launch agreement to usage guidelines | `integrity.ts`; `ConsentScreen.tsx` |
| Privacy, special data, transfer abroad | KVKK Arts. 4, 6, 9, 12; GDPR Arts. 5, 9, 25; PL-02 3.1 | Partial: consent, 30-day chats, 90-day pseudonymous logs, masking, export and delete. Health messages could reach the AI provider; Study Mode skipped consent | Detected health messages get a fixed care reply, not sent or stored; Study Mode asks consent and de-identifies; names with grades not saved; signatures removed. Transfer contract still missing | `aiService.ts`; `sensitive.ts`; `signature.ts`; `thirdParty.ts` |
| Inclusivity and accessibility | PL-02 1.3, 4.4 (bias); WCAG 2.2 SC 1.4.3, 3.1.1, 4.1.2 | Partial: Turkish and English, high-contrast theme, ARIA labels | Read-aloud button using on-device voices. No formal WCAG or bias audit yet | `ReadAloudButton.tsx`; Settings |
| Human oversight and governance | PL-02 2.2, 7; KYS-YN-48 6(a), 6(d) | Partial: report button, instructors see totals only | AI Committee named as intended governance body, not as approval; contact and limits shown | `/about` |

Detection uses keywords and patterns, so it will miss some messages. Family and money messages still reach the AI after de-identification: KVKK Art. 6(1) does not list them as special categories.

## Gaps to close before a pilot

| Gap | Why it is required |
|---|---|
| AI provider contract and lawful transfer (adequacy or safeguard such as the KVKK standard contract, notified in 5 business days) | KVKK Art. 9; GDPR Arts. 28, 44-46 |
| Confirmed data controller and legal basis in the privacy notice (for the prototype, the team answers requests) | KVKK Arts. 5, 10; GDPR Arts. 6, 13 |
| Encryption at rest, approved servers, logged admin access | KVKK Art. 12; GDPR Art. 32 |
| TEDU single sign-on (our design choice to meet security duties) | KVKK Art. 12; GDPR Art. 32 |
| IT approval for Moodle tokens and for sending course content outside TEDU (our reading) | IT Resources Directive Arts. 11, 15 |
| Access control on course totals; hiding small counts that could identify a student | KVKK Art. 12; the Art. 28(1)(b) statistics exemption covers only anonymised data |
| Breach procedure, 72 hours to the authority | KVKK Art. 12(5), decision 2019/10; GDPR Art. 33 |
| Data protection impact assessment | GDPR Art. 35; good practice in KVKK Pub. 113 |
| Pilot evaluation, accessibility testing and AI Committee review (our reading) | PL-02 1.3, 2.2; KYS-YN-48 6(d) |

## Sources

Clauses, links and check dates are in `sources.md`. "PL-02" means KYS-PL-02; we cite its Turkish text because the English file is marked draft. UNESCO was checked through its official summary page only. We could not check whether the LMS holds a newer AI policy.

## Reflection

Aligning TEDDY with TEDU rules, KVKK, GDPR, the EU AI Act and WCAG made our prototype fairer, safer and more effective. We found that health messages could reach the AI provider, so we added a server check that gives a prepared reply and neither sends nor saves them. Stopping graded-work requests before the AI call keeps the work with the student, and labels on new answers show who wrote them. We learned that instructions in a prompt are not enough: a rule that matters needs its own check and its own test. Some duties cannot be closed in code. A provider contract, single sign-on, encryption at rest and an accessibility audit must come before any pilot.
