# D2: Prototype changes for policy alignment

TEDDY is a student course project, not an official TEDU service. It has no TEDU approval. This document lists what changed in the prototype after Task 3, which requirement each change serves, and what is still missing. Screenshots were taken in demo mode, without an AI key or a Moodle connection, so their answers are labelled as prepared.

## Compliance with Policies

| Requirement | How it is addressed | File or screen |
|---|---|---|
| Transparency (KYS-PL-02 1.2) | Origin label on every new answer; About screen; corrected privacy text | `OriginLabel.tsx`, `/about`, `/privacy` |
| Accessible, human-centred (KYS-PL-02 1.3) | Keyboard and screen-reader support, targets of at least 44 px, Turkish and English, read-aloud | `ConsentScreen.tsx`, `ReadAloudButton.tsx` |
| KVKK and GDPR (KYS-PL-02 3.1) | Consent before chat and Study Mode, de-identification, deletion and export (from Task 3) | `routes/ai.ts`, `routes/study.ts`, Settings |
| Special categories (KVKK Art. 6; GDPR Art. 9) | Detected health and mental-health messages get a fixed reply, are not sent to an AI and are not stored | `aiService.ts`, `fixedReplies.ts` |
| Transfer abroad (KVKK Art. 9) | Less data is sent (signatures and contact details removed). The legal basis for a transfer is still missing | `signature.ts`, `deidentify.ts` |
| Course AI rules and integrity (KYS-PL-02 4.2; KYS-YN-34, first-degree violations) | Graded-work check before the AI call; usage guidelines agreed at first launch | `integrity.ts`, `ConsentScreen.tsx` |
| Committee oversight (KYS-PL-02 2.1-2.2, 7; KYS-YN-48 Art. 6(1)(a), (d)) | About screen names the TEDU AI Committee as the body a pilot would go to. No approval is claimed | `/about` |

## 1. Health and mental-health messages

**What changed.** Both kinds of message get a fixed care reply in chat and Study Mode, in live and demo mode. The server decides before any provider is called. The mental-health reply names the Student Development and Psychological Counseling Center (room A122, weekdays 09:00-18:00), links its application page and gives 112. The health reply gives no diagnosis and points to the TEDU Health Unit, Student Affairs or the instructor, and 112. Study Mode now also requires consent and de-identifies the question.

**Requirement and enforcement.** KVKK Art. 6 and GDPR Art. 9: the message does not leave the server and its text is not stored. A test with a spy AI client records zero calls for these messages and one call for a normal question.

![Health reply in chat](D2/screenshots/chat-health.png)

![Health flowchart](D2/flowchart-health.png)

## 2. Academic-integrity check

**What changed.** A rule-based function looks for a request to write or solve graded work, in Turkish and English. It checks the whole message: the graded work and the order may stand in different clauses, as in "I need an essay about climate change, write it". A phrase such as "full solution" is enough alone. Questions such as "Explain how to structure an essay" pass. In chat, TEDDY refuses with a prepared text, links TEDU's [Principles of Academic Integrity](https://student.tedu.edu.tr/en/principles-academic-integrity) and offers Study Mode. In Study Mode no hints are produced for such a request: the student is asked to name the concept or problem. This is the simpler and safer of the two options considered. The prompt rules remain as a second layer.

**Requirement and enforcement.** The integrity page states: "Any type of academic dishonesty (during exams or on assignments, projects, etc.) is not tolerated". Neither that page nor KYS-YN-34 mentions AI or uses clause numbers. The AI rule is KYS-PL-02 4.2: instructors set the rules for each course in the syllabus, and use where it is not permitted is an integrity violation. The reply cites both.

![Refusal in chat](D2/screenshots/chat-integrity.png)

![Reminder in Study Mode](D2/screenshots/study-integrity.png)

![Integrity flowchart](D2/flowchart-integrity.png)

Pseudocode for both checks, as implemented:

```
on question (chat or Study Mode):
    if no consent for policy 1.1: reply consent_required
    category = sensitive_category(question)        # keywords
    clean = deidentify(question, student name, third-party name)
    if category is mental or health:
        reply fixed care text                      # no AI call, text not stored
    else if integrity_risk(clean):
        chat: reply refusal + rule link + Study Mode button
        study: reply reminder, ask for the concept  # no AI call
    else:
        answer = AI model, or prepared answer (demo mode, small talk, outage)
        label answer with the model that wrote it, or "prepared"
    chat only: store clean exchange if history is on and it is not
        care, family, money or another person's grade
```

## 3. Origin label and read-aloud

**What changed.** An answer written by a model shows "AI-generated" with the model that answered, including a fallback model. All other answers show "Prepared answer, not AI-generated". Messages stored before this change show no label. A read-aloud button uses only voices that run on the device and is hidden when there is none.

**Requirement and enforcement.** Transparency (KYS-PL-02 1.2) and accessibility (1.3). The label is set by the server from the provider response, not by the model's text.

![Origin label](D2/screenshots/chat-label.png)

## 4. About TEDDY

**What changed.** A new `/about` screen says what TEDDY is, that it is an AI and can be wrong, the active mode and model, data sources, limits, how to report, whom to contact, governance and the rules used. It and `/privacy` can be read before agreeing and without a profile.

**Requirement and enforcement.** KYS-PL-02 1.2. It states that there is no approval and that the data controller role is not confirmed.

![About wireframe](D2/wireframe-about.png)

![About screen](D2/screenshots/about.png)

## 5. First-launch consent and usage guidelines

**What changed.** One step, shown at first launch, holds the data points, short do and don't rules and the two choices, "Agree and continue" and "Use without history". Either choice records the guidelines version and time with the consent record. Policy version 1.1 asks earlier users again. Nothing is stored on the server before a choice.

**Requirement and enforcement.** KYS-PL-02 4.2 and 3.1. The server rejects a consent request without the guidelines agreement, and rejects chat and Study Mode questions without current consent.

![Banner wireframe](D2/wireframe-banner.png)

![First-launch screen](D2/screenshots/banner.png)

## 6. Less personal data to the AI

**What changed.** Signature blocks, e-mail addresses and phone numbers are removed from announcements on both paths that reach the AI (importance classifier and chat context). The text students read is unchanged. A message with another person's name in a grade form ("Ahmet Yılmaz'ın notu", "John Smith got 45") has the name removed and is not stored. The privacy page no longer says Moodle data is shared with no one, and no longer names TEDU as data controller: for this prototype the project team (Group 1) answers requests.

**Requirement and enforcement.** Data minimisation under KVKK and GDPR (KYS-PL-02 3.1).

## Updates to the Task 1-3 design

- **Consent screen (Task 3).** It now also carries the usage guidelines and appears at first launch, not only before the first chat.
- **Flowchart (Task 3).** Two errors are corrected: a sensitive message no longer passes through "History on?", and "Use without history" also records the choice.
- **Data inventory (Task 3).** The consent record gains the guidelines version and time. Stored answers gain the model name and reply type. Feedback is deleted after 90 days, not 1 year. File uploads do not exist. The account is a random browser id, not a TEDU SSO id.
- **Study Mode (Tasks 1-2).** It now asks consent, de-identifies, and can return a notice in place of hints.

![Updated consent flowchart](D2/flowchart-consent-updated.png)

## Known limits

- All checks use keywords and patterns. They miss some wordings. A course question such as "What is anxiety disorder?" gets the care reply; this is accepted as the safe side.
- The third-party rule covers only a two-word capitalised name in a few grade forms. Other forms are sent to the AI and can be stored.
- The signature filter is cautious and can leave a signature in place.
- Course titles, material names and section summaries are not checked for signatures.
- No TEDU single sign-on; data is a local file without encryption at rest or admin roles; file uploads are not built.
- `/course-stats` has no access control. The server listens on the local machine only.
- No contract with an AI provider, and no confirmed data controller or legal basis.
- Read-aloud depends on the voices installed on the device. No formal accessibility audit was done.

## Test results (24 December 2026, 21 of 21 tests)

`npm test`: all tests pass, using a spy AI client, a local fake Moodle and a temporary data folder. `npm run typecheck` and `npm run build` pass. No lint script exists. A browser run in demo mode reported no page errors. Live mode with a real AI provider or real Moodle was not tested.
