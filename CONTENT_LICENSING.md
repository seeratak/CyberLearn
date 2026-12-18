# CyberLearn — content ownership, licensing and public-repository notes

This file is for you (the site owner). It records what was checked and what you still need to confirm. **It is not legal advice.**

## 1. Content categories

| Category | What it covers | How CyberLearn treats it |
|----------|----------------|--------------------------|
| **A. Website itself** | Design, layout, source code, interface text | Original work. Covered by the copyright notice (`© {year} {owner}`). |
| **B. Course materials** | Lesson text, slides, worksheets and questions based on the course *Introduction to Cybersecurity* by Hadeel Elshaib (PDC) | **No exclusive claim.** Rights stay with the author and/or institution unless they give written permission or a licence. Attribution is shown. |
| **C. Adaptations** | Arabic wording, hints, True/False questions and explanations written for CyberLearn | Original contribution, but derived from B, so your freedom to publish depends on B. |
| **D. Third-party names** | Brand names in examples (Netflix, Apple, Microsoft, DHL, Vodafone, FedEx, Amazon, Carrefour, Bitwarden, 1Password…) | Belong to their owners; used only as educational illustration; no affiliation claimed. |
| **E. PDFs** | `assets/pdfs/session-1…4.pdf` | See section 2. |

## 2. PDF audit (`assets/pdfs/`)

| File | Pages | What the file itself says | Ownership status |
|------|-------|---------------------------|------------------|
| session-1.pdf | 15 | "Instructor: Hadeel Elshaib", "Introduction to Cybersecurity • PDC" | Unverified |
| session-2.pdf | 14 | same | Unverified |
| session-3.pdf | 12 | same | Unverified |
| session-4.pdf | 12 | same | Unverified |
| session-5.pdf | 14 | same | Unverified |
| session-6.pdf | 22 | same | Unverified |

- No PDF contains a copyright line, a licence, or an "all rights reserved" statement.
- The metadata has no Author field. Creator = PowerPoint 2016; Producer = ilovepdf.com (a third-party tool re-saved the files).
- No PDF contains an instructor answer key (searched for "answer key"). The worksheet PDFs that do contain answer keys were **not** copied into the repository (the worksheets' questions are used as Homework, with model answers written into the JSON question files, which are public).
- **The PDFs were not modified.** Adding a "© CyberLearn" footer would claim ownership that has not been verified. They are shown with the original attribution instead.

### How to change a PDF's status
1. Get written permission or confirmation of ownership/licence from the author or institution.
2. In `content/legal-config.json`, change that file's entry to `"status": "verified"`, add `"owner": "Name"` and set `"license"`.
3. Add the ownership footer in the **original PowerPoint** and export a new PDF (do not edit an answer-key page). Replace the file in `assets/pdfs/`.
4. Run `node tools/validate.js`.

## 3. Public repository

Everything committed is visible to everyone and can be downloaded or forked.

- **Scan result:** no API keys, tokens, passwords, private contact details, or private files were found. The email addresses in the files are fictional phishing examples.
- **Quiz answers are public.** The `correct` and `answer` fields in `content/questions/*.json` are needed by the page, so anyone can read them. They cannot be hidden on static hosting.
- `.gitignore` was added so editor files, `.env`, keys, `private/` and `.zip` files are not committed by accident.
- A public repository without a `LICENSE` file is not "open source": copyright is reserved, but GitHub's terms still allow people to view and fork it. Choose a licence deliberately (or none) — this project does not add one for you.
- Never put contact details you want to keep private into `legal-config.json`: it is public.

## 4. Contact details

`content/legal-config.json` → `contact.email` and/or `contact.reportingUrl` are **empty**. Until you fill one in, the legal pages show "Contact details have not been configured yet" and the report form cannot open an email draft (it can still copy the report text).
