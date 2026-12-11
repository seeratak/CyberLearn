/* CyberLearn content loader + validator.
   Used by index.html in the browser and by tools/validate.js in Node.
   validateContent(io) needs: io.json(path) -> parsed JSON, io.exists(path) -> true/false. */
(function (g, f) { if (typeof module === "object" && module.exports) module.exports = f(); else g.CLValidate = f(); })(typeof self !== "undefined" ? self : this, function () {
  const LANGS = ["en", "ar"], ID = /^[a-z0-9][a-z0-9-]*$/;
  const isS = x => typeof x === "string" && x.trim() !== "";
  const isO = x => !!x && typeof x === "object" && !Array.isArray(x);
  const other = l => (l === "en" ? "ar" : "en");
  const badPath = p => /^(\/|[a-z][a-z0-9+.-]*:)/i.test(p) || p.split("/").includes("..");
  const goodList = a => Array.isArray(a) && a.length > 0 && a.every(isS);

  async function validateContent(io) {
    const R = { errors: [], warnings: [], shared: null, courses: [] };
    const E = m => R.errors.push(m), W = m => R.warnings.push(m);

    /* ---- shared.json: interface texts + answer-option presets ---- */
    let sh, man;
    try { sh = await io.json("content/shared.json"); } catch (e) { E("content/shared.json: " + e.message); return R; }
    if (!isO(sh) || !isO(sh.ui) || !isO(sh.ui.en) || !isO(sh.ui.ar) || !isO(sh.optionSets)) { E('content/shared.json must contain "ui" (with "en" and "ar") and "optionSets".'); return R; }
    for (const l of LANGS) for (const k of Object.keys(sh.ui[other(l)])) if (!isS(sh.ui[l][k])) { W(`shared.json: ui.${l}.${k} is missing (using ${other(l)} text).`); sh.ui[l][k] = sh.ui[other(l)][k]; }
    for (const [n, s] of Object.entries(sh.optionSets)) {
      if (!isO(s) || !goodList(s.en) || !goodList(s.ar) || s.en.length < 2 || s.en.length !== s.ar.length) { E(`shared.json: option set "${n}" needs "en" and "ar" lists of the same length (at least 2).`); delete sh.optionSets[n]; }
    }
    R.shared = sh;

    /* ---- manifest ---- */
    try { man = await io.json("content/manifest.json"); } catch (e) { E("content/manifest.json: " + e.message); return R; }
    if (!isO(man) || man.schema !== 1 || !Array.isArray(man.courses) || !man.courses.length) { E('content/manifest.json needs "schema": 1 and a non-empty "courses" list.'); return R; }

    const lessonIds = new Set(), courseIds = new Set();
    for (const [ci, c] of man.courses.entries()) {
      if (!isO(c) || !ID.test(c.id || "")) { E(`Course #${ci + 1}: "id" must use lowercase letters, numbers and hyphens.`); continue; }
      if (courseIds.has(c.id)) { E(`Duplicate course id "${c.id}" - the second one was skipped.`); continue; }
      courseIds.add(c.id);
      const title = isO(c.title) ? c.title : {};
      for (const l of LANGS) if (!isS(title[l])) { W(`Course "${c.id}": title.${l} is missing.`); title[l] = title[other(l)] || c.id; }
      const course = { id: c.id, title, instructor: c.instructor || "", lessons: [] };
      if (!Array.isArray(c.lessons) || !c.lessons.length) W(`Course "${c.id}" has no lessons.`);
      for (const [i, e] of (c.lessons || []).entries()) { const les = await loadLesson(e, i); if (les) course.lessons.push(les); }
      course.lessons.sort((a, b) => a.order - b.order);
      R.courses.push(course);
    }
    return R;

    /* ---- one lesson: info + slides, then questions ---- */
    async function loadLesson(e, i) {
      const tag = `Lesson "${(e && e.id) || "#" + (i + 1)}"`;
      if (!isO(e) || !ID.test(e.id || "")) { E(`${tag}: invalid or missing "id" (lowercase letters, numbers, hyphens).`); return null; }
      if (lessonIds.has(e.id)) { E(`Duplicate lesson id "${e.id}" - the second one was skipped.`); return null; }
      lessonIds.add(e.id);
      for (const f of ["lesson", "questions", "pdf"]) if (e[f] !== undefined && (!isS(e[f]) || badPath(e[f]))) { E(`${tag}: "${f}" must be a relative path such as "content/lessons/x.json" (no leading "/" and no "..").`); return null; }
      if (!isS(e.lesson)) { E(`${tag}: the "lesson" file path is missing in the manifest.`); return null; }
      let F; try { F = await io.json(e.lesson); } catch (x) { E(`${tag}: cannot load ${e.lesson} (${x.message}).`); return null; }
      if (!isO(F)) { E(`${tag}: ${e.lesson} is not a JSON object.`); return null; }
      if (F.id !== e.id) W(`${tag}: ${e.lesson} has id "${F.id}" but the manifest says "${e.id}".`);
      if (typeof e.order !== "number") W(`${tag}: no numeric "order" in the manifest (using position ${i + 1}).`);
      if (!isS(F.icon)) W(`${tag}: "icon" is missing (using a default).`);
      const les = { id: e.id, order: typeof e.order === "number" ? e.order : i + 1, icon: isS(F.icon) ? F.icon : "📘", pdf: null, pdfOk: false, en: {}, ar: {}, qs: [] };

      for (const l of LANGS) { if (!isO(F[l])) { E(`${tag}: the "${l}" block is missing in ${e.lesson}.`); return null; } if (!Array.isArray(F[l].slides) || !F[l].slides.length) { E(`${tag}: ${l}.slides must be a non-empty list.`); return null; } }
      if (F.en.slides.length !== F.ar.slides.length) { E(`${tag}: en has ${F.en.slides.length} slides but ar has ${F.ar.slides.length}. Both languages need the same number of slides.`); return null; }
      for (const l of LANGS) {
        const b = F[l], o = F[other(l)], t = les[l];
        for (const f of ["title", "sub", "deliverable", "assessment", "next"]) {
          if (isS(b[f])) t[f] = b[f]; else if (isS(o[f])) { W(`${tag}: ${l}.${f} is missing (using ${other(l)} text).`); t[f] = o[f]; } else { E(`${tag}: "${f}" is missing in both languages.`); return null; }
        }
        for (const f of ["outcomes", "flow"]) {
          if (goodList(b[f])) t[f] = b[f]; else if (goodList(o[f])) { W(`${tag}: ${l}.${f} is missing or invalid (using ${other(l)} list).`); t[f] = o[f]; } else { E(`${tag}: "${f}" must be a list of texts.`); return null; }
        }
        t.slides = [];
        for (const [k, s] of b.slides.entries()) {
          const os = o.slides[k], ns = {};
          for (const f of ["title", "body", "key"]) {
            if (isO(s) && isS(s[f])) ns[f] = s[f]; else if (isO(os) && isS(os[f])) { W(`${tag}: slide ${k + 1} ${l}.${f} is missing (using ${other(l)} text).`); ns[f] = os[f]; } else { E(`${tag}: slide ${k + 1} "${f}" is missing in both languages.`); return null; }
          }
          t.slides.push(ns);
        }
      }
      for (const f of ["outcomes", "flow"]) if (F.en[f] && F.ar[f] && F.en[f].length !== F.ar[f].length) W(`${tag}: "${f}" has a different number of items in en and ar.`);

      if (e.pdf) { les.pdf = e.pdf; les.pdfOk = await io.exists(e.pdf); if (!les.pdfOk) W(`${tag}: PDF not found at "${e.pdf}".`); }

      if (!isS(e.questions)) W(`${tag}: no "questions" file registered in the manifest.`);
      else {
        let Q; try { Q = await io.json(e.questions); } catch (x) { E(`${tag}: cannot load ${e.questions} (${x.message}). The lesson is shown without questions.`); }
        if (Q) {
          if (Q.lesson !== e.id) W(`${tag}: ${e.questions} has "lesson": "${Q.lesson}" but the manifest says "${e.id}".`);
          if (!Array.isArray(Q.questions)) E(`${tag}: ${e.questions} needs a "questions" list.`);
          else {
            const ids = new Set();
            Q.questions.forEach((q, k) => {
              const qt = `${tag} question #${k + 1}${isO(q) && q.id ? ` ("${q.id}")` : ""}`;
              const bad = m => E(`${qt}: ${m} - question skipped.`);
              if (!isO(q)) return bad("is not an object");
              if (!ID.test(q.id || "")) return bad('needs an "id" such as "q1"');
              if (ids.has(q.id)) return bad("duplicate question id");
              if (q.type !== "choice" && q.type !== "open") return bad('"type" must be "choice" or "open"');
              let opts = null;
              if (q.type === "choice") {
                if (typeof q.options === "string") { if (!sh.optionSets[q.options]) return bad(`unknown option set "${q.options}"`); opts = sh.optionSets[q.options]; }
                else if (isO(q.options) && goodList(q.options.en) && goodList(q.options.ar) && q.options.en.length >= 2 && q.options.en.length === q.options.ar.length) opts = q.options;
                else return bad('"options" must be a preset name or {"en":[...],"ar":[...]} with the same number (2 or more) of choices');
                if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= opts.en.length) return bad('"correct" must be the position of the right choice, counting from 0');
              } else if (q.required) return bad("open questions cannot be required (they are not auto-graded)");
              if (q.homework !== undefined && typeof q.homework !== "boolean") return bad('"homework" must be true or false');
              if (q.message !== undefined && !(isO(q.message) && isS(q.message.from) && isS(q.message.text))) return bad('"message" needs "from" and "text"');
              const tr = {};
              for (const l of LANGS) {
                tr[l] = {};
                for (const f of ["q", "hint", "answer"]) {
                  const v = isO(q[l]) ? q[l][f] : undefined, ov = isO(q[other(l)]) ? q[other(l)][f] : undefined;
                  if (isS(v)) tr[l][f] = v; else if (isS(ov)) { W(`${qt}: ${l}.${f} is missing (using ${other(l)} text).`); tr[l][f] = ov; } else return bad(`"${f}" is missing in both languages`);
                }
              }
              if (q.homework === true && q.required) W(`${qt}: "required" has no effect on homework questions (they are never checked).`);
              ids.add(q.id);
              les.qs.push({ id: q.id, type: q.type, required: !!q.required, homework: q.homework === true, opts, correct: q.correct, message: q.message || null, en: tr.en, ar: tr.ar });
            });
            if (!les.qs.length) W(`${tag}: no valid questions.`);
            else if (!les.qs.some(q => !q.homework)) W(`${tag}: every question is homework, so the Questions tab is empty (leave "homework" off on practice questions).`);
          }
        }
      }
      return les;
    }
  }

  /* ---- content/legal-config.json: ownership, contact and PDF rights ---- */
  async function validateLegal(io) {
    const R = { errors: [], warnings: [] }, E = m => R.errors.push("legal-config: " + m), W = m => R.warnings.push("legal-config: " + m);
    let c; try { c = await io.json("content/legal-config.json"); } catch (e) { E("content/legal-config.json could not be loaded (" + e.message + ")."); return R; }
    if (!isO(c)) { E("must be a JSON object."); return R; }
    if (!isS(c.platformName)) E('"platformName" is missing.');
    if (!isS(c.ownerLabel)) E('"ownerLabel" is missing.');
    if (!Number.isInteger(c.copyrightYear) || c.copyrightYear < 2000 || c.copyrightYear > 2100) E('"copyrightYear" must be a year such as 2026.');
    for (const l of LANGS) if (!isO(c.defaultNotice) || !isS(c.defaultNotice[l]) || !c.defaultNotice[l].includes("{year}") || !c.defaultNotice[l].includes("{owner}")) E(`"defaultNotice.${l}" must contain {year} and {owner}.`);
    if (!/^https:\/\//.test(c.websiteUrl || "")) E('"websiteUrl" must start with https://');
    for (const k of ["copyright", "terms"]) { const p = c.pages && c.pages[k]; if (!isS(p) || badPath(p)) E(`"pages.${k}" must be a relative file name.`); else if (!(await io.exists(p))) E(`page "${p}" does not exist.`); }
    const ct = isO(c.contact) ? c.contact : {};
    if (ct.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(ct.email)) E('"contact.email" is not a valid email address.');
    if (ct.reportingUrl && !/^https:\/\//.test(ct.reportingUrl)) E('"contact.reportingUrl" must start with https://');
    if (!ct.email && !ct.reportingUrl) W("no contact email or reporting URL is configured; the copyright pages show a placeholder and the report form cannot open an email draft.");
    const mats = Array.isArray(c.materials) ? c.materials : [], seen = new Set(), ST = ["verified", "unverified", "third-party", "public-domain"];
    for (const m of mats) {
      if (!isO(m) || !isS(m.path) || badPath(m.path)) { E("every material needs a relative \"path\"."); continue; }
      if (seen.has(m.path)) E(`duplicate material "${m.path}".`); seen.add(m.path);
      if (!(await io.exists(m.path))) W(`material "${m.path}" does not exist.`);
      if (!ST.includes(m.status)) E(`material "${m.path}": "status" must be one of ${ST.join(", ")}.`);
      if (m.status === "verified" && !isS(m.owner)) E(`material "${m.path}" is "verified" but has no "owner".`);
    }
    const unv = mats.filter(m => m.status === "unverified").length; if (unv) W(`${unv} material(s) have unverified ownership (no ownership claim is made for them).`);
    try { const man = await io.json("content/manifest.json"); for (const co of man.courses || []) for (const e of co.lessons || []) if (e.pdf && !seen.has(e.pdf)) W(`PDF "${e.pdf}" has no entry in "materials": add one so its rights status is documented.`); } catch (e) {}
    return R;
  }
  return { validateContent, validateLegal };
});
