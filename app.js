/* FOUNDRY-BUILT · Resume / CV Builder — Foundry Tools (web). Uses PdfCore.
   Fill a form, export a clean templated PDF. Everything stays in your browser. */
(function () {
  "use strict";
  const { el, download } = RW;
  const app = document.getElementById("app");

  function render() {
    app.replaceChildren(el("div.rw-card", null,
      el("div.rw-grid.cols-2", null,
        field("Full name", "name", "Ross Ward"), field("Headline", "title", "Software Engineer")),
      el("div.rw-grid.cols-2", null,
        field("Email", "email", "ross@example.com"), field("Phone / location", "contact", "Dublin, Ireland")),
      area("Summary", "summary", "Builder of dependable, dependency-free software."),
      area("Experience (one per line: Role | Company | Dates | detail)", "exp", "Founder | Foundry Tools | 2025–now | Built 100 zero-cost browser tools\nEngineer | Acme | 2022–2025 | Shipped core platform"),
      area("Education (one per line: Degree | School | Year)", "edu", "BSc Computer Science | University | 2022"),
      field("Skills (comma separated)", "skills", "JavaScript, Rust, Systems Design, WASM"),
      el("div.rw-row", { style: { marginTop: ".6rem" } }, el("button.rw-btn", { onclick: build }, "Download PDF"))));
    document.getElementById("rw-year").textContent = new Date().getFullYear();
  }
  function field(l, id, v) { return el("div.rw-field", { style: { margin: ".3rem 0" } }, el("label.rw-label", null, l), el("input", { id, type: "text", value: v })); }
  function area(l, id, v) { return el("div.rw-field", { style: { margin: ".3rem 0" } }, el("label.rw-label", null, l), el("textarea", { id, style: { minHeight: "80px" } }, v)); }
  const g = id => document.getElementById(id).value;

  function wrap(doc, text, x, y, maxW, size, lh, color) {
    const words = String(text).split(/\s+/); let line = ""; const out = [];
    for (const w of words) { const t = line ? line + " " + w : w; if (doc.widthOfText(t, size) > maxW && line) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line);
    out.forEach((l, i) => doc.text(x, y + i * lh, l, { size, color }));
    return y + out.length * lh;
  }

  function build() {
    const doc = PdfCore.create();
    const [pw, ph] = PdfCore.A4; const M = 50; let y = M;
    const accent = [0.78, 0.2, 0.12], grey = [0.4, 0.4, 0.4];
    doc.text(M, y, g("name"), { size: 24, font: "Helvetica-Bold" }); y += 26;
    doc.text(M, y, g("title"), { size: 13, color: accent }); y += 18;
    doc.text(M, y, [g("email"), g("contact")].filter(Boolean).join("  ·  "), { size: 10, color: grey }); y += 16;
    doc.line(M, y, pw - M, y, { color: accent, width: 1.5 }); y += 18;

    const section = t => { doc.text(M, y, t.toUpperCase(), { size: 12, font: "Helvetica-Bold", color: accent }); y += 16; };
    if (g("summary").trim()) { section("Summary"); y = wrap(doc, g("summary"), M, y, pw - M * 2, 10, 13) + 10; }
    if (g("exp").trim()) {
      section("Experience");
      g("exp").split("\n").filter(l => l.trim()).forEach(l => {
        const [role, co, dates, detail] = l.split("|").map(s => (s || "").trim());
        doc.text(M, y, [role, co].filter(Boolean).join(" · "), { size: 11, font: "Helvetica-Bold" });
        if (dates) doc.text(pw - M - doc.widthOfText(dates, 9), y, dates, { size: 9, color: grey });
        y += 14;
        if (detail) y = wrap(doc, detail, M + 8, y, pw - M * 2 - 8, 10, 12) + 4;
        y += 4;
      });
      y += 6;
    }
    if (g("edu").trim()) {
      section("Education");
      g("edu").split("\n").filter(l => l.trim()).forEach(l => {
        const [deg, school, year] = l.split("|").map(s => (s || "").trim());
        doc.text(M, y, [deg, school].filter(Boolean).join(", "), { size: 10 });
        if (year) doc.text(pw - M - doc.widthOfText(year, 9), y, year, { size: 9, color: grey });
        y += 14;
      });
      y += 6;
    }
    if (g("skills").trim()) { section("Skills"); y = wrap(doc, g("skills"), M, y, pw - M * 2, 10, 13); }

    download(new Blob([doc.save()], { type: "application/pdf" }), (g("name") || "resume").replace(/\s+/g, "-").toLowerCase() + "-resume.pdf");
  }
  render();
})();
