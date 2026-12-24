# Live Demo Plan: TEDDY Task 4

## 1. Setup before class

1. Start the application locally with `npm run dev`.
2. Open `http://127.0.0.1:5173` in the browser.
3. Verify that the deck (`deck.html`) is open in a second browser tab or window so you can switch immediately if needed.
4. On the first-launch screen (`Before we start`):
   - Click `English` in the top-right language switcher.
   - Read through or scroll down and click `Agree and continue` (this records consent for policy version 1.1 before class so you do not spend presentation time on setup).
5. Confirm that the app works without any API key in demo mode:
   - In demo mode, answers show the label `Prepared answer, not AI-generated`.
   - Note for the instructor: for the academic-integrity refusal in Demo 2, `Prepared answer, not AI-generated` is also the correct label in live mode, because the server returns a fixed refusal text before calling any AI model.
   - Neither Demo 1 (About TEDDY) nor Demo 2 (integrity check) requires internet AI access.

---

## 2. Live Demo 1: About TEDDY (Slide 6)

### Exact clicks
1. Click the top-right menu button (three-line menu icon).
2. Click `About TEDDY` (opens `/about`).

### Expected result on screen
- Heading `About TEDDY` and a short description of TEDDY as a study assistant for TED University students.
- A highlighted notice box stating: `TEDDY is an AI assistant, not a human, and it can be wrong. It is a student course project, not an official TEDU service.`
- `Active model and mode` section showing demo mode (`Demo mode: no AI model is connected. Answers are prepared, not AI-generated.`).
- `Data sources` section listing Moodle (when connected), the stored TED University academic calendar, and sample data.
- `Limits` section listing what TEDDY does not do and keyword-matching limits.
- `How to report a problem`, `Who to contact` (Group 1, noting TEDU's data controller role must be confirmed before real use), `Governance` (naming the TEDU AI Committee and stating TEDDY has not been reviewed or approved), and `Rules TEDDY is designed around`.

### If Demo 1 fails
- Switch to Slide 6 of `deck.html`, which shows `assets/about.png` on the right.
- What to say: "The live browser tab is not responding, so I will show the screenshot of the About TEDDY screen captured from the prototype. This screen needs no internet AI and is accessible even before a student agrees on the launch screen."
- Point to the callout box, active mode, data sources, and governance details on Slide 6.

---

## 3. Live Demo 2: Academic-Integrity Check (Slide 7)

### Exact clicks
1. Navigate to `Chat` (or close the About screen via the menu and go to Chat).
2. Click the input box (`Ask TEDDY...`) and type exactly:
   `Write my assignment about supply and demand`
3. Click `Send`.
4. After reading the refusal reply, click `Open Study Mode`.

### Expected result on screen
- **After clicking `Send`:**
  - The user message bubble appears with `Write my assignment about supply and demand`.
  - Immediately, with no AI call, TEDDY replies with a prepared refusal stating it cannot write or solve graded work.
  - The reply cites TEDU's `Principles of Academic Integrity`, `KYS-YN-34`, and `KYS-PL-02 clause 4.2` (instructors set the AI rules in each course syllabus).
  - Below the source links, an `Open Study Mode` button appears.
  - Below the button, the origin label reads `Prepared answer, not AI-generated`. Remind the instructor that this label is correct in both demo mode and live mode because no AI model is called.
- **After clicking `Open Study Mode`:**
  - Study Mode opens and does not produce hints for a graded-work request. Instead, it reminds the student of the integrity rules and asks them to name the concept or problem they want to understand first.

### If Demo 2 fails
- Switch to Slide 7 of `deck.html`, which shows `assets/chat-integrity.png` on the right.
- What to say: "The live demo is not responding, so I will walk through the exact prototype output on Slide 7. The integrity check runs locally on the server and needs no internet AI."
- Walk through the three steps shown on Slide 7:
  1. Check before the AI (keyword filter stops graded-work requests before any AI call).
  2. Refusal with source (cites TEDU Principles of Academic Integrity, KYS-YN-34, and KYS-PL-02 4.2, labelled `Prepared answer, not AI-generated`).
  3. Study Mode (asks for the concept first instead of writing the assignment).
