# Speaker Script: TEDDY Task 4

One speaker: Yusuf Cem Yılmaz. Total time: about 5 minutes 45 seconds.

## Slide 1: Title [0:00-0:30]

Hello, everyone. I am Yusuf Cem Yılmaz, and I am presenting for Group 1. My teammates are Duru İçli, Sudenaz Kılıç and Beril Ak.

Our project is TEDDY, an AI study assistant for TED University students. It is a student prototype, not an official TEDU service. Today I will show how we aligned TEDDY with university policy.

## Slide 2: Why policy alignment matters [0:30-1:20]

Why does policy alignment matter? Because a useful tool is not enough. A university must also be able to trust it.

We see three risks. The first is academic integrity. A student may ask the AI to write a graded assignment. The second is privacy. A student may type something personal, for example a health problem. The third is accountability. Students must know when they are reading AI text, and who is responsible for the tool.

So we checked TEDDY against four sets of rules: TEDU policy, Turkish data protection law, the European rules, and international guidance. Each of us researched one area.

## Slide 3: What we changed [1:20-2:20]

Then we compared our Task 3 prototype with these rules. We found real gaps, and we fixed the ones we could fix in code. Here are the three most important changes.

First, transparency. Before, answers had no label. Now every new answer shows where it comes from, and there is an About TEDDY screen.

Second, academic integrity. Before, we mostly relied on instructions to the AI. Now the server checks each question before any AI is called.

Third, health data. Before, a health message could reach the AI provider. Now, when TEDDY detects one, it gives a prepared reply with real support contacts. The message is not sent to the AI, and it is not saved.

Let me show you the first two.

## Slide 4: The About TEDDY screen [2:20-3:00]

This is a real screenshot from our prototype. It shows the new About TEDDY screen.

On the left, you see the top of the screen. It says clearly that TEDDY is an AI assistant, not a human, and that it can be wrong. It also says that this is a student project.

On the right, you see the lower part. It lists the limits. It explains how to report a problem, and who to contact.

A student can read this screen before agreeing to anything.

## Slide 5: Integrity check, step 1 [3:00-3:25]

The second change is the academic-integrity check. Here is an example in two steps.

In step one, a student writes: "Write my assignment about supply and demand." This is a request for a full assignment. Before any AI model is called, our server checks the message.

## Slide 6: Integrity check, step 2 [3:25-4:00]

In step two, TEDDY answers. It says no, and it explains why. It cites TEDU's Principles of Academic Integrity, and the rule that instructors decide how AI is used in each course.

But TEDDY does not leave the student alone. It offers to explain the concept, to give hints, or to check the student's own draft. The button opens Study Mode.

The idea is simple: say no to the shortcut, and yes to learning.

## Slide 7: What is still open [4:00-4:55]

We also want to be honest about what is missing. TEDDY is not ready for real students yet.

Before a pilot, we need a contract with the AI provider and a legal basis for sending data abroad. We need encryption and access control. We need TEDU login. We need a data protection impact assessment. And we need a review by the TEDU AI Committee. TEDDY has no approval from TEDU today.

Our checks also have a limit. They look for keywords and patterns, so they can miss some messages, or stop a harmless question. All twenty-one automated tests pass, but we have not tested with a live AI model.

## Slide 8: Closing [4:55-5:45]

So, what did we learn? A rule in a document is not enough. If a rule matters, it needs its own check and its own test.

TEDDY is now innovative and responsible. It is innovative because it helps students learn, in Turkish and in English, with hints and not ready answers. It is responsible because it is open about what it is, it protects academic integrity, and it keeps the health messages it detects away from the AI.

TEDDY follows the rules its users follow.

Thank you for listening. I am happy to answer your questions.
