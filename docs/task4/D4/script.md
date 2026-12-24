# Speaker Script: TEDDY Task 4

One speaker: Yusuf Cem Yılmaz. Total time: about 5 minutes 45 seconds. Text in [square brackets] is not read aloud.

## Slide 1: Title [0:00-0:30]

Hello, everyone. I am Yusuf Cem Yılmaz, and I am presenting for Group 1. My teammates are Duru İçli, Sudenaz Kılıç and Beril Ak.

Our project is TEDDY, an AI study assistant for TED University students. It is a student prototype, not an official TEDU service. Today I will show how we aligned TEDDY with university policy.

## Slide 2: Why policy alignment matters [0:30-1:15]

Why does policy alignment matter? Because a useful tool is not enough. A university must also trust it.

We see three risks. The first is academic integrity. A student may ask the AI to write an assignment. The second is privacy. A student may type about a health problem. The third is accountability. Students must know when they are reading AI text, and who is responsible.

So we checked TEDDY against four sets of rules: TEDU policy, Turkish data protection law, the European rules, and international guidance. Each of us researched one area.

## Slide 3: How a message is handled [1:15-2:00]

This flowchart shows what happens to every message.

At first launch, TEDDY shows the policy and asks for consent. Without agreement, the student cannot use it.

Then come two checks. If TEDDY detects a health message, it gives a fixed care reply with TEDU support contacts. If it detects a request for graded work, it offers hints and cites the TEDU rule. In both cases, the AI is not called.

Only after these checks does a message go to the AI, with personal data masked. The answer gets a label before the student sees it.

[Details, only if asked: The gold tags name the policy behind each check. "Use without history" also counts as agreeing. Mental-health replies name the TEDU counseling center; health replies name the Health Unit. A care message is not stored; only a usage count without text is kept. Masking covers the student's own name, e-mail, phone and ID numbers; signatures are removed from course announcements. In the code, masking already runs before the graded-work check. The label names the model that answered.]

## Slide 4: What we changed [2:00-2:40]

So what is new since Task 3? Three things.

First, transparency. Before, answers had no label. Now every new answer shows where it comes from, and there is an About TEDDY screen.

Second, academic integrity. Before, we mostly relied on instructions to the AI. Now the server checks first.

Third, health data. Before, a health message could reach the AI provider. Now a detected message is not sent to the AI, and it is not saved.

Let me show you the first two.

## Slide 5: The About TEDDY screen [2:40-3:10]

This is a real screenshot of the new About TEDDY screen.

On the left, it says clearly that TEDDY is an AI assistant, not a human, and that it can be wrong.

On the right, it lists the limits, how to report a problem, and who to contact.

A student can read this screen before agreeing to anything.

## Slide 6: Integrity check, step 1 [3:10-3:35]

The second change is the academic-integrity check. Here is an example in two steps.

In step one, a student writes: "Write my assignment about supply and demand." This is a request for a full assignment. Before any AI model is called, our server checks the message.

## Slide 7: Integrity check, step 2 [3:35-4:10]

In step two, TEDDY answers. It says no, and it explains why. It cites TEDU's Principles of Academic Integrity, and the rule that instructors decide how AI is used in each course.

But TEDDY does not leave the student alone. It offers to explain the concept, to give hints, or to check the student's own draft. The button opens Study Mode.

The idea is simple: say no to the shortcut, and yes to learning.

## Slide 8: What is still open [4:10-4:57]

TEDDY is not ready for real students yet.

Before a pilot, we need a contract with the AI provider and a legal basis for sending data abroad. We need encryption and access control. We need TEDU login. We need a data protection impact assessment. And we need a review by the TEDU AI Committee. TEDDY has no approval from TEDU today.

Our checks look for keywords and patterns, so they can miss some messages, or stop a harmless question. All twenty-one automated tests pass, but we have not tested with a live AI model.

## Slide 9: Closing [4:57-5:45]

So, what did we learn? A rule in a document is not enough. If a rule matters, it needs its own check and its own test.

TEDDY is now innovative and responsible. It is innovative because it helps students learn, in Turkish and in English, with hints and not ready answers. It is responsible because it is open about what it is, it protects academic integrity, and it keeps the health messages it detects away from the AI.

TEDDY follows the rules its users follow.

Thank you for listening. I am happy to answer your questions.
