/* CyberLearn legal component: one place for the copyright notice, footer, attribution and the legal pages.
   All values come from content/legal-config.json. No data is sent anywhere. */
(function (g) {
  const DEF = { platformName: "CyberLearn", copyrightYear: 2026, ownerLabel: "CyberLearn", lastUpdated: "", websiteUrl: "",
    defaultNotice: { en: "© {year} {owner}. All Rights Reserved.", ar: "© {year} {owner}. جميع الحقوق محفوظة." },
    pages: { home: "index.html", copyright: "copyright.html", terms: "terms.html" }, contact: { email: "", reportingUrl: "" }, credits: { en: "", ar: "" }, materials: [] };
  const LBL = { en: { copyright: "Copyright", terms: "Terms of Use", menu: "Main menu", skip: "Skip to content", legal: "Legal pages" },
                ar: { copyright: "حقوق النشر", terms: "شروط الاستخدام", menu: "القائمة الرئيسية", skip: "انتقل إلى المحتوى", legal: "الصفحات القانونية" } };
  const STATUS = { unverified: { en: "Ownership not verified; rights remain with the original author", ar: "الملكية غير موثّقة؛ تبقى الحقوق لمؤلفها الأصلي" },
    verified: { en: "Ownership verified", ar: "الملكية موثّقة" }, "third-party": { en: "Third-party material", ar: "مادة تعود لطرف ثالث" }, "public-domain": { en: "Public domain / openly licensed", ar: "ملكية عامة / ترخيص مفتوح" } };
  const COLS = { en: ["Material", "Author / organization", "Rights status", "Licence"], ar: ["المادة", "المؤلف / الجهة", "حالة الحقوق", "الترخيص"] };
  const NOCONTACT = { en: "Contact details have not been configured yet.", ar: "لم تُحدَّد بيانات التواصل بعد." };
  let C = DEF;
  const esc = x => String(x == null ? "" : x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const getLang = () => { try { return localStorage.getItem("lang") === "ar" ? "ar" : "en"; } catch (e) { return "en"; } };
  const setLang = l => { try { localStorage.setItem("lang", l); } catch (e) {} };
  const notice = l => (C.defaultNotice[l] || C.defaultNotice.en).replace("{year}", C.copyrightYear).replace("{owner}", esc(C.ownerLabel));
  const plain = l => (C.defaultNotice[l] || C.defaultNotice.en).replace("{year}", C.copyrightYear).replace("{owner}", C.ownerLabel);
  const safeUrl = u => /^https:\/\//i.test(u || "") ? u : "";

  async function load() {
    try { const r = await fetch("content/legal-config.json"); if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json();
      C = { ...DEF, ...j, contact: { ...DEF.contact, ...(j.contact || {}) }, pages: { ...DEF.pages, ...(j.pages || {}) } };
    } catch (e) { console.warn("[CyberLearn legal] content/legal-config.json not loaded; using built-in defaults (" + e.message + ")"); }
    const m = document.querySelector('meta[name="copyright"]'); if (m) m.content = notice("en").replace(/&amp;/g, "&");
    return C;
  }
  function footerHtml(l) {
    const p = C.pages, t = LBL[l];
    return `<p class="notice">${notice(l)}</p>${C.credits[l] ? `<p>${C.credits[l]}</p>` : ""}<nav class="flinks" aria-label="${t.legal}"><a href="${esc(p.copyright)}">${t.copyright}</a> · <a href="${esc(p.terms)}">${t.terms}</a></nav>`;
  }
  function pdfNote(path, l) {
    const m = (C.materials || []).find(x => x.path === path); if (!m) return "";
    const who = esc(m.author) + (m.organization ? " (" + esc(m.organization) + ")" : "");
    const txt = m.status === "verified" ? notice(l) : (l === "ar" ? `مادة المقرر من إعداد ${who}. تبقى الحقوق لمؤلفها الأصلي.` : `Course material by ${who}. All rights remain with the original author.`);
    return `<p class="mu" style="font-size:13px;margin-top:12px">${txt} <a href="${esc(C.pages.copyright)}">${LBL[l].copyright}</a></p>`;
  }
  const contactHtml = l => {
    const e = C.contact.email, u = safeUrl(C.contact.reportingUrl), out = [];
    if (e) out.push(`<a href="mailto:${esc(e)}">${esc(e)}</a>`);
    if (u) out.push(`<a href="${esc(u)}" rel="noopener noreferrer">${esc(u)}</a>`);
    return out.length ? out.join(" · ") : `<em>${NOCONTACT[l]}</em>`;
  };
  function materialsHtml(l) {
    if (!C.materials.length) return "";
    return `<div class="tw"><table><thead><tr>${COLS[l].map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${C.materials.map(m =>
      `<tr><td>${esc(m.title)}<br><small class="mu">${esc(m.path)}</small></td><td>${esc(m.author)}${m.organization ? " · " + esc(m.organization) : ""}</td><td>${(STATUS[m.status] || STATUS.unverified)[l]}</td><td>${esc(m.license || "—")}</td></tr>`).join("")}</tbody></table></div>`;
  }

  /* ---- legal pages ---- */
  const FORM = {
    en: { h: "Report a copyright concern", intro: "Use this form to prepare a report. It does not send anything by itself.", name: "Your name or organization", email: "Your contact email", url: "URL of the material you believe infringes your rights", work: "Identify your original work", why: "Explain your ownership claim",
      good: "I declare in good faith that I believe the use described above is not authorized by the copyright owner, its agent, or the law, and that the information I have provided is accurate.",
      copy: "Copy report text", mail: "Open email draft", none: "No reporting contact has been configured for this website yet, so this form cannot send anything. You can still fill it in and copy the text to send through any channel you choose.",
      has: "“Open email draft” opens your own email app with the text prepared. Nothing is sent until you press Send there.", priv: "This form does not transmit or store anything: the text stays in your browser until you copy or send it yourself.",
      copied: "Report text copied. You can also select and copy it from the box below.", fail: "Could not copy automatically. Select the text in the box below and copy it.", opened: "Your email app should open with the draft. Nothing has been sent until you press Send there.", need: "Please complete every field and tick the declaration.",
      hdr: "Copyright concern report", subj: "Copyright concern report", out: "Report text" },
    ar: { h: "الإبلاغ عن مخاوف تتعلق بحقوق النشر", intro: "استخدم هذا النموذج لإعداد بلاغ. النموذج لا يرسل أي شيء بنفسه.", name: "اسمك أو اسم جهتك", email: "بريدك الإلكتروني للتواصل", url: "رابط المادة التي تعتقد أنها تنتهك حقوقك", work: "حدّد عملك الأصلي", why: "اشرح أساس ادعائك بالملكية",
      good: "أقرّ بحسن نية بأنني أعتقد أن الاستخدام الموضح أعلاه غير مصرّح به من مالك حقوق النشر أو وكيله أو القانون، وأن المعلومات التي قدّمتها دقيقة.",
      copy: "نسخ نص البلاغ", mail: "فتح مسودة بريد إلكتروني", none: "لم تُحدَّد جهة تواصل للإبلاغ لهذا الموقع بعد، لذلك لا يستطيع هذا النموذج إرسال أي شيء. يمكنك مع ذلك تعبئته ونسخ النص وإرساله عبر أي قناة تختارها.",
      has: "يفتح «فتح مسودة بريد إلكتروني» تطبيق البريد لديك والنص جاهز. لا يُرسل شيء حتى تضغط «إرسال» هناك.", priv: "هذا النموذج لا يرسل ولا يحفظ أي بيانات: يبقى النص في متصفحك إلى أن تنسخه أو ترسله بنفسك.",
      copied: "تم نسخ نص البلاغ. يمكنك أيضًا تحديده ونسخه من المربع أدناه.", fail: "تعذّر النسخ تلقائيًا. حدّد النص في المربع أدناه وانسخه.", opened: "يجب أن يفتح تطبيق البريد ومعه المسودة. لم يُرسل شيء حتى تضغط «إرسال» هناك.", need: "يرجى تعبئة جميع الحقول وتأكيد الإقرار.",
      hdr: "بلاغ بشأن حقوق النشر", subj: "بلاغ بشأن حقوق النشر", out: "نص البلاغ" }
  };
  function renderForm(l) {
    const host = document.getElementById("report"); if (!host) return; const T = FORM[l], has = !!C.contact.email, url = safeUrl(C.contact.reportingUrl);
    host.innerHTML = `<h2 id="rh">${T.h}</h2><p>${T.intro}</p><p class="note">${has ? T.has : (url ? "" : T.none)}${url ? ` <a href="${esc(url)}" rel="noopener noreferrer">${esc(url)}</a>` : ""}</p>
    <form id="rf" autocomplete="off" aria-labelledby="rh">
      <label>${T.name}<input name="name" required autocomplete="off"></label>
      <label>${T.email}<input name="email" type="email" required autocomplete="off" dir="ltr"></label>
      <label>${T.url}<input name="url" type="url" required placeholder="${esc(C.websiteUrl)}" autocomplete="off" dir="ltr"></label>
      <label>${T.work}<textarea name="work" rows="3" required></textarea></label>
      <label>${T.why}<textarea name="why" rows="4" required></textarea></label>
      <label class="chk"><input type="checkbox" name="good" required><span>${T.good}</span></label>
      <div class="acts"><button class="btn" type="button" id="rc">${T.copy}</button><button class="btn p" type="button" id="rm" ${has ? "" : "disabled aria-disabled=\"true\""}>${T.mail}</button></div>
      <p class="mu" style="font-size:13px">${T.priv}</p><p id="rs" role="status" aria-live="polite"></p>
      <label>${T.out}<textarea id="ro" rows="8" readonly dir="auto"></textarea></label>
    </form>`;
    const f = document.getElementById("rf"), st = m => { document.getElementById("rs").textContent = m; };
    const build = () => { if (!f.reportValidity()) { st(T.need); return null; } const v = Object.fromEntries(new FormData(f)); const o = [T.hdr, "", `${T.name}: ${v.name}`, `${T.email}: ${v.email}`, `${T.url}: ${v.url}`, "", `${T.work}:`, v.work, "", `${T.why}:`, v.why, "", T.good].join("\n"); document.getElementById("ro").value = o; return o; };
    document.getElementById("rc").onclick = async () => { const o = build(); if (!o) return; try { await navigator.clipboard.writeText(o); st(T.copied); } catch (e) { const ro = document.getElementById("ro"); ro.focus(); ro.select(); st(T.fail); } };
    document.getElementById("rm").onclick = () => { if (!has) return; const o = build(); if (!o) return; location.href = "mailto:" + encodeURIComponent(C.contact.email).replace(/%40/g, "@") + "?subject=" + encodeURIComponent(T.subj) + "&body=" + encodeURIComponent(o); st(T.opened); };
  }
  function fill(l) {
    document.querySelectorAll("[data-legal]").forEach(e => { const k = e.dataset.legal, lg = (e.closest("[data-lang]") || { dataset: { lang: l } }).dataset.lang;
      if (k === "notice") e.innerHTML = notice(lg); else if (k === "owner") e.textContent = C.ownerLabel; else if (k === "year") e.textContent = C.copyrightYear; else if (k === "updated") e.textContent = C.lastUpdated;
      else if (k === "website") e.innerHTML = C.websiteUrl ? `<a href="${esc(C.websiteUrl)}" dir="ltr">${esc(C.websiteUrl)}</a>` : "";
      else if (k === "contact") e.innerHTML = contactHtml(lg); else if (k === "materials") e.innerHTML = materialsHtml(lg); });
  }
  async function page() {
    await load(); let l = getLang(); const b = document.body;
    const apply = () => { const t = LBL[l]; document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
      document.querySelectorAll("[data-lang]").forEach(e => { e.hidden = e.dataset.lang !== l; });
      document.title = (b.dataset["title" + (l === "ar" ? "Ar" : "En")] || "") + " | " + C.platformName;
      document.getElementById("lb").textContent = l === "ar" ? "English" : "العربية"; document.getElementById("hb").textContent = t.menu; document.getElementById("sk").textContent = t.skip;
      document.getElementById("ft").innerHTML = footerHtml(l); fill(l); renderForm(l); };
    document.getElementById("lb").onclick = () => { l = l === "ar" ? "en" : "ar"; setLang(l); apply(); };
    apply();
  }
  g.CLLegal = { load, footerHtml, pdfNote, notice, plain };
  if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", () => { if (document.body && document.body.dataset.legal) page(); });
})(typeof self !== "undefined" ? self : this);
