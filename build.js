// Builds the site into ./docs (the folder GitHub Pages serves).  Run: node build.js
const fs = require("fs");
const path = require("path");
const C = require("./src/content.js");
const BM = require("./src/benchmark.js");
// results written by the two scripts in ./benchmarks. The site never states a model figure that is not in these files.
const BENCH = { churn: JSON.parse(fs.readFileSync(path.join(__dirname, "benchmarks/results/churn.json"), "utf8")), fc: JSON.parse(fs.readFileSync(path.join(__dirname, "benchmarks/results/forecast.json"), "utf8")) };
const CHECKS = BM.checks(BENCH);

const OUT = path.join(__dirname, "docs");
const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lineOf = Object.fromEntries(C.lines.map((l) => [l.id, l]));
const lineOfCase = {};
C.lines.forEach((l) => l.stops.forEach((id) => (lineOfCase[id] = l)));
Object.entries(C.cases).forEach(([id, c]) => { if (c.line) lineOfCase[id] = lineOf[c.line]; });
const COL = { mgmt: "#257de0", ops: "#f47230", sales: "#00a886", ai: "#6a4ce2" };

/* ---------- the map ---------- */
const ROUTES = {
  mgmt: "M500 200 L610 90 H1060",
  ops: "M500 200 H1060",
  sales: "M500 200 L610 310 H1060",
  ai: "M500 200 V370 L550 420 H875",
};
function mapSvg() {
  const Y = { mgmt: 90, ops: 200, sales: 310, ai: 420 }, X = [690, 875, 1060];
  const names = { mgmt: [620, 72], ops: [560, 182], sales: [620, 292], ai: [562, 402] };
  const feeders = ["M190 130 H240 L310 200 H350", "M190 200 H350", "M190 270 H240 L310 200 H350"];
  let s = `<svg class="map-svg" viewBox="-26 46 1178 434" role="group" aria-labelledby="map-t" aria-describedby="map-d">
<title id="map-t">How the work connects</title>
<desc id="map-d">Three source databases feed scheduled jobs, then a cache with checks. From there four lines run to the things built for management, operations, the commercial team, and AI tools.</desc>
<text class="cap" x="174" y="92" text-anchor="end">Source databases</text>`;
  feeders.forEach((d) => (s += `<path class="feeder draw" pathLength="1" d="${d}"/>`));
  for (const id of ["ai", "sales", "mgmt", "ops"]) s += `<path class="route draw" pathLength="1" stroke="${lineOf[id].color}" d="${ROUTES[id]}"/>`;
  s += `<path class="trunk draw" pathLength="1" d="M350 200 H500"/>`;
  // parcels of data travelling along the lines
  feeders.forEach((d, i) => (s += `<circle class="pulse" r="3.5" fill="#fff" stroke="#9aa5b4" stroke-width="2"><animateMotion dur="3.6s" begin="${i * 1.1}s" repeatCount="indefinite" path="${d} H500"/></circle>`));
  Object.keys(ROUTES).forEach((id, i) => {
    s += `<circle class="pulse" r="4" fill="#fff" stroke="${COL[id]}" stroke-width="2.5"><animateMotion dur="${id === "ai" ? 4.4 : 5.2}s" begin="${1.2 + i * 0.9}s" repeatCount="indefinite" path="${ROUTES[id]}"/></circle>`;
  });
  [["Orders", 130], ["Hubs and riders", 200], ["Payments and invoices", 270]].forEach(([n, y]) => {
    s += `<circle class="src" cx="190" cy="${y}" r="7"/><text class="n" x="174" y="${y + 5}" text-anchor="end">${e(n)}</text>`;
  });
  s += `<circle class="hub" cx="350" cy="200" r="11"/><text class="n" x="350" y="233" text-anchor="middle">Scheduled jobs</text><text class="s" x="350" y="250" text-anchor="middle">Python and SQL</text>`;
  s += `<circle class="hub" cx="500" cy="200" r="11"/><text class="n" x="486" y="160" text-anchor="end">Cache and checks</text><text class="s" x="486" y="177" text-anchor="end">totals must match</text>`;
  for (const l of C.lines) {
    const [nx, ny] = names[l.id];
    s += `<rect x="${nx}" y="${ny - 10}" width="11" height="11" rx="2" fill="${l.color}"/><text class="ln" x="${nx + 17}" y="${ny}">${e(l.name)}</text>`;
    l.stops.forEach((id, i) => {
      const st = C.cases[id], x = X[i], y = Y[l.id];
      s += `<a href="#case-${id}" data-case="${id}" class="st"><rect x="${x - 82}" y="${y - 20}" width="164" height="76" fill="transparent"/><circle class="stop${st.state === "proto" ? " proto" : ""}" stroke="${l.color}" cx="${x}" cy="${y}" r="9"/><text class="n" x="${x}" y="${y + 31}" text-anchor="middle">${e(st.name)}</text><text class="s" x="${x}" y="${y + 48}" text-anchor="middle">${e(st.sub)}</text></a>`;
    });
  }
  return s + "</svg>";
}
function mapList() {
  const sum = (color, name, count) => `<summary><i style="background:${color}"></i>${e(name)}<small>${count}</small></summary>`;
  let h = `<div class="map-list"><details open>${sum("var(--c-trunk)", "Where everything starts", "3 steps")}
<ol style="border-color:var(--c-trunk)"><li><b>Three source databases</b><small>orders, hubs and riders, payments</small></li><li><b>Scheduled jobs</b><small>Python and SQL</small></li><li><b>Cache and checks</b><small>totals must match the sources</small></li></ol></details>`;
  C.lines.forEach((l, i) => {
    h += `<details${i === 0 ? " open" : ""}>${sum(l.color, l.name + " line", l.stops.length + " stops")}<ol style="border-color:${l.color}">` +
      l.stops.map((id) => `<li><a href="#case-${id}" data-case="${id}">${e(C.cases[id].name)}<small>${e(C.cases[id].sub)}</small><span aria-hidden="true">Read</span></a></li>`).join("") + "</ol></details>";
  });
  return h + "</div>";
}

/* ---------- small drawings ---------- */
const ART = {
  planner: `<svg viewBox="0 0 320 150" aria-hidden="true">
<path d="M150 96 170 86 190 76 210 62 230 42 250 28 268 32 286 46 304 49 320 46V74L304 75 286 70 268 56 250 52 230 62 210 78 190 88 170 94z" fill="#f47230" opacity=".2"/>
<path d="M210 70 230 52 250 40 268 44 286 58 304 62 320 60V70z" fill="#ff5a4a" opacity=".5"/>
<path d="M0 70H320" stroke="#b9c6d9" stroke-width="1.5" stroke-dasharray="6 4"/><text x="0" y="62" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">capacity</text>
<path d="M0 118 22 112 44 116 66 106 88 110 110 100 132 104 150 96" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M150 96 170 90 190 82 210 70 230 52 250 40 268 44 286 58 304 62 320 60" fill="none" stroke="#f47230" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="150" cy="96" r="5" fill="#fff"/>
<rect x="0" y="0" width="124" height="26" rx="13" fill="#f47230"/><text x="62" y="18" text-anchor="middle" fill="#0b1526" font-size="13" font-weight="700" font-family="Manrope,sans-serif">Add 8 agents</text>
<text x="0" y="146" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">actual</text><text x="320" y="146" text-anchor="end" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">forecast, 17 weeks</text></svg>`,
  kpi: `<svg viewBox="0 0 320 150" aria-hidden="true"><g fill="none" stroke="#2c3f5c"><rect x=".5" y=".5" width="150" height="66" rx="6"/><rect x="169.5" y=".5" width="150" height="66" rx="6"/><rect x=".5" y="83.5" width="319" height="66" rx="6"/></g>
<rect x="14" y="16" width="52" height="6" rx="3" fill="#4a607f"/><rect x="14" y="32" width="84" height="14" rx="3" fill="#fff"/><path d="M110 46l12-14 10 6 10-16" fill="none" stroke="#257de0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="183" y="16" width="64" height="6" rx="3" fill="#4a607f"/><rect x="183" y="32" width="70" height="14" rx="3" fill="#fff"/><path d="M266 30l12 14 10-8 12 8" fill="none" stroke="#f47230" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="#257de0">${[30, 44, 38, 22, 46, 50, 42, 36, 48, 28, 44, 52, 40, 46].map((h, i) => `<rect x="${16 + i * 21}" y="${140 - h}" width="12" height="${h}" rx="3"/>`).join("")}</g></svg>`,
  risk: `<svg viewBox="0 0 320 150" aria-hidden="true">${[["High risk", 250, "#f47230"], ["Watch", 180, "#f2a600"], ["Steady", 120, "#00a886"], ["Growing", 70, "#257de0"]].map(([t, w, c], i) => `<text x="0" y="${22 + i * 37}" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">${t}</text><rect x="74" y="${9 + i * 37}" width="246" height="16" rx="8" fill="#1b2a42"/><rect class="grow" x="74" y="${9 + i * 37}" width="${w - 20}" height="16" rx="8" fill="${c}"/>`).join("")}</svg>`,
  forecast: `<svg viewBox="0 0 320 150" aria-hidden="true"><path d="M0 44H320" stroke="#b9c6d9" stroke-width="1.5" stroke-dasharray="6 4"/><text x="320" y="36" text-anchor="end" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">agent capacity</text>
<path d="M0 120 L24 112 48 118 72 100 96 106 120 92 144 98 168 84" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M168 84 L192 78 216 70 240 58 264 50 288 38 320 26" fill="none" stroke="#f47230" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
<path d="M264 50 L288 38 320 26 V44 H276z" fill="#f47230" opacity=".28"/><circle cx="168" cy="84" r="5" fill="#fff"/><text x="0" y="146" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">actual</text><text x="206" y="146" fill="#b9c6d9" font-size="13" font-family="Manrope,sans-serif">forecast, 4 months</text></svg>`,
  pipeline: `<svg viewBox="0 0 520 300" aria-hidden="true"><rect width="520" height="300" fill="#0b1526"/>
<g fill="none" stroke="#9aa5b4" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M70 80 H130 L190 150 H250"/><path d="M70 150 H250"/><path d="M70 220 H130 L190 150 H250"/></g>
<path d="M250 150 H450" stroke="#00a886" stroke-width="5" stroke-linecap="round"/>
<g fill="#0b1526" stroke-width="4"><circle cx="70" cy="80" r="8" stroke="#9aa5b4"/><circle cx="70" cy="150" r="8" stroke="#9aa5b4"/><circle cx="70" cy="220" r="8" stroke="#9aa5b4"/><circle cx="250" cy="150" r="11" stroke="#fff"/><circle cx="350" cy="150" r="11" stroke="#fff"/><circle cx="450" cy="150" r="11" stroke="#00a886"/></g>
<path d="M344 150l5 5 8-10" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
<g fill="#dfe6f0" font-size="14" font-family="Manrope,sans-serif" text-anchor="middle"><text x="250" y="186">cache</text><text x="350" y="186">reconcile</text><text x="450" y="186">deliver</text><text x="70" y="258">3 databases</text></g>
<circle class="pulse" r="4" fill="#fff"><animateMotion dur="3.4s" repeatCount="indefinite" path="M70 80 H130 L190 150 H450"/></circle><circle class="pulse" r="4" fill="#fff"><animateMotion dur="3.4s" begin="1.2s" repeatCount="indefinite" path="M70 220 H130 L190 150 H450"/></circle></svg>`,
};

/* ---------- page pieces ---------- */
const S = C.site, H = C.hero;
// Structured data: tells search engines this page is about one person, and which other profiles are the same person.
const LD = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": S.url + "/#site", url: S.url + "/", name: S.name, alternateName: S.alsoKnownAs, inLanguage: "en", publisher: { "@id": S.url + "/#me" } },
    { "@type": "ProfilePage", "@id": S.url + "/#page", url: S.url + "/", name: S.title, description: S.description, isPartOf: { "@id": S.url + "/#site" }, mainEntity: { "@id": S.url + "/#me" }, primaryImageOfPage: S.url + "/assets/og.png" },
    { "@type": "Person", "@id": S.url + "/#me", name: S.name, alternateName: S.alsoKnownAs, givenName: "Zubayer", url: S.url + "/", image: S.url + "/assets/zubayer.jpg",
      jobTitle: S.role, description: S.description, email: "mailto:" + S.email, knowsAbout: S.knows, knowsLanguage: ["en", "bn"],
      worksFor: { "@type": "Organization", name: S.employer, parentOrganization: { "@type": "Organization", name: "US-Bangla Airlines Group" } },
      alumniOf: C.about.education.map((x) => ({ "@type": "CollegeOrUniversity", name: x.org.split(",")[0] })),
      address: { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
      sameAs: [S.linkedin, S.github] },
  ],
};
const kpi = (key, label) => `<button type="button" class="kpi" data-kpi="${key}" aria-pressed="false"><span class="t">${label}</span><span class="v">&nbsp;</span><span class="d">&nbsp;</span></button>`;
const featured = (f) => {
  const c = C.cases[f.id], l = lineOfCase[f.id];
  return `<article class="feat" style="--lc:${COL[l.id]}">
<div class="feat-art">${ART[f.art]}</div>
<p class="feat-k">${e(f.kicker)}</p>
<h3>${e(c.title)}</h3>
<p class="feat-p">${e(c.problem)}</p>
<p class="feat-r">${e(c.result)}</p>
<p class="feat-acts">${f.extra ? (f.extra[1].startsWith("case:") ? `<a class="try" href="#case-${f.extra[1].slice(5)}" data-case="${f.extra[1].slice(5)}" data-show="widget">${e(f.extra[0])}</a>` : `<a class="try" href="${f.extra[1]}">${e(f.extra[0])}</a>`) : ""}<a class="more" href="#case-${f.id}" data-case="${f.id}" aria-label="Read the case study: ${e(c.title)}">Read the case study</a></p>
</article>`;
};
const project = (p) => `<article class="proj${p.tall ? " tall" : ""}${p.flagship ? " flagship" : ""}${p.more ? " extra" : ""}">
<div class="proj-media">${p.video
    ? `<video muted loop playsinline preload="none" poster="${p.poster}" data-src="${p.video}" data-name="${e(p.name)}" aria-label="Screen recording of ${e(p.name)}"></video><button type="button" class="play" aria-label="Play the recording of ${e(p.name)}"><span>Play demo</span></button><button type="button" class="zoom" aria-label="Watch the recording of ${e(p.name)} full screen">Full screen</button>`
    : p.poster ? `<img src="${p.poster}" alt="Screenshot of ${e(p.name)}" loading="lazy">` : ART[p.art]}</div>
<div class="proj-body">
<p class="proj-k">${e(p.name)} <span>${e(p.kind)}</span></p>
<h3>${e(p.headline)}</h3>
<p>${e(p.what)}</p>
<ul class="chips">${p.facts.map((f) => `<li>${e(f)}</li>`).join("")}</ul>
<p class="links">${p.links.map(([t, u]) => `<a href="${u}" aria-label="${e(t)}: ${e(p.name)}">${e(t)}</a>`).join("")}</p>
</div></article>`;
const pathItem = (r) => `<li><span class="when">${e(r.when)}</span><div><b>${e(r.role)}</b><span>${e(r.org)}</span>${r.note ? `<em>${e(r.note)}</em>` : ""}</div></li>`;
const navLinks = `<a href="#impact">Results</a><a href="#cases">Case studies</a><a href="#work">All work</a><a href="#map">Data engineering</a><a href="#projects">Projects</a><a href="#leading">Leadership</a><a href="#about">About</a>`;
/* results: one card per theme. A lead figure drawn as before and after, one more result, and the rest behind "View more". */
const R = C.results, M = C.method, P = C.platform, W = C.work;
const resItem = (it) => `<li><p class="res-v">${e(it.v)}</p><h4>${it.case ? `<a href="#case-${it.case}" data-case="${it.case}">${e(it.t)}</a>` : e(it.t)}</h4><p class="res-d">${e(it.d)}</p><p class="own">${e(it.own)}</p></li>`;
const theme = (t) => `<article class="res-card" style="--lc:${COL[t.line]}">
<h3><i aria-hidden="true"></i>${e(t.name)}</h3>
<p class="res-big"><span data-count="${t.big}">${t.big}</span>${e(t.unit)}</p>
<p class="res-big-l">${e(t.bigLabel)}</p>
<div class="cmp" role="img" aria-label="${e(t.bars.map(([l, , v]) => l + ": " + v).join(". "))}">${t.bars.map(([l, w, v], i) => `<div class="${i ? "now" : "was"}"><span>${e(l)}</span><i><b style="--w:${w}%"></b></i><em>${e(v)}</em></div>`).join("")}</div>${t.barsNote ? `\n<p class="cmp-note">${e(t.barsNote)}</p>` : ""}
<p class="res-note">${e(t.note)}${t.case ? ` <a href="#case-${t.case}" data-case="${t.case}" aria-label="How this was done: ${e(t.bigLabel)}">How this was done</a>` : ""}</p>
<ul class="res-list">${resItem(t.items[0])}</ul>
<details class="res-more"><summary>View ${t.items.length - 1} more results</summary>
<ul class="res-list">${t.items.slice(1).map(resItem).join("")}</ul>
<p class="res-also">${e(t.also)} <a href="#work">See all work</a></p>
</details>
</article>`;
const ST = { done: "Delivered", wip: "In progress", proto: "Prototype" };
const workCount = W.groups.reduce((n, g) => n + g.items.length, 0);
const workPanel = (g, i) => `<div class="work-panel" role="tabpanel" id="wp-${i}" aria-labelledby="wt-${i}"${i ? " data-off" : ""}>
<h3 class="work-h">${e(g.name)}</h3>
<table><thead><tr><th scope="col">Work</th><th scope="col">Built for</th><th scope="col">What it solved</th><th scope="col">Status</th></tr></thead>
<tbody>${g.items.map(([n, f, w, s, c]) => `<tr><th scope="row">${c ? `<a href="#case-${c}" data-case="${c}">${e(n)}</a>` : e(n)}</th><td class="for">${e(f)}</td><td>${e(w)}</td><td><span class="wst ${s}">${ST[s]}</span></td></tr>`).join("")}</tbody></table>
</div>`;
const caseData = Object.fromEntries(Object.entries(C.cases).map(([id, c]) => {
  const l = lineOfCase[id], i = l.stops.indexOf(id);
  return [id, { ...c, line: c.lineName || l.name, color: COL[l.id], widget: c.widget || "", check: c.check ? CHECKS[c.check] : null, prev: i > 0 ? l.stops[i - 1] : null, next: i >= 0 ? l.stops[i + 1] || null : null }];
}));

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(S.title)}</title>
<meta name="description" content="${e(S.description)}">
<link rel="canonical" href="${S.url}/">
<meta name="author" content="${e(S.name)}">
<meta name="robots" content="index, follow, max-image-preview:large">
${S.googleVerification ? `<meta name="google-site-verification" content="${e(S.googleVerification)}">` : ""}${S.bingVerification ? `<meta name="msvalidate.01" content="${e(S.bingVerification)}">` : ""}
<script type="application/ld+json">${JSON.stringify(LD).replace(/</g, "\\u003c")}</script>
<meta property="og:type" content="profile">
<meta property="og:site_name" content="${e(S.name)}">
<meta property="og:locale" content="en_GB">
<meta property="profile:first_name" content="Md.">
<meta property="profile:last_name" content="Zubayer">
<meta property="og:title" content="${e(S.title)}">
<meta property="og:description" content="${e(S.description)}">
<meta property="og:url" content="${S.url}/">
<meta property="og:image" content="${S.url}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${e(S.name)}, ${e(S.role)}: portfolio home page with a working dashboard">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(S.title)}">
<meta name="twitter:description" content="${e(S.description)}">
<meta name="twitter:image" content="${S.url}/assets/og.png">
<link rel="icon" href="assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/styles.css">
<script>document.documentElement.className="js"</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="brand" href="./"><span class="mark" aria-hidden="true">MZ</span>${e(S.name)}</a>
<nav class="nav" aria-label="Sections">${navLinks}</nav>
<a class="cta" href="#contact">Contact</a>
<details class="menu"><summary>Menu</summary><nav aria-label="Sections, small screens">${navLinks}<a href="#contact">Contact</a></nav></details>
</div>
</header>

<main id="main">
<div class="hero"><div class="wrap">
<div class="hero-grid">
<div class="hero-copy">
<div class="who"><img src="assets/zubayer.jpg" alt="Portrait of Md. Zubayer" width="640" height="800"><p><b>${e(S.name)}</b><span>${e(S.role)}</span></p></div>
<h1>${e(H.h1)}</h1>
<p class="intro">${e(H.intro)}</p>
<ul class="proof">${H.chips.map(([v, t]) => `<li><b>${e(v)}</b> ${e(t)}</li>`).join("")}</ul>
<p class="actions"><a class="btn" href="#cases">Explore my work</a><a class="btn ghost" href="${S.cv}" download>Download CV</a></p>
<p class="reach"><a href="${S.linkedin}">LinkedIn</a><a href="${S.github}">GitHub</a><a href="mailto:${S.email}">${S.email}</a></p>
</div>
<div>
<div class="demo" id="demo">
<div class="demo-head"><p class="demo-tag">Interactive demo on synthetic data. Change the zone or period, or select a figure.</p><h2>${e(H.demoTitle)}</h2></div>
<div class="demo-ctl">
<div class="seg" role="group" aria-label="Zone" data-seg="zone"></div>
<div class="seg" role="group" aria-label="Period" data-seg="days"></div>
</div>
<p class="brief" data-brief aria-live="polite"></p>
<div class="kpis" role="group" aria-label="Figures. Select one to chart it.">
${kpi("p", "Parcels processed")}${kpi("sr", "Delivery success")}${kpi("bl", "Backlog aged 3+ days")}${kpi("fa", "First attempt in 24 h")}
</div>
<div class="chart-box">
<div class="chart-top"><span class="chart-title">Parcels processed, by day</span><span class="chart-hint">Select a figure above to chart it</span></div>
<div class="chart"><svg viewBox="0 0 560 190"></svg><div class="tip" role="status"></div></div>
<table class="sr" data-sr></table>
</div>
<details class="rank"><summary>See the hub ranking behind this</summary>
<table class="hubs">
<caption>Backlog now, as a share of that hub's average daily volume in the selected period</caption>
<thead><tr><th scope="col">Hub</th><th scope="col" class="opt">Zone</th><th scope="col">Backlog</th><th scope="col">Share of a day</th><th scope="col">Success</th></tr></thead>
<tbody></tbody>
</table></details>
</div>
<p class="demo-note">Arrows compare with the previous <span data-days>14</span> days. The dashed line is the average for the period. <a href="planner/">Try the workforce planning simulator</a></p>
</div>
</div>
</div>
<svg class="hero-lines" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
${Object.entries(COL).map(([id, c], i) => `<path d="M0 ${8 + i * 8}H1200" stroke="${c}" stroke-width="3"/><circle class="pulse" r="3" fill="#fff"><animateMotion dur="${9 + i * 2}s" begin="${i * 1.3}s" repeatCount="indefinite" path="M0 ${8 + i * 8}H1200"/></circle>`).join("")}
</svg>
</div>

<section class="wrap" id="impact">
<div class="sec-head"><h2>${e(R.title)}</h2>
<p>${e(R.intro)}</p></div>
<div class="res">${R.themes.map(theme).join("\n")}</div>
<aside class="breadth"><div><h3>${e(R.breadth.title)}</h3><p>${e(R.breadth.text)} <a href="#projects">See the projects</a></p></div>
<ul class="tags">${R.breadth.tags.map((t) => `<li>${e(t)}</li>`).join("")}</ul></aside>
</section>

<div class="dark"><section class="wrap" id="cases">
<div class="sec-head"><h2>Selected case studies</h2>
<p>Three problems from my current role. Company data stays private, so each case shows the method, the outcome and a working example on invented data. The two models are also <a href="benchmark/">tested in the open on synthetic data</a>.</p></div>
<div class="feats">${C.featured.map(featured).join("\n")}</div>
</section></div>

<section class="wrap" id="work">
<div class="sec-head"><h2>${e(W.title)}</h2>
<p>${e(W.intro)}</p></div>
<div class="work">
<div class="work-tabs" role="tablist" aria-label="${workCount} pieces of work, grouped by who they were for">${W.groups.map((g, i) => `<button type="button" role="tab" id="wt-${i}" aria-controls="wp-${i}" aria-selected="${i ? "false" : "true"}"${i ? ` tabindex="-1"` : ""}>${e(g.name)} <span>${g.items.length}</span></button>`).join("")}</div>
${W.groups.map(workPanel).join("\n")}
</div>
</section>

<div class="band"><section class="wrap map" id="map">
<div class="sec-head"><h2>${e(P.title)}</h2>
<p>${e(P.intro)}</p></div>
<dl class="de-stats">${P.stats.map(([v, t]) => `<div><dt>${e(v)}</dt><dd>${e(t)}</dd></div>`).join("")}</dl>
${mapSvg()}
${mapList()}
<p class="map-key">
<span class="only-wide"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.5" fill="#fff" stroke="#33404f" stroke-width="3.5"/></svg>In daily use</span>
<span class="only-wide"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6.5" fill="#fff" stroke="#33404f" stroke-width="3.5" stroke-dasharray="3.4 2.6"/></svg>Working prototype</span>
</p>
<div class="de-facts">${P.facts.map(([t, d]) => `<div><h3>${e(t)}</h3><p>${e(d)}</p></div>`).join("")}</div>
<ul class="tags de-stack" aria-label="Tools">${P.stack.map((t) => `<li>${e(t)}</li>`).join("")}</ul>
</section></div>

<section class="wrap" id="projects">
<div class="sec-head"><h2>Selected independent projects</h2>
<p>Questions I wanted answered, built end to end in my own time. Each card says whether it runs on public or synthetic data.</p></div>
<div class="projs">${C.projects.map(project).join("\n")}</div>
<p class="all-proj"><button type="button" aria-expanded="false">View all ${C.projects.length} projects</button></p>
<p class="pager" hidden><button type="button" data-step="-1" aria-label="Previous project">Previous</button><span aria-live="polite"></span><button type="button" data-step="1" aria-label="Next project">Next</button></p>
</section>

<div class="band"><section class="wrap" id="leading">
<div class="sec-head"><h2>How I lead the analytics team</h2></div>
<div class="flow">
<h3>${e(M.title)}</h3>
<ol>${M.steps.map(([t, d]) => `<li><b>${e(t)}</b><span>${e(d)}</span></li>`).join("")}</ol>
<dl class="flow-roles">${M.roles.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join("")}</dl>
</div>
<div class="lead">
<article class="decision">
<p class="dec-k">${e(C.decision.kicker)}</p>
<h3>${e(C.decision.title)}</h3>
<dl>${C.decision.steps.map(([t, d]) => `<div><dt>${e(t)}</dt><dd>${e(d)}</dd></div>`).join("")}</dl>
<a href="#case-${C.decision.case}" data-case="${C.decision.case}">Read the ${e(C.cases[C.decision.case].name.toLowerCase())} case study</a>
</article>
<div class="lead-grid">${C.leading.map(([t, d]) => `<div><h3>${e(t)}</h3><p>${e(d)}</p></div>`).join("")}</div>
</div>
</section></div>

<section class="wrap" id="about">
<div class="about-grid">
<img src="assets/zubayer-about.jpg" alt="Md. Zubayer standing outside an office building" width="720" height="900" loading="lazy">
<div>
<blockquote>${e(C.about.quote)}</blockquote>
<div class="about-text">${C.about.body.map((p) => `<p>${e(p)}</p>`).join("")}</div>
<h3 class="cv-h">Professional experience</h3>
<ol class="path">${C.about.path.map(pathItem).join("")}</ol>
<div class="cv-two">
<div><h3 class="cv-h">Commercial results before CarryBee</h3>
<dl class="before">${C.before.map(([v, t]) => `<div><dt>${e(v)}</dt><dd>${e(t)}</dd></div>`).join("")}</dl></div>
<div><h3 class="cv-h">Education</h3>
<ol class="path plain">${C.about.education.map(pathItem).join("")}</ol></div>
</div>
</div>
</div>
</section>

<div class="contact"><section class="wrap" id="contact">
<h2>Let's talk</h2>
<p>I'm open to conversations about analytics leadership roles and data projects, in Bangladesh or abroad. Email is the fastest way to reach me.</p>
<p class="ways"><a class="btn" href="mailto:${S.email}">${S.email}</a><a href="${S.linkedin}">LinkedIn</a><a href="${S.github}">GitHub</a><a href="${S.cv}" download>Download CV</a></p>
</section></div>
</main>
<footer><div class="wrap"><span>${e(S.name)} (${e(S.alsoKnownAs[0])}), Dhaka, Bangladesh</span><span>Designed and built by me. <a href="${S.github}">See my GitHub</a></span></div></footer>

<dialog id="case" aria-labelledby="case-title">
<div class="case-top"><p class="case-line"><i></i><span data-f="line"></span><em data-f="state"></em></p><button type="button" class="case-x" aria-label="Close case study">Close</button></div>
<h2 id="case-title" data-f="title"></h2>
<dl class="case-body">
<dt>The problem</dt><dd data-f="problem"></dd>
<dt>What I built</dt><dd data-f="built"></dd>
<dt data-x="widget"></dt><dd data-f="widget" class="case-widget"></dd>
<dt>How it works</dt><dd><ul data-f="how"></ul></dd>
<dt data-x="check">Tested on synthetic data</dt><dd data-f="check" class="case-check"></dd>
<dt data-x="example">An example, with invented figures</dt><dd data-f="example"></dd>
<dt>The result</dt><dd data-f="result"></dd>
<dt>My part</dt><dd data-f="role"></dd>
<dt>Built with</dt><dd data-f="stack"></dd>
</dl>
<div class="case-nav"><button type="button" data-go="prev"></button><button type="button" data-go="next"></button></div>
</dialog>
<script type="application/json" id="case-data">${JSON.stringify(caseData).replace(/</g, "\\u003c")}</script>
<script type="application/json" id="risk-data">${JSON.stringify(BENCH.churn.example).replace(/</g, "\\u003c")}</script>
<script src="assets/demo.js" defer></script>
<script src="assets/site.js" defer></script>
</body>
</html>
`;

/* ---------- write ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
fs.cpSync(path.join(__dirname, "static"), OUT, { recursive: true });
for (const f of ["styles.css", "demo.js", "site.js"]) fs.copyFileSync(path.join(__dirname, "src", f), path.join(OUT, "assets", f));
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.mkdirSync(path.join(OUT, "benchmark"), { recursive: true });
fs.writeFileSync(path.join(OUT, "benchmark", "index.html"), BM.render({ ...BENCH, site: C.site, versions: "Python 3.11, numpy 2.3, pandas 3.0 and scikit-learn 1.7" }));
for (const f of ["churn_benchmark.py", "forecast_benchmark.py", "requirements.txt"]) fs.copyFileSync(path.join(__dirname, "benchmarks", f), path.join(OUT, "benchmark", f));
for (const f of ["churn.json", "forecast.json"]) fs.copyFileSync(path.join(__dirname, "benchmarks", "results", f), path.join(OUT, "benchmark", f));
if (C.site.domainLive) fs.writeFileSync(path.join(OUT, "CNAME"), C.site.domain); // no line break: this is how GitHub itself writes the file
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
// for search engines: what may be crawled, and the list of pages with the day they were built
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${S.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [["/", "1.0"], ["/planner/", "0.8"], ["/benchmark/", "0.8"]].map(([u, p]) => `<url><loc>${S.url}${u}</loc><lastmod>${today}</lastmod><priority>${p}</priority></url>`).join("\n") + "\n</urlset>\n");
fs.writeFileSync(path.join(OUT, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | ${e(S.name)}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/styles.css"></head><body><header class="top"><div class="wrap"><a class="brand" href="/"><span class="mark" aria-hidden="true">MZ</span>${e(S.name)}</a></div></header><main class="wrap" style="padding-block:72px"><h1>That page is not here.</h1><p style="margin-top:14px">The address may have changed. <a href="/">Go to the home page</a>, or open the <a href="/planner/">planner</a> or the <a href="/benchmark/">model benchmark</a>.</p></main></body></html>\n`);
// the planner is a static file: give it the same search and sharing tags
const pl = path.join(OUT, "planner", "index.html");
fs.writeFileSync(pl, fs.readFileSync(pl, "utf8").replace("<link rel=\"icon\"", `<link rel="canonical" href="${S.url}/planner/">\n<meta name="author" content="${e(S.name)}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="Forecast and capacity planner | ${e(S.name)}">\n<meta property="og:description" content="Forecast parcel demand for a hub, set it against delivery agent capacity, and see how many agents to hire and when. Interactive, on synthetic data.">\n<meta property="og:url" content="${S.url}/planner/">\n<meta property="og:image" content="${S.url}/assets/media/planner.jpg">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon"`));
console.log("built", OUT, (html.length / 1024).toFixed(1) + " KB");
