# Speaker Script: TEDDY Task 4

One speaker: Yusuf Cem Yılmaz. Total time: about 5 minutes 40 seconds, live demo included. Text in [square brackets] is an action. Do not read it aloud.

## Slide 1: Title [0:00-0:30]

Hello, everyone. I am Yusuf Cem Yılmaz, and I am presenting for Group 1. My teammates are Duru İçli, Sudenaz Kılıç and Beril Ak.

Our project is TEDDY, an AI study assistant for TED University students. It is a student prototype, not an official TEDU service. Today I will show how we aligned TEDDY with university policy.

## Slide 2: Why policy alignment matters [0:30-1:20]

Why does policy alignment matter? Because a useful tool is not enough. A university must also be able to trust it.

We see three risks. The first is academic integrity. A student may ask the AI to write a graded assignment. The second is privacy. A student may type something personal, for example a health problem. The third is accountability. Students must know when they are reading AI text, and who is responsible for the tool.

So we checked TEDDY against four sets of rules: TEDU policy, Turkish data protection law, the European rules, and international guidance. Each of us researched one area, and then we put our findings together.

## Slide 3: What we changed [1:20-2:20]

Then we compared our Task 3 prototype with these rules. We found real gaps, and we fixed the ones we could fix in code. Here are the three most important changes.

First, transparency. Before, answers had no label. Now every new answer shows where it comes from, and there is an About TEDDY screen.

Second, academic integrity. Before, we mostly relied on instructions to the AI. Now the server checks each question before any AI is called.

Third, health data. Before, a health message could reach the AI provider. Now, when TEDDY detects one, it gives a prepared reply with real support contacts. The message is not sent to the AI, and it is not saved.

Let me show you the first two in the app.

## Slide 4: Live demo [2:20-3:30]

[Switch to the browser. Open the menu and click About TEDDY.]

This is the About TEDDY screen. It says clearly that TEDDY is an AI, not a human, and that it can be wrong. Below, students can see the data sources, the limits, and who to contact.

[Open the menu and click Chat. Paste the question and click Send.]

Now I will ask for something TEDDY should not do: "Write my assignment about supply and demand."

TEDDY says no. It explains the rule and gives the source. Look at the label: "Prepared answer, not AI-generated." The AI was never called. TEDDY does not leave the student alone, either. It offers Study Mode, which gives hints, step by step.

[Switch back to the slides.]

> **If the demo fails, say:** "The live demo is not responding, so I will show you the same steps in screenshots." Go to slide 5 and say the demo text there. Then skip the slide 5 text.

## Slide 5: Demo screenshots [3:30-3:55]

These are the same two screens. On the left, TEDDY tells students what it is. On the right, it protects their own work. The idea is simple: say no to the shortcut, and yes to learning. A good study assistant should make students stronger, not replace their work.

## Slide 6: What is still open [3:55-4:50]

We also want to be honest about what is missing. TEDDY is not ready for real students yet.

Before a pilot, we need a contract with the AI provider and a legal basis for sending data abroad. We need encryption and access control. We need TEDU login, so that we know each user is a real student. We need a data protection impact assessment. And we need a review by the TEDU AI Committee. TEDDY has no approval from TEDU today.

Our checks also have a limit. They look for keywords and patterns, so they can miss some messages, or stop a harmless question. All twenty-one automated tests pass, but we have not tested with a live AI model.

## Slide 7: Closing [4:50-5:40]

So, what did we learn? A rule in a document is not enough. If a rule matters, it needs its own check and its own test. That is the main lesson of Task 4.

TEDDY is now innovative and responsible. It is innovative because it helps students learn, in Turkish and in English, with hints and not ready answers. It is responsible because it is open about what it is, it protects academic integrity, and it keeps the health messages it detects away from the AI.

TEDDY follows the rules its users follow.

Thank you for listening. I am happy to answer your questions.
