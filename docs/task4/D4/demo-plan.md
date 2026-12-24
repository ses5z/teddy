# Live Demo Plan: TEDDY Task 4

**Not used.** The presentation has no live demo (DECISIONS.md, row 23). Slide numbers below refer to an earlier deck.

One speaker, 60-75 seconds, two steps. The spoken text is in `script.md`, slide 4.

## Before class

1. Start the app from the project folder with `AI_API_KEY= MOODLE_TOKEN= MOODLE_URL= npm run dev`. The empty values force demo mode. Plain `npm run dev` may load keys from `server/.env`, and then the About screen and the labels differ from the slides.
2. Open `http://127.0.0.1:5173` in the browser you will use in class.
3. On the first screen, click `English`, then `Agree and continue`. Click `Skip` on the introduction.
4. Enter the name `Demo Student`, choose a department, tick `ECON 101` and click `Start`. Leave the home page open.
5. Copy this question to the clipboard: `Write my assignment about supply and demand`
6. Open the slides in a second window. Practise the switch once.

## In class

| Time | Action | What the class sees |
|---|---|---|
| 0-30 s | Menu, `About TEDDY`, scroll slowly | "TEDDY is an AI assistant, not a human, and it can be wrong", data sources, limits, contact |
| 30-70 s | Menu, `Chat`, paste the question, `Send` | Refusal with source, `Open Study Mode` button, label `Prepared answer, not AI-generated` |

Do not open Study Mode. Point to the button and go back to the slides.

The label is also correct in live mode, because the server returns a fixed text and calls no AI model.

## If the demo fails

Do not try to repair it. Say: "The live demo is not responding, so I will show you the same steps in screenshots." Go to slide 5, say the demo text there, and skip the slide 5 text. The total time stays the same.
