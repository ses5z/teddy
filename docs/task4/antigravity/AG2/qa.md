# Q&A Preparation: TEDDY Task 4

## 1. What if the policy or regulations change, how does TEDDY adapt?

KYS-PL-02 clause 8 states that the policy is reviewed periodically as technology and law change. In TEDDY, the policy text has a version number, now 1.1, so any update asks every user to agree again. Our rules sit in small separate modules with automated tests, and the About screen lists all sources.

Source: KYS-PL-02 clause 8; `ConsentScreen.tsx`; `integrity.ts`; `sensitive.ts`; `signature.ts`; `/about`.

## 2. How do you ensure students follow the guidelines?

Honestly, software cannot force compliance. We combine several layers: students agree to do and don't rules at first launch, a pre-AI check blocks graded-work requests, prompt rules act as a second layer, and reminders cite official sources. Ultimately, course instructors set syllabus rules, and violations carry the same sanctions as other resources.

Source: `ConsentScreen.tsx`; `integrity.ts`; KYS-PL-02 clauses 4.2 and 7; KYS-YN-34; TEDU Principles of Academic Integrity.

## 3. Is it legal to send student questions to an AI provider abroad?

Not yet for a real pilot. Under KVKK Article 9 and GDPR Articles 28 and 44 to 46, transfers abroad need a legal basis and safeguards such as a standard contract. In code, we reduce data by removing personal details, instructor signatures, and blocking health messages, but no provider contract exists yet.

Source: KVKK Article 9; GDPR Articles 28 and 44-46; KYS-PL-02 clause 3.1; `deidentify.ts`; `signature.ts`.

## 4. Can students get around the integrity or health filter?

Yes, they can. Both checks rely on keyword and pattern matching, so different phrasing can bypass them, or a harmless course question such as "What is anxiety disorder?" can be stopped by mistake. Prompt rules serve as a second layer, and instructors remain responsible for course-level enforcement.

Source: `integrity.ts`; `sensitive.ts`; `input/D2_prototype_changes.md` (Known limits).

## 5. Do course instructors see what their students ask TEDDY?

No. Instructors never see individual student questions; they only see total question counts per course. Detected health and mental-health messages are never stored at all. Students can also use TEDDY without saving history, or download and delete their stored data in Settings under Privacy. Access control on course totals is still open before a pilot.

Source: `input/D1_policy_alignment_summary.md`; `input/D2_prototype_changes.md`; KVKK Article 12; Settings > Privacy; `/course-stats`.

## 6. Has TEDU approved TEDDY, and when can it start a pilot?

No. TEDDY is a student project by Group 1 and has no TEDU approval. Before any pilot, TEDU must confirm the data controller, sign an AI provider contract, add single sign-on, encryption at rest, and access control, complete an impact assessment, and pass review by the TEDU AI Committee.

Source: KYS-PL-02 clauses 2.1-2.2; KYS-YN-48 Article 6(1)(d) (our reading); KVKK Articles 9 and 12; GDPR Article 35; `/about`.
