// The benchmark page. Every figure is read from benchmarks/results/*.json, which the two Python scripts write.
const e = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const nf = (n) => new Intl.NumberFormat("en-US").format(n);
const pct = (x, d = 1) => (100 * x).toFixed(d) + "%";
const day = (s) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(s + "T00:00:00Z"));
const INK = "#0b1526", MUTED = "#586474", RULE = "#e9edf2", GREEN = "#00a886", BLUE = "#257de0", ORANGE = "#f47230", GREY = "#6b7686";

// churn rate by score decile, with the overall rate as a dashed line
function decileChart(C, wide) {
  const W = wide ? 680 : 380, H = wide ? 280 : 260, L = 44, R = 12, T = 22, B = 46, pw = W - L - R, ph = H - T - B;
  const top = 0.5, y = (v) => T + ph - ph * v / top, bw = pw / 10, base = C.setup.test.rate;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of merchant-weeks that ended in churn, by tenth of each week's list. The top tenth: ${pct(C.deciles[0].rate)}. Overall: ${pct(base)}.">`;
  for (let v = 0; v <= top + 1e-9; v += 0.1) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${RULE}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${Math.round(v * 100)}%</text>`;
  C.deciles.forEach((d, i) => {
    const x = L + i * bw + 3, h = ph * d.rate / top;
    s += `<path d="M${x} ${T + ph}V${y(d.rate) + 4}a4 4 0 0 1 4-4h${bw - 14}a4 4 0 0 1 4 4V${T + ph}z" fill="${GREEN}"><title>Tenth ${d.decile}: ${pct(d.rate)} left (${nf(d.churned)} of ${nf(d.merchant_weeks)} merchant-weeks)</title></path>`;
    s += `<text x="${x + (bw - 6) / 2}" y="${H - B + 17}" text-anchor="middle" class="ax">${i === 0 ? (wide ? "Top 10%" : "Top") : d.decile}</text>`;
    if (i < 2) s += `<text x="${x + (bw - 6) / 2}" y="${y(d.rate) - 6}" text-anchor="middle" class="lab">${pct(d.rate)}</text>`;
  });
  s += `<line x1="${L}" x2="${W - R}" y1="${y(base)}" y2="${y(base)}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W - R}" y="${y(base) - 7}" text-anchor="end" class="lab">All merchant-weeks: ${pct(base)}</text>`;
  s += `<text x="${L + pw / 2}" y="${H - 6}" text-anchor="middle" class="ax">Each week's list in tenths, highest risk score first</text>`;
  return s + "</svg>";
}

// forecast error by how far ahead, one line per method
function horizonChart(F, wide) {
  const W = wide ? 680 : 380, H = wide ? 290 : 270, L = 44, R = wide ? 150 : 122, T = 16, B = 46, pw = W - L - R, ph = H - T - B;
  const top = 0.18, y = (v) => T + ph - ph * v / top, x = (i) => L + 14 + (pw - 28) * i / 3;
  const rows = [["last_month", "Baseline", GREY], ["trend_weekday", wide ? "Candidate A" : "A", BLUE], ["calendar_regression", wide ? "Candidate B" : "B", ORANGE]];
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Weekly forecast error by how far ahead, for the baseline and the two candidates. The table below has every figure.">`;
  for (let v = 0; v <= top + 1e-9; v += 0.03) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="${RULE}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${Math.round(v * 100)}%</text>`;
  F.buckets.forEach((b, i) => { s += `<text x="${x(i)}" y="${H - B + 17}" text-anchor="middle" class="ax">${wide ? b : b.replace("Weeks ", "").replace(" to ", "-")}</text>`; });
  s += `<text x="${L + pw / 2}" y="${H - 6}" text-anchor="middle" class="ax">${wide ? "How far ahead the forecast looks" : "Weeks ahead"}</text>`;
  const ends = rows.map(([k]) => y(F.report[k].by_horizon[3])); // keep end labels from touching
  const order = ends.map((v, i) => i).sort((a, b) => ends[a] - ends[b]);
  for (let k = 1; k < order.length; k++) if (ends[order[k]] - ends[order[k - 1]] < 17) ends[order[k]] = ends[order[k - 1]] + 17;
  rows.forEach(([k, name, col], r) => {
    const v = F.report[k].by_horizon;
    s += `<path d="M${v.map((p, i) => x(i) + " " + y(p).toFixed(1)).join("L")}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    v.forEach((p, i) => { s += `<circle cx="${x(i)}" cy="${y(p).toFixed(1)}" r="4.5" fill="${col}" stroke="#fff" stroke-width="2"><title>${F.labels[k]}, ${F.buckets[i].toLowerCase()}: ${pct(p)}</title></circle>`; });
    s += `<text x="${W - R + 12}" y="${ends[r] + 4}" class="lab"><tspan fill="${col}">&#9679;</tspan> ${e(name)} ${pct(v[3])}</text>`;
  });
  return s + "</svg>";
}
const both = (fn, data) => `<div class="fig wide">${fn(data, true)}</div><div class="fig narrow">${fn(data, false)}</div>`;

exports.render = function ({ churn: C, fc: F, site: S, versions }) {
  const ct = C.test, cs = C.setup, model = ct[C.chosen], rule = ct[C.best_rule], hi = C.bands[0], low = C.bands[2];
  const cal = Math.max(...C.bands.map((b) => Math.abs(b.rate - b.predicted)));
  const crow = (name, r, cls = "") => `<tr${cls ? ` class="${cls}"` : ""}><th scope="row">${name}</th><td>${pct(r.precision_top10)}</td><td>${pct(r.recall_top10)}</td><td>${r.lift_top10.toFixed(1)}x</td><td class="opt">${r.roc_auc.toFixed(3)}</td><td class="opt">${r.avg_precision.toFixed(3)}</td></tr>`;
  const none = { precision_top10: cs.test.rate, recall_top10: 0.10, lift_top10: 1, roc_auc: 0.5, avg_precision: cs.test.rate };
  const ex = C.example, pts = (v) => (v >= 0 ? "+" : "\u2212") + Math.abs(v).toFixed(1) + " points";
  const fr = F.report, fs = F.setup, base = fr.last_month, pick = fr[F.chosen], other = fr[F.chosen === "calendar_regression" ? "trend_weekday" : "calendar_regression"];
  const frow = (k, tag = "") => { const r = fr[k]; return `<tr${k === F.chosen ? ' class="pick"' : ""}><th scope="row">${e(F.labels[k])}${tag}</th><td>${pct(r.weekly_wape)}</td><td class="opt">${pct(r.by_horizon[0])}</td><td class="opt">${pct(r.by_horizon[1])}</td><td class="opt">${pct(r.by_horizon[2])}</td><td>${pct(r.by_horizon[3])}</td><td class="opt">${pct(r.daily_wape)}</td><td class="opt">${(r.bias >= 0 ? "+" : "\u2212") + pct(Math.abs(r.bias))}</td><td>${k === "last_month" ? "" : Math.abs(r.vs_last_month) < 0.005 ? "Same" : pct(Math.abs(r.vs_last_month), 0) + (r.vs_last_month > 0 ? " lower" : " higher")}</td></tr>`; };
  const A = fr.trend_weekday;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Model benchmark on synthetic data | ${e(S.name)}</title>
<meta name="description" content="How I test a churn model and a demand forecast: time-based splits, simple baselines, precision at the top of the list, error by horizon. Simulated data, with the code to re-run it.">
<link rel="canonical" href="${S.url}/benchmark/">
<meta name="author" content="${e(S.name)}">
<meta property="og:type" content="article">
<meta property="og:title" content="Model benchmark on synthetic data | ${e(S.name)}">
<meta property="og:description" content="How I test a churn model and a demand forecast: time-based splits, simple baselines and error by horizon, with the code to re-run it.">
<meta property="og:url" content="${S.url}/benchmark/">
<meta property="og:image" content="${S.url}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/styles.css">
<style>
.bm-head { background: var(--ink); color: var(--on-dark); }
.bm-head .wrap { padding-block: 1.875rem 2.125rem; }
.bm-head h1 { color: #fff; font-size: clamp(1.7rem, 3.2vw, 2.4rem); line-height: 1.15; max-width: 24ch; }
.bm-head p { margin-top: 0.625rem; max-width: 72ch; }
.bm-head .tag { font-size: 0.875rem; font-weight: 700; color: var(--amber); margin: 0 0 0.5rem; }
.jump { display: flex; flex-wrap: wrap; gap: 0.5rem 0.625rem; margin-top: 1.125rem !important; }
.jump a { color: #fff; font-weight: 700; font-size: 0.9375rem; text-decoration: none; border: 0.09375rem solid rgba(255,255,255,.4); border-radius: 0.5rem; padding: 0.5625rem 0.875rem; min-height: 2.625rem; }
.jump a:hover { border-color: #fff; background: rgba(255,255,255,.08); }
.bm { max-width: 56.25rem; padding-block: 1.75rem 4rem; }
.bm > section { padding-block: 0; margin-top: 2.75rem; scroll-margin-top: 4.75rem; }
.bm h2 { font-size: clamp(1.4rem, 2.4vw, 1.8rem); line-height: 1.2; }
.bm h3 { font: 700 1.05rem/1.3 var(--body); letter-spacing: 0; margin-top: 1.75rem; }
.bm p, .bm ul { margin-top: 0.75rem; max-width: 72ch; }
.bm ul { padding-left: 1.25rem; } .bm li { margin-top: 0.375rem; }
.sum { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.125rem; }
.sum a { display: block; background: var(--surface); border: 0.0625rem solid var(--rule); border-top: 0.3125rem solid var(--lc); border-radius: 0.75rem; padding: 1rem 1.25rem 1.125rem; text-decoration: none; color: var(--text); }
.sum a:hover { border-color: var(--lc); }
.sum h2 { font: 700 1rem/1.3 var(--body); letter-spacing: 0; }
.sum dl { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.75rem; margin: 0.625rem 0 0; }
.sum dt { font: 600 1.9rem/1 var(--display); color: var(--ink); letter-spacing: -0.02em; }
.sum dd { margin: 0.3125rem 0 0; font-size: 0.90625rem; line-height: 1.4; }
.sum-tag { font-size: 0.84375rem; font-weight: 700; color: var(--muted); margin: 0 0 0.625rem !important; }
.first { background: var(--surface); border: 0.0625rem solid var(--rule); border-left: 0.375rem solid var(--amber); border-radius: 0.75rem; padding: 1.125rem 1.375rem 1.25rem; }
.first h2 { font: 700 1.05rem/1.3 var(--body); letter-spacing: 0; }
.setup { margin: 0.875rem 0 0; display: grid; grid-template-columns: 10.625rem minmax(0, 1fr); border-top: 0.0625rem solid var(--rule); }
.setup dt, .setup dd { margin: 0; padding: 0.5625rem 0; border-bottom: 0.0625rem solid var(--rule); }
.setup dt { font-weight: 700; color: var(--ink); font-size: 0.9375rem; padding-right: 0.875rem; }
.tbl { margin-top: 0.875rem; background: var(--surface); border: 0.0625rem solid var(--rule); border-radius: 0.75rem; overflow-x: auto; }
.bt { width: 100%; border-collapse: collapse; font-size: 0.9375rem; }
.bt caption { text-align: left; font-weight: 700; color: var(--ink); padding: 0.875rem 1rem 0.5rem; }
.bt th, .bt td { padding: 0.5625rem 0.75rem; text-align: right; border-top: 0.0625rem solid var(--rule-soft); }
.bt thead th { font-size: 0.8125rem; font-weight: 600; color: var(--muted); vertical-align: bottom; line-height: 1.3; }
.bt tbody th { font-weight: 600; color: var(--ink); }
.bt th:first-child { text-align: left; padding-left: 1rem; min-width: 12.875rem; } .bt td { white-space: nowrap; } .bt td:last-child, .bt th:last-child { padding-right: 1rem; }
.bt .pick th, .bt .pick td { background: #fff7e6; font-weight: 700; color: var(--ink); }
.bt small { display: block; font-weight: 500; color: var(--muted); font-size: 0.8125rem; }
.fig { margin-top: 0.875rem; background: var(--surface); border: 0.0625rem solid var(--rule); border-radius: 0.75rem; padding: 1rem 0.875rem 0.625rem; }
.fig svg { width: 100%; height: auto; display: block; }
.fig .ax { font: 500 0.78125rem var(--body); fill: var(--muted); } .fig .lab { font: 700 0.78125rem var(--body); fill: var(--ink); }
.fig.narrow { display: none; }
.figcap { font-weight: 700; color: var(--ink); margin-top: 1.375rem !important; }
.read { background: #fff7e6; border-left: 0.25rem solid var(--amber); border-radius: 0 0.5rem 0.5rem 0; padding: 0.75rem 1rem; color: var(--ink); }
.code { background: var(--ink); color: #e6edf7; border-radius: 0.625rem; padding: 0.875rem 1rem; font: 500 0.875rem/1.6 ui-monospace, Consolas, monospace; overflow-x: auto; margin-top: 0.75rem; white-space: pre; }
.files { list-style: none; padding: 0 !important; display: flex; flex-wrap: wrap; gap: 0.5rem 0.625rem; }
.files li { margin: 0; }
.files a { display: inline-block; font-weight: 700; font-size: 0.90625rem; text-decoration: none; color: var(--ink); border: 0.09375rem solid var(--rule); background: var(--surface); border-radius: 0.5rem; padding: 0.5625rem 0.8125rem; min-height: 2.5rem; }
.files a:hover { border-color: var(--ink); }
.up { color: #a8430f; font-weight: 700; } .dn { color: #00705a; font-weight: 700; }
@media (max-width: 880px) { .bt .opt { display: none; } }
@media (max-width: 700px) {
  .fig.wide { display: none; } .fig.narrow { display: block; }
  .bt .opt { display: none; } .bt { font-size: 0.875rem; } .bt th, .bt td { padding-inline: 0.5rem; } .bt th:first-child { min-width: 0; padding-left: 0.75rem; } .bt td { white-space: normal; } .bt th, .bt td { padding-inline: 0.375rem; } .bt td:last-child, .bt th:last-child { padding-right: 0.75rem; } .bt tbody small { display: none; }
  .sum { grid-template-columns: minmax(0, 1fr); }
  .setup { grid-template-columns: minmax(0, 1fr); } .setup dt { border-bottom: 0; padding-bottom: 0; } .setup dd { padding-top: 0.125rem; }
  .top .cta.keep { display: inline-block; padding: 0.5rem 0.75rem; font-size: 0.90625rem; }
}
@media (max-width: 400px) { .bt { font-size: 0.8125rem; } .bt thead th { font-size: 0.75rem; overflow-wrap: anywhere; } .bt th, .bt td { padding-inline: 0.25rem; } }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
<a class="brand" href="../"><span class="mark" aria-hidden="true">MZ</span>${e(S.name)}</a>
<a class="cta keep" href="../#cases">Back to the portfolio</a>
</div></header>
<main id="main">
<div class="bm-head"><div class="wrap">
<p class="tag">Synthetic data. Not company results.</p>
<h1>How I test a churn model and a demand forecast</h1>
<p>The models I run at work are trained on company data, so their detailed results stay private. This page applies the same testing method to simulated data that anyone can re-run. Every number below was produced by the two scripts linked at the end.</p>
<p class="jump"><a href="#churn">Churn model</a><a href="#forecast">Demand forecast</a><a href="#run">Run it yourself</a></p>
</div></div>
<div class="wrap bm">
<p class="sum-tag">The short version. Synthetic benchmark results, not company results.</p>
<div class="sum">
<a href="#churn" style="--lc:${GREEN}"><h2>Churn prediction</h2><dl><div><dt>${model.lift_top10.toFixed(1)}x</dt><dd>better than calling merchants at random</dd></div><div><dt>${pct(model.precision_top10)}</dt><dd>of each week's top 10% went on to leave</dd></div></dl></a>
<a href="#forecast" style="--lc:${ORANGE}"><h2>Demand forecasting</h2><dl><div><dt>${pct(pick.vs_last_month, 0)}</dt><dd>lower weekly error than last month's volume</dd></div><div><dt>${pct(pick.weekly_wape)}</dt><dd>weekly error (WAPE), 17 weeks ahead</dd></div></dl></a>
</div>
<div class="first">
<h2>Read this first</h2>
<ul>
<li>The merchants and hubs are simulated. The results show that the testing method is sound. They say nothing about how the models perform at CarryBee.</li>
<li>I wrote both the simulator and the models, so the models have an easier job here than on real data. To keep the test honest, part of each simulation is hidden from them: merchants who leave with no warning, local disruptions at hubs, and festivals that are stronger or weaker each year.</li>
<li>Nothing was tuned on the test periods. The model and the cut-offs were chosen on earlier periods, then applied once.</li>
</ul>
</div>

<section id="churn">
<h2>Churn model: which merchants are about to stop ordering</h2>
<dl class="setup">
<dt>Data</dt><dd>${nf(cs.merchants)} simulated merchants over ${cs.days} days, which is ${(cs.merchant_days / 1e6).toFixed(2)} million merchant-days of orders, failed deliveries and returns.</dd>
<dt>Churned means</dt><dd>${cs.silent_days} days in a row with no order.</dd>
<dt>What is predicted</dt><dd>Whether that silence starts by the end of the next ${cs.window_days} days. It may already have started: in ${pct(cs.test.already_silent_share, 0)} of the positive cases the merchant never ordered again after the scoring day. Its last order was within the past ${cs.active_days} days, so on that day nobody could yet know it was the last.</dd>
<dt>Who is scored</dt><dd>Every merchant with an order in the last ${cs.active_days} days and at least ${cs.tenure_days} days as a customer, once a week. One row is one merchant in one week: a merchant-week.</dd>
<dt>Inputs</dt><dd>${cs.features}, all taken from the merchant's own history up to the scoring day: the drop in orders, days since the last order, active days, failed deliveries, returns, size and time as a customer.</dd>
<dt>Split by time</dt><dd>Trained on the first ${cs.train.snapshots} weeks (${nf(cs.train.rows)} merchant-weeks). Model and cut-offs chosen on ${cs.valid.snapshots} later weeks (${nf(cs.valid.rows)}). Tested once on the final ${cs.test.snapshots} weeks. The blocks are 60 days apart, so every training outcome was known before the next block began.</dd>
<dt>Test set</dt><dd>${nf(cs.test.rows)} merchant-weeks from ${nf(cs.test.merchants)} merchants. ${nf(cs.test.churned)} of those merchant-weeks are positive, and they come from ${nf(cs.test.leavers)} merchants, because a merchant on its way out is scored in more than one week. The figures below count merchant-weeks unless they say otherwise.</dd>
</dl>

<h3>Does the model beat a simple rule?</h3>
<p>The account team can call about one merchant in ten each week. So the top 10% is picked inside each week, as the team would work it, and the test is how many of those really leave.</p>
<div class="tbl"><table class="bt">
<caption>Test weeks. ${pct(cs.test.rate)} of merchant-weeks ended in churn.</caption>
<thead><tr><th scope="col">Method</th><th scope="col">Left, among each week's top 10%</th><th scope="col">Share of all churn cases reached</th><th scope="col">Against no model</th><th scope="col" class="opt">ROC AUC</th><th scope="col" class="opt">PR AUC</th></tr></thead>
<tbody>
${crow("No model: any 10%", none)}
${crow("Rule: longest since the last order", ct.rule_recency)}
${crow("Rule: biggest drop in orders <small>the best simple rule</small>", ct.rule_drop)}
${crow("Logistic regression", ct.logistic)}
${crow("Gradient boosting <small>chosen on the earlier weeks</small>", ct.boosting, "pick")}
</tbody></table></div>
<p class="read">With no model, ${Math.round(100 * cs.test.rate)} of every 100 calls in a week reach a merchant who is about to leave. The best simple rule makes it ${Math.round(100 * rule.precision_top10)}. The model makes it ${Math.round(100 * model.precision_top10)}, and its lists reach ${pct(model.recall_top10, 0)} of all churn cases. Counting each merchant once: ${nf(cs.test.leavers_listed)} of the ${nf(cs.test.leavers)} merchants who left (${pct(cs.test.share_of_leavers_listed, 0)}) were on the list in at least one week while they were on their way out.</p>
<p>Week by week across the ${C.weekly_precision_top10.weeks} test weeks, that ${Math.round(100 * model.precision_top10)}% ranged from ${pct(C.weekly_precision_top10.min, 0)} to ${pct(C.weekly_precision_top10.max, 0)}. The logistic model lost to the simple rule at the top of the list. I report it because a benchmark that only shows winners is not a benchmark.</p>

<p class="figcap">Share of merchant-weeks that ended in churn, by risk score</p>
${both(decileChart, C)}

<h3>Do the risk bands hold up?</h3>
<p>The sales team works from three bands. The cut-offs were fixed on the earlier weeks and applied unchanged to the test weeks.</p>
<div class="tbl"><table class="bt">
<thead><tr><th scope="col">Band</th><th scope="col">Share of merchant-weeks</th><th scope="col">Model expected to leave</th><th scope="col">Actually left</th><th scope="col">Share of all churn cases</th></tr></thead>
<tbody>${C.bands.map((b) => `<tr><th scope="row">${b.band}</th><td>${pct(b.share)}</td><td>${pct(b.predicted)}</td><td>${pct(b.rate)}</td><td>${pct(b.share_of_churn)}</td></tr>`).join("")}</tbody></table></div>
<p>Expected and actual rates agree within ${(100 * cal).toFixed(0)} points in every band, so a score can be read as a probability. A High band merchant is about ${Math.round(hi.rate / low.rate)} times as likely to leave as a Low band one.</p>

<h3>How one score is explained</h3>
<p>Merchant ${nf(ex.merchant)} is the middle merchant of the High band in the last test week, picked by that rule before I looked at it. The average merchant's risk is ${pct(ex.base_prob, 0)}. This one scored ${pct(ex.score, 0)}.</p>
<div class="tbl"><table class="bt">
<thead><tr><th scope="col">Reason</th><th scope="col">Effect on the risk</th></tr></thead>
<tbody>${ex.top.map((r) => `<tr><th scope="row">${e(r.text)}</th><td class="${r.points >= 0 ? "up" : "dn"}">${pts(r.points)}</td></tr>`).join("")}
<tr><th scope="row">Everything else</th><td class="${ex.rest_points >= 0 ? "up" : "dn"}">${pts(ex.rest_points)}</td></tr>
<tr class="pick"><th scope="row">Average merchant ${pct(ex.base_prob, 1)}, plus the above</th><td>${pct(ex.score, 1)}</td></tr></tbody></table></div>
<p>Each effect is a SHAP value on the probability scale: the average change in predicted risk when that reason takes this merchant's value, over every combination of the other reasons. With ${cs.features} inputs there are 2,048 combinations, so they are computed exactly, against ${ex.background_rows} training rows as the reference. The effects are signed, and together they add up exactly to the score. ${ex.churned ? "This merchant did go on to leave." : "This merchant did not leave in the following 30 days, which is the more common outcome even in the High band."}</p>

<h3>What this does not show</h3>
<ul>
<li>${pct(low.share_of_churn, 0)} of churn cases sat in the Low band. Merchants who leave with no warning are part of the simulation, and no model finds them.</li>
<li>Even at the top of the list, more than half of the merchants stay. It is a call list, not a verdict.</li>
<li>Real merchants respond to prices, competitors and seasons that are not simulated here.</li>
</ul>
</section>

<section id="forecast">
<h2>Demand forecast: parcels per hub, 17 weeks ahead</h2>
<dl class="setup">
<dt>Data</dt><dd>${fs.hubs} simulated hubs with daily parcel counts for three years, ${day(fs.first_day)} to ${day(fs.last_day)}. The average hub handled about ${nf(Math.round(fs.avg_daily_parcels_per_hub))} parcels a day in the last year.</dd>
<dt>What moves demand</dt><dd>Growth that drifts, a weekday pattern, lifts at the start and end of each month, two festivals a year whose dates move, two sale days, local disruptions and noise.</dd>
<dt>Forecasts</dt><dd>Each forecast covers the next ${fs.horizon_weeks} weeks and uses only the days before it. Forecast dates are four weeks apart.</dd>
<dt>Choosing</dt><dd>${fs.selection_origins} dates, ${day(fs.first_origin)} to ${day(fs.last_selection_origin)}, choose between the candidates. Their last outcome falls on ${day(fs.last_selection_outcome)}.</dd>
<dt>Reporting</dt><dd>${fs.report_origins} later dates, ${day(fs.first_report_origin)} to ${day(fs.last_origin)}, report the result: ${nf(fs.forecasts_scored)} hub-weeks. The first of them is made once every outcome used for choosing is already known, so the choice sees nothing from the reporting period.</dd>
<dt>Error measure</dt><dd>WAPE on weekly totals: the total miss, up or down, as a share of total parcels. Weekly, because agents are planned by the week.</dd>
</dl>

<h3>Does the model beat last month's volume?</h3>
<div class="tbl"><table class="bt">
<caption>Reporting dates. Lower is better.</caption>
<thead><tr><th scope="col">Method</th><th scope="col">Weekly error</th><th scope="col" class="opt">Weeks 1 to 4</th><th scope="col" class="opt">Weeks 5 to 8</th><th scope="col" class="opt">Weeks 9 to 13</th><th scope="col">Weeks 14 to 17</th><th scope="col" class="opt">Daily error</th><th scope="col" class="opt">Bias</th><th scope="col">Against the baseline</th></tr></thead>
<tbody>${frow("last_month", " <small>the baseline</small>")}${frow("same_weekday")}${frow("trend_weekday")}${frow("calendar_regression", " <small>chosen on the earlier dates</small>")}</tbody></table></div>
<p class="read">Carrying last month forward misses by ${pct(base.weekly_wape)} of weekly volume. The chosen model misses by ${pct(pick.weekly_wape)}, which is ${pct(pick.vs_last_month, 0)} lower. On a hub of about ${nf(Math.round(fs.avg_daily_parcels_per_hub))} parcels a day, that is a typical miss of ${nf(Math.round(pick.mae_weekly_per_day))} parcels a day against ${nf(Math.round(base.mae_weekly_per_day))}.</p>

<p class="figcap">Weekly error, by how far ahead the forecast looks</p>
${both(horizonChart, F)}
<p>Error grows with distance for every method. The chosen model goes from ${pct(pick.by_horizon[0])} in the first month to ${pct(pick.by_horizon[3])} in the fourth. The baseline goes from ${pct(base.by_horizon[0])} to ${pct(base.by_horizon[3])}.</p>

<h3>Two results I did not expect</h3>
<ul>
<li><b>Candidate A did worse than the baseline.</b> On the choosing dates it missed by ${pct(F.selection_weekly_wape.trend_weekday)}, against ${pct(F.selection_weekly_wape.calendar_regression)} for Candidate B and ${pct(F.selection_weekly_wape.last_month)} for last month carried forward, so B was chosen. On the reporting dates A missed by ${pct(A.weekly_wape)}, again more than the baseline. Extending the recent trend for 17 weeks compounds its own error: it ran ${pct(A.bias)} too high.</li>
<li><b>The likely range was too narrow.</b> I built a range from past misses that should hold ${pct(F.range.target, 0)} of outcomes. It held ${pct(F.range.actual, 0)} of the ${nf(F.range.checked)} hub-weeks checked. Past misses do not anticipate a disruption or an unusually strong festival. The range was about ${pct(F.range.half_width_weeks_1_4, 0)} either side in weeks 1 to 4 and ${pct(F.range.half_width_weeks_14_17, 0)} in weeks 14 to 17. In planning, this is the case for staffing to the top of the range in festival months, which <a href="../planner/">the planner</a> lets you do.</li>
</ul>

<h3>What this does not show</h3>
<ul>
<li>The calendar model was told the festival dates, as a planner would be. It was not told how strong each festival would be.</li>
<li>Real demand moves for reasons no simulator has: a large client leaving, a price change, a new competitor.</li>
</ul>
</section>

<section id="run">
<h2>Run it yourself</h2>
<p>Both scripts are plain Python and finish in under a minute. The random seed is fixed (${C.seed}), so you get the same numbers.</p>
<div class="code">pip install -r requirements.txt
python churn_benchmark.py
python forecast_benchmark.py</div>
<ul class="files">
<li><a href="churn_benchmark.py" download>churn_benchmark.py</a></li><li><a href="forecast_benchmark.py" download>forecast_benchmark.py</a></li><li><a href="requirements.txt" download>requirements.txt</a></li><li><a href="churn.json" download>Churn results (JSON)</a></li><li><a href="forecast.json" download>Forecast results (JSON)</a></li>
</ul>
<p>The numbers on this page were produced with ${e(versions)}.</p>
</section>
</div>
</main>
<footer><div class="wrap"><span>${e(S.name)}, Dhaka, Bangladesh</span><span><a href="../">Back to the portfolio</a></span></div></footer>
</body>
</html>
`;
};

// The short version shown inside a case study
exports.checks = function ({ churn: C, fc: F }) {
  const m = C.test[C.chosen], r = C.test[C.best_rule], s = C.setup, fr = F.report, pick = fr[F.chosen];
  return {
    churn: {
      intro: `The company model's results stay private. This is the same method on ${nf(s.merchants)} simulated merchants, tested on ${s.test.snapshots} later weeks the model never saw.`,
      rows: [["Merchant-weeks that ended in churn", pct(s.test.rate)], ["Best simple rule: left, among each week's top 10%", pct(r.precision_top10)], ["Model: left, among each week's top 10%", pct(m.precision_top10)], ["Merchants who left and were on a list first", pct(s.test.share_of_leavers_listed, 0)]],
      note: `Each merchant is scored once a week, so the first three rows count merchant-weeks. The model's list is ${m.lift_top10.toFixed(1)} times better than calling at random. The risk bands held up on the test weeks: ${C.bands.map((b) => `${b.band} ${pct(b.rate, 0)}`).join(", ")} actually left.`,
      link: ["See the full benchmark and the code", "benchmark/#churn"],
    },
    forecast: {
      intro: `On company data the live forecast's error is 7 to 9% of volume. Its breakdown by hub and horizon stays private, so this table is the same backtest on ${F.setup.hubs} simulated hubs. ${F.setup.selection_origins} earlier dates chose the model, then ${F.setup.report_origins} later dates scored it, each ${F.setup.horizon_weeks} weeks ahead.`,
      rows: [["Last month carried forward", pct(fr.last_month.weekly_wape)], ["Candidate A, trend and weekday", pct(fr.trend_weekday.weekly_wape)], ["Candidate B, calendar model (chosen)", pct(fr.calendar_regression.weekly_wape)], ["Chosen model, weeks 14 to 17", pct(pick.by_horizon[3])]],
      note: `Figures are the weekly miss as a share of volume (WAPE). The chosen model's error is ${pct(pick.vs_last_month, 0)} lower than the baseline. Its likely range was too narrow: built to hold ${pct(F.range.target, 0)} of outcomes, it held ${pct(F.range.actual, 0)}.`,
      link: ["See the full benchmark and the code", "benchmark/#forecast"],
    },
  };
};
