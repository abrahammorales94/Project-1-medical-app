# 💊 MedTeach: discharge medicine teach-back (prototype)

MedTeach helps transplant patients learn their discharge medicines and **proves they understood**.

1. **Medicine cards.** One plain-language card per medicine, with a "Read this card to me" button.
2. **Teach-back.** The patient explains the medicine out loud (or types it). The app turns speech into
   text, checks it against the medicine's key points, re-teaches anything missed, and asks again.
   If talking doesn't work, the patient can **tap to answer** simple questions instead.
3. **Nurse readiness view.** For each patient: which medicines are understood, a re-teach list of
   exactly what was missed, and every attempt with its transcript and time.

> ⚠️ **Fake patients only.** This prototype must never hold real patient information (names, MRNs,
> recordings). The medicine card text is a draft and needs a transplant pharmacist's review.

It runs **on your own computer for free**. No accounts, no API keys.

---

## Part 1: Install the tools (one time only)

You need three free programs. If you already have them, skip ahead.

| Program | What it's for | Where to get it |
|---|---|---|
| **Node.js** (the "LTS" version, 22 or newer) | Runs the app | https://nodejs.org → click the big **LTS** button and install |
| **Git** | Downloads the code from GitHub | https://git-scm.com/downloads (Macs usually already have it) |
| **VS Code** | The editor where you open the project | https://code.visualstudio.com |

Also use **Google Chrome** or **Microsoft Edge** to view the app. They are the browsers where
voice input works.

**Check it worked:** open VS Code, then open its terminal with the menu **Terminal → New Terminal**.
Type each line below and press Enter. Each should print a version number (like `v22.12.0`).

```bash
node -v
git --version
```

If you see "command not found", restart VS Code (or your computer) after installing and try again.

---

## Part 2: Get the code into VS Code

1. Open **VS Code**.
2. Press **Ctrl+Shift+P** (Windows) or **Cmd+Shift+P** (Mac). A search box opens at the top.
3. Type **Git: Clone** and press Enter.
4. Paste this address and press Enter:
   ```
   https://github.com/abrahammorales94/Project-1-medical-app.git
   ```
5. Pick a folder to save it in (for example, your Documents folder).
6. When VS Code asks **"Would you like to open the cloned repository?"**, click **Open**.
   If it asks whether you trust the authors, click **Yes, I trust the authors**.

You should now see the project's files on the left side of VS Code.

> **While the work is still in a pull request** (before it is merged into `main`), switch to that
> branch: click the branch name in the **bottom-left corner** of VS Code and choose
> `origin/claude/project-thread-vblyzp`. After the pull request is merged you can stay on `main`.

---

## Part 3: Install and run the app

Open the terminal in VS Code (**Terminal → New Terminal**). It opens already inside the project folder.

**Step 1: install the app's building blocks** (only the first time, and after big updates). This takes a minute or two:

```bash
npm install
```

**Step 2: start the app:**

```bash
npm run dev
```

When you see `Ready` and `http://localhost:3000`, open **Chrome** and go to:

👉 **http://localhost:3000**

Leave the terminal open while you use the app. To **stop** the app, click in the terminal and press
**Ctrl+C**.

---

## Part 4: Try it out

1. Click **I'm a patient** and choose **Alex Rivera (fake)**.
2. Tap **Prograf**. Press **🔊 Read this card to me** to hear it.
3. In **Teach it back**, press **🎤 Start talking** and explain the medicine in your own words
   (Chrome will ask to use your microphone; click **Allow**). Press **Stop talking**, then
   **Check my answer**.
   - Don't want to talk? Type in the box instead, or press **👆 Tap to answer**.
4. Anything you missed is shown and read back to you. Try again until every point has a ✅.
5. Now click **Nurse** at the top and open **Alex Rivera (fake)** to see the readiness view,
   the re-teach list, and every attempt's transcript.

Want to start the demo over? On the nurse page, click **Reset demo for this patient**.
To wipe everything: stop the app (Ctrl+C), run `npm run reset-db`, then `npm run dev` again.

---

## Optional: smarter answer checking with a free local AI (Ollama)

Out of the box, answers are checked with **keyword matching** (it looks for words like
"grapefruit" or "rejection"). For smarter checking that understands the patient's own wording,
install **Ollama**, which runs an AI model privately on your computer. Nothing is sent to the internet.

1. Download and install Ollama from https://ollama.com/download and open it.
2. In a terminal, download the model (about 2 GB, one time):
   ```bash
   ollama pull llama3.2
   ```
3. Restart the app (`Ctrl+C`, then `npm run dev`).

The nurse page will say **"Answer checker: local AI (Ollama, llama3.2)"** when it's working.
If Ollama isn't running, the app automatically falls back to keyword matching.

To use a different model, create a file named `.env.local` in the project folder containing, for example,
`OLLAMA_MODEL=llama3.1:8b`, and restart the app.

---

## Using a phone (optional)

Your phone must be on the same Wi-Fi as your computer.

1. When `npm run dev` starts, it prints a **Network** address, like `http://192.168.1.25:3000`.
2. Open that address **on your computer**, go to **Nurse → a patient**. The QR code now points to
   your computer's network address.
3. Scan the QR code with your phone's camera.

Note: phones block the microphone on plain `http://` addresses, so on a phone use **typing** or
**Tap to answer**. Voice works on the computer at `localhost`.

---

## Common problems

| Problem | Fix |
|---|---|
| `npm: command not found` | Install Node.js (Part 1), then restart VS Code. |
| `Port 3000 is in use` | The app is already running in another terminal. Use that one, or close it with Ctrl+C. |
| The 🎤 button doesn't show | Use Chrome or Edge, and open the app at `http://localhost:3000`. |
| "The microphone is blocked" | Click the 🔒 icon left of the address bar → allow **Microphone** → reload. |
| `npm install` fails on `better-sqlite3` | Make sure Node.js is version 22 or newer (`node -v`), then run `npm install` again. |
| I want to undo my changes | In VS Code, open the **Source Control** panel (left sidebar) and discard changes. |

---

## How the project is organized

```
src/
  app/
    page.tsx                         Home page (patient or nurse)
    patient/[code]/page.tsx          Patient's medicine list
    patient/[code]/med/[medId]/      Medicine card + teach-back
    nurse/page.tsx                   All patients and readiness
    nurse/[code]/page.tsx            One patient's readiness view
    api/grade, api/quiz, api/reset   Server code that checks and saves answers
  components/
    TeachBack.tsx                    Talk / type / tap teach-back
    ReadAloudButton.tsx              Read-aloud using the browser's voice
  lib/
    meds.ts                          ✏️ Medicine card text, key points, quiz questions
    seed.ts                          ✏️ The fake patients and their doses
    grade.ts                         Answer checking (Ollama, then keywords)
    db.ts                            The SQLite database (file: data/teachback.db)
docs/architecture.md                 How it works, and what changes before real patients
```

The two files marked ✏️ are the easiest places to start editing. After changing `seed.ts`, run
`npm run reset-db` so the fake patients are reloaded.

## Privacy note for later

Chrome's voice input sends audio to Google to turn it into text. That is fine for fake data, but
**not allowed for real patients**. See [docs/architecture.md](docs/architecture.md) for what
needs to change before go-live.
