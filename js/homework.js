/* CyberLearn homework: students answer questions WITHOUT any checking, then download their answers as a PDF.
   Everything happens in the browser. Nothing is sent anywhere. The student sends the PDF to the teacher.
   The PDF pages are drawn on a canvas (so the browser shapes Arabic correctly) and packed into a real PDF file. */
(function (g) {
  const K = "hw:", W = 1240, H = 1754, M = 90, CW = W - 2 * M;
  const FONT = '"Segoe UI",Tahoma,"Noto Sans Arabic","Noto Naskh Arabic",Arial,sans-serif';
  const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/, LET = /[A-Za-z\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  const $ = id => document.getElementById(id);
  const esc = x => String(x == null ? "" : x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plain = h => { const d = document.createElement("div"); d.innerHTML = String(h).replace(/<br\s*\/?>/gi, "\n"); return d.textContent; };
  const isRtl = s => { const m = String(s).match(LET); return !!m && RTL.test(m[0]); };
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  const rd = k => { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } };
  let ctx = {}, ans = {}, prof = { name: "", cls: "" }, tmr, clr;

  const items = () => ctx.l.qs.filter(q => q.homework);
  const has = q => q.type === "choice" ? Number.isInteger(ans[q.id]) : !!String(ans[q.id] || "").trim();
  function save() { try { localStorage.setItem(K + ctx.l.id, JSON.stringify(ans)); localStorage.setItem(K + "profile", JSON.stringify(prof)); } catch (e) { console.warn("[CyberLearn homework] could not save on this device"); } }
  function flush() { clearTimeout(tmr); if (ctx.l) save(); }
  const later = () => { clearTimeout(tmr); tmr = setTimeout(save, 300); };
  function count() { const e = $("hwc"); if (e) e.textContent = `${ctx.t.hwCount}: ${items().filter(has).length} / ${items().length}`; }

  function render(l, L, t) {
    flush(); ctx = { l, L, t }; ans = rd(K + l.id);
    /* open answers typed earlier in the old practice boxes are brought over once */
    l.qs.filter(q => q.homework && q.type === "open").forEach(q => { let v = ""; try { v = localStorage.getItem("ua-" + l.id + "-" + q.id) || ""; } catch (e) {} if (v && ans[q.id] == null) ans[q.id] = v; }); prof = Object.assign({ name: "", cls: "" }, rd(K + "profile"));
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "a.pdf", { type: "application/pdf" })] }));
    return `<div class="key" style="margin-top:0">${t.hwIntro}</div>
    <div class="hwp"><label>${t.hwName}<input class="hwi" id="hwn" autocomplete="name" value="${esc(prof.name)}" oninput="CLHW.prof('name',this.value)"></label>
    <label>${t.hwClass}<input class="hwi" id="hwk" value="${esc(prof.cls)}" oninput="CLHW.prof('cls',this.value)"></label></div>
    <p class="mu" id="hwc" style="margin:8px 0"></p>
    ${items().map((q, k) => { const x = q[L];
      return `<div class="q"><h3><span>${k + 1}.</span>${x.q}</h3>${q.message ? `<div class="msg"><b>${t.from}</b> ${esc(q.message.from)}<br>“${esc(q.message.text)}”</div>` : ""}${q.type === "choice"
        ? `<div role="radiogroup" aria-label="${k + 1}">${q.opts[L].map((o, j) => `<label class="hwo"><input type="radio" name="hq${k}" ${ans[q.id] === j ? "checked" : ""} onchange="CLHW.pick(${k},${j})"><span>${esc(o)}</span></label>`).join("")}</div>`
        : `<textarea class="ui" aria-label="${t.hwAns}" placeholder="${t.hwAns}…" oninput="CLHW.text(${k},this.value)">${esc(ans[q.id] || "")}</textarea>`}</div>`; }).join("")}
    <div class="acts"><button class="btn p" id="hwd" onclick="CLHW.go(false)">📄 ${t.hwDl}</button>${canShare ? `<button class="btn" id="hws2" onclick="CLHW.go(true)">📤 ${t.hwShare}</button>` : ""}<button class="btn" id="hwx" onclick="CLHW.clear()">🗑️ ${t.hwClear}</button></div>
    <p class="mu" style="font-size:13px">${t.hwSave}</p><p id="hws" role="status" aria-live="polite" style="margin-top:8px"></p>`;
  }
  const after = () => count();
  function pick(k, j) { ans[items()[k].id] = j; later(); count(); }
  function text(k, v) { ans[items()[k].id] = v; later(); count(); }
  function profSet(f, v) { prof[f] = v; later(); }
  function clear() {
    const s = $("hws");
    if (!clr) { s.textContent = ctx.t.hwSure; clr = setTimeout(() => { clr = null; s.textContent = ""; }, 4000); return; }
    clearTimeout(clr); clr = null; ans = {}; save(); g.CLHWRerender && g.CLHWRerender();
  }

  /* ---- drawing the answer sheet on A4 canvases ---- */
  function Doc() {
    const pages = []; let c, x, y;
    const add = () => { c = document.createElement("canvas"); c.width = W; c.height = H; x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); pages.push(c); y = M; };
    add();
    const wrap = (txt, font, width, rt) => {
      x.font = font; x.direction = rt ? "rtl" : "ltr"; const out = [];
      for (const p of String(txt).split(/\r?\n/)) {
        if (!p.trim()) { out.push(""); continue; }
        let line = "";
        for (let w of p.split(/\s+/).filter(Boolean)) {
          while (x.measureText(w).width > width) { let i = w.length; while (i > 1 && x.measureText(w.slice(0, i)).width > width) i--; if (line) { out.push(line); line = ""; } out.push(w.slice(0, i)); w = w.slice(i); }
          const t = line ? line + " " + w : w;
          if (x.measureText(t).width > width && line) { out.push(line); line = w; } else line = t;
        }
        if (line) out.push(line);
      }
      return out;
    };
    const para = (txt, o = {}) => {
      const size = o.size || 30, rt = o.rt != null ? o.rt : isRtl(txt), indent = o.indent || 0, lh = Math.round(size * 1.55), font = (o.bold ? "700 " : "") + size + "px " + FONT;
      for (const l of wrap(txt, font, CW - indent, rt)) {
        if (y + lh > H - M - 50) add();
        x.font = font; x.direction = rt ? "rtl" : "ltr"; x.textAlign = rt ? "right" : "left"; x.fillStyle = o.color || "#111";
        x.fillText(l, rt ? W - M - indent : M + indent, y + size); y += lh;
      }
      y += o.gap == null ? 10 : o.gap;
    };
    const need = px => { if (y + px > H - M - 50) add(); };
    const rule = () => { if (y + 30 > H - M - 50) add(); x.fillStyle = "#d9dee8"; x.fillRect(M, y + 6, CW, 2); y += 24; };
    const finish = async foot => {
      const out = [];
      for (const [i, p] of pages.entries()) {
        const q = p.getContext("2d"); q.textAlign = "center"; q.fillStyle = "#6b7280"; q.font = "22px " + FONT; q.direction = foot.rt ? "rtl" : "ltr";
        q.fillText(foot.a(i + 1, pages.length), W / 2, H - M + 8); q.fillText(foot.b, W / 2, H - M + 38);
        const blob = await new Promise(r => p.toBlob(r, "image/jpeg", 0.85)); out.push({ w: W, h: H, bytes: new Uint8Array(await blob.arrayBuffer()) }); p.width = 0;
      }
      return out;
    };
    return { para, rule, finish, need };
  }

  /* ---- minimal PDF writer: one JPEG per A4 page ---- */
  function pdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const put = b => { const u = typeof b === "string" ? enc.encode(b) : b; parts.push(u); len += u.length; };
    const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n${body}\nendobj\n`); };
    put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    const n = pages.length, kids = pages.map((_, i) => `${3 + 3 * i} 0 R`).join(" ");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, `<< /Type /Pages /Kids [${kids}] /Count ${n} >>`);
    pages.forEach((p, i) => {
      const pg = 3 + 3 * i, ct = pg + 1, im = pg + 2, s = "q 595.28 0 0 841.89 0 0 cm /Im0 Do Q";
      obj(pg, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`);
      obj(ct, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
      offs[im] = len; put(`${im} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`); put(p.bytes); put("\nendstream\nendobj\n");
    });
    const total = 3 + 3 * n, xr = len; put(`xref\n0 ${total}\n0000000000 65535 f \n`);
    for (let i = 1; i < total; i++) put(String(offs[i]).padStart(10, "0") + " 00000 n \n");
    put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`);
    return new Blob(parts, { type: "application/pdf" });
  }

  async function build() {
    const { l, L, t } = ctx, rt = L === "ar", d = Doc(), list = items(), n = list.filter(has).length;
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const when = new Intl.DateTimeFormat(rt ? "ar-u-nu-latn" : "en-GB", { dateStyle: "long", timeStyle: "short" }).format(new Date());
    d.para("CyberLearn", { size: 34, bold: true, color: "#0f766e", rt, gap: 4 });
    d.para(`${t.hwTitle} — ${l[L].title}`, { size: 40, bold: true, rt, gap: 16 });
    d.para(`${t.hwStudent}: ${prof.name.trim()}`, { rt, gap: 4 });
    if (prof.cls.trim()) d.para(`${t.hwClassL}: ${prof.cls.trim()}`, { rt, gap: 4 });
    d.para(`${t.hwDate}: ${when}`, { rt, gap: 4 }); d.para(`${t.hwCount}: ${n} / ${list.length}`, { rt, gap: 8 }); d.rule();
    list.forEach((q, k) => {
      const x = q[L];
      d.need(300);
      plain(x.q).split("\n").forEach((line, i, all) => d.para((i ? "" : `${k + 1}. `) + line, { bold: true, rt: i ? isRtl(line) : rt, gap: i === all.length - 1 ? 6 : 0 }));
      if (q.message) { d.para(`From: ${q.message.from}`, { size: 25, color: "#444", rt: false, indent: 30, gap: 2 }); d.para(`“${q.message.text}”`, { size: 25, color: "#444", rt: false, indent: 30, gap: 6 }); }
      d.para(`${t.hwAns}:`, { size: 26, bold: true, color: "#0f766e", rt, gap: 2 });
      const v = has(q) ? (q.type === "choice" ? q.opts[L][ans[q.id]] : String(ans[q.id]).trim()) : null;
      d.para(v == null ? t.hwNone : v, { indent: 30, color: v == null ? "#9ca3af" : "#111", rt: v == null ? rt : isRtl(v), gap: 8 }); d.rule();
    });
    const notice = (g.CLLegal && g.CLLegal.plain) ? g.CLLegal.plain(L) : "CyberLearn";
    const pages = await d.finish({ rt, a: (i, m) => fmt(t.hwPage, { i, n: m }), b: t.hwFoot + "  ·  " + notice });
    return pdf(pages);
  }
  /* Latin-only file name: some browsers replace file names that contain Arabic letters with just "download". The student's real name is inside the PDF. */
  const fileName = () => { const d = new Date(), p = n => String(n).padStart(2, "0"), ts = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
    const a = prof.name.normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30); return `Homework_${ctx.l.id}_${a || "student"}_${ts}.pdf`; };

  async function go(share) {
    const s = $("hws"), t = ctx.t;
    if (!prof.name.trim()) { s.textContent = t.hwNeedName; $("hwn").focus(); return; }
    flush(); const btns = ["hwd", "hws2", "hwx"].map($).filter(Boolean); btns.forEach(b => b.disabled = true); s.textContent = t.hwBuild;
    try {
      const blob = await build(), name = fileName();
      if (share) { await navigator.share({ files: [new File([blob], name, { type: "application/pdf" })], title: name }); s.textContent = t.hwShared; }
      else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 15000);
        const m = items().length - items().filter(has).length; s.textContent = (m ? fmt(t.hwPart, { n: items().length - m, m: items().length }) + " " : "") + t.hwDone; }
    } catch (e) { if (e && e.name === "AbortError") s.textContent = ""; else { console.error("[CyberLearn homework]", e); s.textContent = t.hwFail; } }
    finally { btns.forEach(b => b.disabled = false); }
  }
  g.CLHW = { render, after, pick, text, prof: profSet, clear, go, flush };
})(typeof self !== "undefined" ? self : this);
