# Adding new content to CyberLearn

You never need to edit `index.html` to add a lesson. A lesson is **3 small things**:

| # | What | Where |
|---|------|-------|
| 1 | The lesson PDF (optional but recommended) | `assets/pdfs/session-6.pdf` |
| 2 | The lesson text + slides (English and Arabic) | `content/lessons/session-6.json` |
| 3 | The questions (English and Arabic) | `content/questions/session-6.json` |

…and then **one entry** in `content/manifest.json` that lists them.

---

## Step by step (example: adding Session 6)

### 1. Add the PDF
Put the file in `assets/pdfs/`. Use a simple name: lowercase letters, numbers and hyphens, **no spaces** — `session-6.pdf`.

> ⚠️ Everything in the repository is public. Do not upload worksheets that contain an instructor answer key.

### 2. Create the lesson file
Copy `content/templates/lesson.template.json` to `content/lessons/session-6.json` and edit the text.

- `id` must be the same as in the manifest (`session-6`).
- Fill **both** `en` and `ar`. Both must have the **same number of slides**.
- Slide `body` is HTML: `<p>…</p>`, `<ul><li>…</li></ul>`, `<b>bold</b>`.
- `key` is the "💡 key idea" box under each slide.

### 3. Create the questions file
Copy `content/templates/questions.template.json` to `content/questions/session-6.json`. Each question has:

| Field | Meaning |
|-------|---------|
| `id` | Unique inside the lesson: `q1`, `q2`, … |
| `type` | `"choice"` (auto-graded) or `"open"` (student types, then compares with your answer) |
| `options` | Choice questions only. A preset name (below) **or** your own `{ "en": [...], "ar": [...] }` |
| `correct` | Choice questions only. Position of the right choice, **counting from 0** (first = 0, second = 1) |
| `required` | Optional. `true` = must be answered correctly to complete the lesson (choice questions only) |
| `homework` | Optional. `true` = the question appears **only** in the lesson's **Homework** tab (answered with no checking, downloaded as a PDF). Default `false` = it appears only in the **Questions** (practice) tab. Write different questions for the two tabs. A lesson with no homework question has no Homework tab. `required` only works on practice questions |
| `message` | Optional. `{ "from": "...", "text": "..." }` shows an email/SMS to analyse (not translated) |
| `en` / `ar` | `{ "q": question, "hint": hint, "answer": answer }` |

**Ready-made option presets** (defined in `content/shared.json`, already in English and Arabic):

| Preset | Choices |
|--------|---------|
| `true-false` | True / False |
| `message-class` | Legitimate / Suspicious / Phishing |
| `cia` | Confidentiality / Integrity / Availability |
| `security-terms` | Threat / Vulnerability / Control / Attack |
| `malware` | Ransomware / Trojan Horse / Phishing / Brute Force Attack |
| `authn-authz` | Who are you? / What are you allowed to access? |
| `mfa-factors` | Something you know / have / are |
| `data-levels` | Public / Internal / Confidential / Restricted |

To add a new preset, add it to `optionSets` in `content/shared.json`.

### 4. Register the lesson
Open `content/manifest.json` and add one block to the `lessons` list (mind the comma after the previous block):

```json
{
  "id": "session-6",
  "order": 6,
  "lesson": "content/lessons/session-6.json",
  "questions": "content/questions/session-6.json",
  "pdf": "assets/pdfs/session-6.pdf"
}
```

`order` decides the position and the "Session 6" label. `pdf` and `questions` are optional.

### 4b. Record the PDF's rights (only if you added a PDF)
Add an entry for it in `content/legal-config.json` → `materials`, so the Copyright page lists it honestly:

```json
{ "path": "assets/pdfs/session-6.pdf", "title": "Session 6 — Title (slide deck)", "author": "Author name", "organization": "", "status": "unverified", "license": "Not specified", "modified": false }
```
Use `"verified"` (with an `"owner"`) only when you are sure who owns it. See `CONTENT_LICENSING.md`. The validator warns if a PDF has no entry.

### 5. Check before you upload
- With Node installed: `node tools/validate.js` — prints every error and warning.
- On the live site: open `https://seeratak.github.io/CyberLearn/?validate=1` — shows the same report at the top of the page (students never see it).

**Errors** (the lesson, or the question, is skipped): duplicate IDs, a file that cannot be loaded, an invalid question, a path starting with `/`, different slide counts in English and Arabic.
**Warnings** (still shown): a missing PDF, or a missing translation — the other language's text is used instead.

---

## Adding a second course
Add another block to `courses` in the manifest (own `id` and `title`). When there is more than one course the menu shows a heading for each.

## Rules that protect students' saved progress
- Never change a lesson `id` or a question `id` after students started — progress is saved under those IDs.
- You may reorder questions or slides, but adding slides in the **middle** shifts the saved "slide viewed" marks; add new slides at the end.

## Common JSON mistakes
- A comma after the last item in a list, or a missing comma between items.
- Straight quotes `"` only. To put a quote inside a text, write `\"`.
- Line breaks inside a text are not allowed; use `<br>` or separate `<p>` tags.

## Project structure
```
index.html              the website (no lesson text inside)
js/validate.js          loads and checks all content
content/manifest.json   list of courses and lessons
content/shared.json     interface texts + answer-option presets (EN/AR)
content/legal-config.json  copyright notice, contact, credits, PDF rights
copyright.html, terms.html legal pages (EN/AR)
js/legal.js, css/legal.css footer notice + legal pages
content/lessons/        one file per lesson: info + slides (EN/AR)
content/questions/      one file per lesson: questions (EN/AR)
content/templates/      copy these to start a new lesson
assets/pdfs/            lesson PDFs
tools/validate.js       command-line content check
```

## Uploading to GitHub
1. Open your repository on github.com → **Add file → Upload files**.
2. Drag in the new/changed files **keeping the folders** (for example `content/lessons/session-6.json`).
3. Write a short message and press **Commit changes**.
4. Wait 1–2 minutes, then reload `https://seeratak.github.io/CyberLearn/` (use a hard refresh: Ctrl+F5, or clear the cache on your phone).

Student progress is saved in each student's own browser. It is not shared between devices.
