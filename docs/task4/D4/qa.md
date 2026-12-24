# Q&A Preparation: TEDDY Task 4

## 1. What if the policy or regulations change, how does TEDDY adapt?

KYS-PL-02 clause 8 states that the policy is reviewed periodically as technology and law change. In TEDDY, the policy text has a version number, now 1.1, so any update asks every user to agree again. Our rules sit in small separate modules with automated tests, and the About screen lists the main rules, so users can see what changed.

Source: KYS-PL-02 clause 8; `ConsentScreen.tsx`; `integrity.ts`; `sensitive.ts`; `signature.ts`; `/about`.

## 2. How do you ensure students follow the guidelines?

Honestly, software cannot force compliance. We combine several layers: students agree to do and don't rules at first launch, a pre-AI check blocks graded-work requests, prompt rules act as a second layer, and reminders cite official sources. Ultimately, course instructors set syllabus rules, and misuse falls under the same academic integrity rules as any other resource.

Source: `ConsentScreen.tsx`; `integrity.ts`; KYS-PL-02 clauses 4.2 and 7; KYS-YN-34; TEDU Principles of Academic Integrity.

## 3. Is it legal to send student questions to an AI provider abroad?

Not yet for a real pilot. Under KVKK Article 9 and GDPR Articles 28 and 44 to 46, transfers abroad need a legal basis and safeguards such as a standard contract. In code, we reduce data by removing personal details, instructor signatures, and blocking health messages, but no provider contract exists yet.

Source: KVKK Article 9; GDPR Articles 28 and 44-46; KYS-PL-02 clause 3.1; `deidentify.ts`; `signature.ts`.

## 4. Can students get around the integrity or health filter?

Yes, they can. Both checks rely on keyword and pattern matching, so different phrasing can bypass them, or a harmless course question such as "What is anxiety disorder?" can be stopped by mistake. Prompt rules serve as a second layer. The filter is rule-based for the prototype; a model-based intent check is the next step.

Source: `integrity.ts`; `sensitive.ts`; `D2_prototype_changes.md` (Known limits).

## 5. Do course instructors see what their students ask TEDDY?

No. Instructors never see individual student questions; they only see total question counts per course. Detected health and mental-health messages are never stored at all. Students can also use TEDDY without saving history, or download and delete their stored data in Settings under Privacy. Access control on course totals is still open before a pilot.

Source: `D1_policy_alignment_summary.md`; `D2_prototype_changes.md`; KVKK Article 12; Settings > Privacy; `/course-stats`.

## 6. Has TEDU approved TEDDY, and when can it start a pilot?

No. TEDDY is a student project by Group 1 and has no TEDU approval. Before any pilot, we need a confirmed data controller, an AI provider contract, encryption at rest, access control, an impact assessment, and a review by the TEDU AI Committee. We also plan TEDU single sign-on, which is our design choice.

Source: KYS-PL-02 clauses 2.1-2.2; KYS-YN-48 Article 6(1)(d) (our reading); KVKK Articles 9 and 12; GDPR Article 35; `/about`.
