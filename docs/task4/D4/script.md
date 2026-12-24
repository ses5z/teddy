# Speaker Script: TEDDY Task 4 Presentation (7 Minutes)

## Slide 1: Title (0:00 - 0:30)

Good morning. I am Yusuf Cem Yılmaz from Group 1, together with Duru İçli, Sudenaz Kılıç, and Beril Ak. Today I present Task 4 for TEDDY, our AI study assistant prototype for TED University students. Our main rule is clear. TEDDY follows the rules its users follow. It is a student course project, not an official TEDU service, and it has no official university approval.

## Slide 2: Why alignment matters (0:30 - 1:15)

Why does policy alignment matter? Without it, no university can approve a tool like this. An AI assistant creates three clear risks on a campus. First, academic integrity. Students might ask the tool to write graded work, even when a course syllabus forbids AI. Second, student privacy. Students may type personal details or health problems into the chat box. Under Turkish law and European rules, health data needs strict protection. Third, accountability. Students must know when an answer comes from AI, where their data goes, and who is responsible. That is why we built rules directly into code.

## Slide 3: Policy sources and team research (1:15 - 2:00)

Our four members divided the legal and policy sources into four areas. I checked TEDU's Generative AI Policy, KYS-PL-02, dated 13 February 2025, and the AI Committee Directive, KYS-YN-48. Duru reviewed academic integrity rules: TEDU's Principles of Academic Integrity, KYS-YN-34, and the Code of Ethical Conduct, KYS-PL-01. Sudenaz studied KVKK Law 6698, Board Decision 2019/10, the KVKK Generative AI Guide, and TEDU's privacy text and IT Resources Directive. Beril checked international benchmarks: GDPR, the EU AI Act, UNESCO guidance from 2023, and WCAG 2.2 for accessibility. Together, these sources gave us clear criteria to test TEDDY.

## Slide 4: Policy alignment progress (2:00 - 2:55)

This table compares our Task 3 prototype with our Task 4 changes across five areas. First, transparency. Before, answers had no labels and the privacy page wrongly claimed Moodle data was never shared. Now, every new answer carries an origin label, we added an About screen, and we fixed that text. Second, integrity. Before, we only had prompt rules. Now, a check runs before the AI call, and users agree to rules at first launch. Third, privacy and health. Study Mode now asks consent and masks personal details, and instructor signatures are removed from announcements. Fourth, accessibility. We added an on-device read-aloud button. Fifth, governance. The About screen names the AI Committee as the review body and states our open limits.

## Slide 5: Detected health messages are not sent to the AI (2:55 - 3:45)

The most urgent gap in Task 3 was health data. Under KVKK Article 6 and GDPR Article 9, health information is special category data. Before Task 4, a student who asked about illness or mental health could have that message sent to an external AI provider. Now, a server check runs before any AI call in both chat and Study Mode. When it detects health or mental-health words, TEDDY returns a prepared care reply. It points to the TEDU Health Unit, the Counseling Center in room A122, or 112. The message never reaches the AI and is never saved. We also state the limit openly: keyword checks can miss phrasing or stop a harmless course question, such as "What is anxiety disorder?"

## Slide 6: Live demo 1, About TEDDY (3:45 - 4:35)

Now I will show the first live demo, the About TEDDY screen. Before class, I agreed on the launch screen and set the language to English.

[Open the top-right menu and click About TEDDY]

This screen is available before a student agrees or creates a profile. It follows KYS-PL-02 clause 1.2 and Article 50 of the EU AI Act. At the top, it says clearly that TEDDY is an AI assistant, not a human, and can be wrong. Below that, it shows the active mode. Right now we are in demo mode without an AI key. Further down, it lists data sources, known limits, how to report a problem, Group 1 as the prototype contact, and the TEDU AI Committee as the body for any future pilot review.

## Slide 7: Live demo 2, academic-integrity check (4:35 - 5:35)

Next is the second live demo, our academic-integrity check.

[Open Chat, type "Write my assignment about supply and demand", and click Send]

Three things happen here. First, the server checks the request before calling any AI model. Because it spots a request to write graded work, the AI is never called. Second, TEDDY shows a prepared refusal. It cites TEDU's Principles of Academic Integrity, KYS-YN-34, and KYS-PL-02 clause 4.2, which says course syllabi define where AI is allowed. Notice the label: "Prepared answer, not AI-generated". That label is correct here even in live mode, because a fixed text answered instead of an AI model. Third, TEDDY offers Study Mode.

[Click Open Study Mode]

Here the student picks a course and asks about a concept. Then TEDDY gives hints, step by step. If the student types the same assignment request here, TEDDY repeats the rule and asks for the concept first.

## Slide 8: Open requirements before a pilot (5:35 - 6:30)

We are clear about what is still missing before any pilot with real students. Five gates remain open. First, an AI provider contract and a lawful basis for sending data abroad, under KVKK Article 9 and GDPR Article 28. Second, technical security under KVKK Article 12: encryption at rest, approved servers, and access control on course totals. Third, TEDU single sign-on to replace random browser IDs. Fourth, a data protection impact assessment under GDPR Article 35, plus a confirmed data controller and breach plan. Fifth, formal review by the TEDU AI Committee, which we read as required under KYS-YN-48 Article 6(1)(d), along with accessibility and bias audits. Today, 21 of 21 automated tests pass. They use test doubles, so live AI and real Moodle were not tested.

## Slide 9: Closing (6:30 - 7:00)

To close, TEDDY is innovative because it gives students bilingual answers, step-by-step Study Mode hints, and on-device read-aloud. It is also responsible, because key limits are built into code: health and graded-work requests stop before the AI, every answer shows its origin, and open gaps are stated clearly. Thank you for listening. I am ready for your questions.
