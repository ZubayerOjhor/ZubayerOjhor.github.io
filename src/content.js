// Everything the site says. Edit here, then run: node build.js
// Rules: figures come from the CV or the public projects. No company data, internal names or internal links.

exports.site = {
  name: "Md. Zubayer",
  role: "Deputy Manager, Data Intelligence & Research",
  domain: "zubayerojhor.me",
  // Set to true once the domain is registered and pointing at GitHub Pages. Until then the site is served
  // from the github.io address and no CNAME file is written, so that address keeps working.
  domainLive: true,
  get url() { return this.domainLive ? "https://zubayerojhor.me" : "https://zubayerojhor.github.io"; },
  // Search: the name people type, the other spelling they may know, the job and the place.
  title: "Md. Zubayer (Zubayer Ojhor) | Analytics Leader, Bangladesh",
  description:
    "Md. Zubayer (Zubayer Ojhor), Deputy Manager of Data Intelligence at CarryBee, Dhaka. Dashboards, forecasting, churn models and AI tools, with working demos.",
  alsoKnownAs: ["Zubayer Ojhor", "Md Zubayer"],
  employer: "CarryBee Express Ltd.",
  knows: ["Business analytics", "Data analysis", "Dashboards and reporting automation", "Demand forecasting", "Churn prediction", "SQL", "Python", "Data engineering", "Analytics team leadership"],
  // Paste the code from Google Search Console or Bing Webmaster Tools here to prove ownership. Empty = no tag.
  googleVerification: "",
  bingVerification: "",
  email: "zubayer@iut-dhaka.edu",
  linkedin: "https://www.linkedin.com/in/zubayer-ojhor",
  github: "https://github.com/ZubayerOjhor",
  cv: "assets/Md_Zubayer_CV.pdf",
};

exports.hero = {
  h1: "I build analytics systems and lead the team that runs them.",
  intro:
    "I lead four analysts at CarryBee, part of US-Bangla Airlines Group, building the reporting, forecasting and decision-support systems for a courier network of 250+ hubs across Bangladesh.",
  chips: [["30%", "less manual reporting"], ["11%", "lower average backlog"], ["250+", "hubs covered daily"]],
  demoTitle: "Which hubs need attention today?",
};

// What changed. Every figure is on the CV.
exports.impact = [
  { n: 30, suffix: "%", label: "less manual reporting work", line: "mgmt", case: "central-dashboard",
    text: "The team's recurring reports used to be built by hand. I automated 25+ of them, and the hours went back into analysis." },
  { n: 11, suffix: "%", label: "lower average parcel backlog within two months", line: "ops", case: "zero-backlog",
    text: "I worked with Operations Managers and hub teams to prioritise aged parcels through daily backlog reporting across 250+ hubs." },
  { n: 40, suffix: "%", label: "reduction in the share of parcels recorded in the lightest weight bracket", line: "ops", case: "weight-slab",
    text: "I identified an unusual concentration of parcels in the lowest weight bracket and worked with Operations to investigate and correct the pattern." },
];

// The map. Each line is one audience; each stop is something built. state: live | proto
exports.lines = [
  { id: "mgmt", name: "Management", color: "var(--c-mgmt)", stops: ["central-dashboard", "business-reviews", "break-even"] },
  { id: "ops", name: "Operations", color: "var(--c-ops)", stops: ["ops-dashboard", "forecast-capacity", "early-warning"] },
  { id: "sales", name: "Commercial", color: "var(--c-sales)", stops: ["sales-dashboard", "churn", "credit-risk"] },
  { id: "ai", name: "AI tools", color: "var(--c-ai)", stops: ["data-agent", "team-assistant"] },
];

exports.cases = {
  "zero-backlog": {
    name: "Backlog reporting", sub: "", state: "live", line: "ops",
    title: "Clearing the parcel backlog, hub by hub",
    problem: "Parcels that sat too long showed up only in network totals. No hub knew exactly which parcels it had to clear that day.",
    built: "A daily backlog list for every hub, a morning snapshot for managers, and a loop where hubs report back on each aged parcel.",
    how: [
      "Each morning every hub gets its own list of aged parcels, oldest first.",
      "Operations managers and hub in-charges feed back every day, and that shapes the next day's list.",
      "The daily backlog and in-process snapshots are produced automatically.",
    ],
    result: "Working with Operations Managers and hub teams, this contributed to an 11% reduction in average backlog within two months.",
    role: "I designed the report and the feedback loop, and ran the daily review with operations managers.",
    stack: "Python, SQL, Google Sheets",
  },
  "weight-slab": {
    name: "Weight slab check", sub: "", state: "live", line: "ops",
    title: "An unusual pattern in parcel weights",
    problem: "About half of all parcels were recorded in the lightest weight bracket, an unusually high share.",
    built: "An analysis of parcels by weight bracket and distance, and a daily tracker that watches the share.",
    how: [
      "I compared the share in each weight bracket across hubs, merchants and distances to find where the pattern was strongest.",
      "I presented the finding to management, then worked with Operations on corrective measures.",
      "The daily tracker still flags any return of the pattern.",
    ],
    result: "After the corrective measures, the share of parcels recorded in the lightest bracket fell by about 40% within weeks. That is a fall in the share, not in the number of parcels.",
    role: "I found the pattern, made the case to management and built the tracker.",
    stack: "SQL, Python, Google Sheets",
  },
  "central-dashboard": {
    name: "Central Dashboard", sub: "top management, daily", state: "live",
    title: "One page top management can trust every morning",
    problem: "Management read numbers from separate reports that were put together by hand and did not always agree with each other.",
    built: "A daily view of 50+ KPIs covering orders, delivery, returns, agents, merchants and unit economics, each with day, week and month comparisons.",
    how: [
      "Scheduled Python jobs load orders, delivery runs and payments from three source databases.",
      "A DuckDB cache holds the working data. A publish is blocked unless the totals match the sources.",
      "It runs several times a day on a Linux server and is released through CI/CD.",
    ],
    result: "Read daily by top management. It is the largest part of the automation that cut the team's manual reporting work by about 30%.",
    role: "I agreed the meaning of each KPI with management, built the logic and own every release.",
    stack: "Python, PostgreSQL, DuckDB, Linux, CI/CD", widget: "recon",
  },
  "business-reviews": {
    name: "Business reviews", sub: "weekly and monthly", state: "live",
    title: "Review meetings that start from agreed numbers",
    problem: "Weekly and monthly review packs were assembled by hand from many sheets, so meetings often began by debating which number was right.",
    built: "Review packs for management generated from the same checked data as the dashboards.",
    how: [
      "The pack is built by script from the dashboard data, not copied by hand.",
      "A final step compares every figure in the pack with the dashboard and reports any difference.",
    ],
    result: "The number in the meeting is the number on the dashboard.",
    role: "I designed the pack with management and built the generator and its checks.",
    stack: "Python, SQL, Google Slides and Sheets",
  },
  "break-even": {
    name: "Break-even model", sub: "revenue and cost", state: "live",
    title: "What volume, at what price, makes the network profitable",
    problem: "Management needed to know how far the business was from breaking even and which pricing rules would close the gap fastest.",
    built: "A revenue and cost analysis: unit economics per parcel, break-even volume for operating and capital cost, pricing scenarios and a phased plan.",
    how: [
      "A Python engine computes break-even volume under each pricing rule.",
      "The findings are written twice: a full report, and a plain-language version for management.",
    ],
    result: "Delivered to management as a report and a model they can change themselves.",
    role: "I framed the questions, built the model and wrote the report.",
    stack: "Python, Excel model, written report",
  },
  "ops-dashboard": {
    name: "Ops Dashboard", sub: "hubs and agents", state: "live",
    title: "Every operations lead sees their own hubs, and only theirs",
    problem: "Operations leads followed their hubs through weekly spreadsheets. By the time a problem showed up, it was a week old.",
    built: "A web dashboard for hub, division and delivery agent performance, parcel aging, backlog and pickups.",
    how: [
      "Built from the same checked cache as the management dashboard, so the two agree.",
      "Data sits in Postgres with row-level security: each lead signs in and the database itself limits them to their hubs.",
      "A static page on Cloudflare Pages, refreshed three times a day.",
    ],
    result: "Used by operations leads in every division. It replaced the weekly operations spreadsheet.",
    role: "I designed it with the operations heads and built the data model, access rules and front end.",
    stack: "Python, Supabase (Postgres, row-level security), JavaScript, Cloudflare Pages",
  },
  "forecast-capacity": {
    name: "Forecast and capacity", sub: "orders, agents needed", state: "live",
    title: "Forecasting demand and planning delivery capacity",
    problem: "Hiring and capacity decisions were made from last month's volume, which misses weekday patterns, month-end peaks and holidays.",
    built: "An order forecast for each hub, four months ahead, set against delivery agent capacity to show which hubs are covered, stretched or short.",
    how: [
      "The model combines recent volume, weekday and day-of-month patterns, growth and holiday shifts, fitted separately for the largest clients.",
      "Each agent's capacity comes from their own recent work, not a flat assumption.",
      "The method was chosen by backtesting two candidate models against past months, with last month's volume as the baseline to beat.",
    ],
    result: "Planners see where forecast load exceeds capacity, and how many agents would close the gap.",
    role: "I led the analysts who built the model, ran the backtest and designed the capacity view.",
    stack: "Python, time-series models, SQL", widget: "planner", check: "forecast",
    example: "A hub is forecast to receive 1,440 parcels a day next month. Its 20 agents carry about 60 each, so 1,200 in all. The gap is 240 a day, which is four more agents.",
  },
  "early-warning": {
    name: "Early warning", sub: "hubs likely to slip", state: "proto",
    title: "Spotting the hubs that will fall behind before they do",
    problem: "A backlog is visible only after it has formed. Managers wanted to know a few days earlier.",
    built: "A daily report listing hubs and divisions likely to slip in the next one to three days, with the signals behind each.",
    how: [
      "Signals come from parcel aging, arrivals against capacity and recent delivery pace.",
      "The output is a one-page PDF a manager can read in a minute.",
    ],
    result: "A working prototype, reviewed with operations.",
    role: "I designed the signals and built the pipeline.",
    stack: "Python, SQL, PDF report",
  },
  "sales-dashboard": {
    name: "Sales Dashboard", sub: "targets and retention", state: "live",
    title: "Targets, retention and account ownership in one place",
    problem: "Account managers tracked targets, retention and follow-ups across several spreadsheets, and anyone could see everyone's numbers.",
    built: "A dashboard for targets, achievement, retention, merchant health and follow-up work, with separate views for members, team leads and admins.",
    how: [
      "Postgres with row-level security: a member sees their own accounts, a lead sees the team, an admin sees all.",
      "Forms for follow-ups and account ownership write back to the database, with rules for disputes.",
      "A static front end on Cloudflare Pages, refreshed daily.",
    ],
    result: "Used daily by the key account team. It took the sales view off spreadsheets.",
    role: "I designed it with the sales heads and built the data model, access rules and front end.",
    stack: "Supabase (Postgres, row-level security), JavaScript, Cloudflare Pages",
  },
  "churn": {
    name: "Churn prediction", sub: "who may leave", state: "live",
    title: "Identifying merchant churn before the revenue disappears",
    problem: "Merchants stopped ordering quietly. By the time anyone noticed, winning them back was much harder.",
    built: "A model that scores each merchant's risk of leaving, and the win-back and order-drop lists the account managers work from.",
    how: [
      "Trained on 647K merchant-day records from 6,388 merchants.",
      "Leakage checks and a time-based split, so the model is tested only on days it has never seen.",
      "Features chosen with VIF to remove overlap; SHAP explains each score in terms a sales manager can act on.",
      "Merchants are grouped into risk bands that feed the incentive programme and account targeting.",
    ],
    result: "Account managers start the day with a ranked list of who to call and why.",
    role: "I built the model end to end and wrote the plain-language report for the sales heads.",
    stack: "Python, scikit-learn, SHAP", widget: "risk", check: "churn",
  },
  "credit-risk": {
    name: "Credit risk", sub: "prototype", state: "proto",
    title: "Early warning on accounts likely to fall behind on payment",
    problem: "Overdue balances were found after the fact. Finance wanted a warning while there was still time to act.",
    built: "A daily pipeline that scores accounts for payment risk and a simple dashboard showing the reasons behind each flag.",
    how: [
      "Gradient-boosted models trained on payment and order behaviour.",
      "An automated verifier runs 89 checks on the data and the output before anything is shown.",
    ],
    result: "A working prototype under review.",
    role: "I designed and built it.",
    stack: "Python, LightGBM",
  },
  "data-agent": {
    name: "Data agent", sub: "asks the databases", state: "live",
    title: "An AI agent that answers business questions from the databases",
    problem: "Simple data questions waited in a queue for an analyst to write the query.",
    built: "A read-only agent that AI assistants use to explore the databases, with a shared memory of business definitions and saved queries.",
    how: [
      "The connection is read-only, and credentials stay in the system vault where the model never sees them.",
      "The agent looks up the schema before it writes SQL and checks the cost of a heavy query before running it.",
      "What it learns about the data is saved, so the next question starts from there.",
    ],
    result: "Used by the data team every day to answer questions and draft queries faster.",
    role: "I designed the guardrails and built the server.",
    stack: "Python, MCP server, PostgreSQL",
    example: "Asked which hubs had the most parcels stuck yesterday, the agent finds the right tables, checks what the query will cost, runs it read-only and answers with the query attached, so an analyst can verify it.",
  },
  "team-assistant": {
    name: "Team assistant", sub: "prototype", state: "proto",
    title: "Asking for a report in plain language, on WhatsApp",
    problem: "Managers ask for the same figures many times a day, usually from their phone.",
    built: "A prototype assistant that answers from a prepared daily snapshot of the data, with a menu of standard reports.",
    how: [
      "It answers from a cached snapshot first, so replies are fast and the databases are not loaded.",
      "Roles and privacy rules decide what each person may ask for.",
      "192 automated tests cover the rules.",
    ],
    result: "A working prototype, not yet rolled out.",
    role: "I designed and built it.",
    stack: "Python, Claude API",
  },
};

// The three shown large. Order matters.
// extra: the button on the card, [label, address]. An address starting with "case:" opens that case at its working example.
exports.featured = [
  { id: "forecast-capacity", art: "planner", kicker: "Operations line", extra: ["Try the interactive planner", "planner/"] },
  { id: "central-dashboard", art: "kpi", kicker: "Management line", extra: ["Try the data quality check", "case:central-dashboard"] },
  { id: "churn", art: "risk", kicker: "Commercial line", extra: ["See the model benchmark", "benchmark/#churn"] },
];

exports.projects = [
  {
    name: "FMCG sales intelligence", kind: "Full system, synthetic data", flagship: true,
    caption: "The seven-tab dashboard: overview, targets, brands, field force and the target planner.",
    headline: "One national sales target, split fairly across 663 sales reps.",
    what: "A complete sales system for an invented consumer goods company: route-to-market simulator, warehouse, a target engine where every level adds up exactly, incentives and a seven-tab dashboard.",
    facts: ["About 11M rows of simulated sales", "8 data checks gate every build"],
    video: "assets/media/fmcg-demo.mp4", poster: "assets/media/fmcg-poster.webp",
    links: [["Open the dashboard", "https://zubayerojhor.github.io/bd-fmcg-sales-intelligence/"], ["Target method", "https://github.com/ZubayerOjhor/bd-fmcg-sales-intelligence/blob/main/docs/target_method.md"], ["Code", "https://github.com/ZubayerOjhor/bd-fmcg-sales-intelligence"]],
  },
  {
    name: "Analytics automation layer", kind: "Engineering, open source",
    headline: "If the totals do not match the source, nothing ships.",
    what: "The method behind my work dashboards, rebuilt in the open on synthetic data: pull only what changed from three databases, meet in one cache, reconcile, then deliver.",
    facts: ["12 automated tests", "Scheduled run on GitHub Actions"],
    art: "pipeline",
    links: [["Code and write-up", "https://github.com/ZubayerOjhor/analytics-automation-layer"]],
  },
  {
    name: "Who wins digital payments in Bangladesh", kind: "Strategy study, public data",
    headline: "Bank apps are closing the gap on mobile money.",
    what: "From central bank data: internet banking value grew 4.1x in three years against 1.8x for mobile money. I set out what a mobile money provider should do about it.",
    facts: ["60.6% of mobile money value is still cash in and cash out", "Internet banking customers doubled in a year"],
    video: "assets/media/payments-demo.mp4", poster: "assets/media/payments-poster.webp",
    links: [["Explore the analysis", "https://zubayerojhor.github.io/bd-digital-payments/"], ["Strategy memo", "https://github.com/ZubayerOjhor/bd-digital-payments/blob/main/memo/strategy_memo.pdf"], ["Code", "https://github.com/ZubayerOjhor/bd-digital-payments"]],
  },
  {
    more: true,
    name: "Bangladesh apparel after LDC graduation", kind: "Strategy study, public data",
    headline: "Bangladesh's garment exports face EUR 2.3bn in potential EU duty.",
    what: "A scenario, not a forecast: if duty-free access ends around 2032 and nothing replaces it, 2025's EU sales would carry about EUR 2.3bn in duty. I compared six import markets to see where Bangladesh should compete next.",
    facts: ["EUR 0.8bn if GSP+ is secured", "6 import markets, 2015 to 2026"],
    video: "assets/media/apparel-demo.mp4", poster: "assets/media/apparel-poster.webp",
    links: [["Explore the analysis", "https://zubayerojhor.github.io/bd-apparel-after-ldc/"], ["Strategy memo", "https://github.com/ZubayerOjhor/bd-apparel-after-ldc/blob/main/memo/strategy_memo.pdf"], ["Code", "https://github.com/ZubayerOjhor/bd-apparel-after-ldc"]],
  },
  {
    more: true,
    name: "dse-alerts", kind: "Live product, open source",
    headline: "One email after the market closes, only when something is unusual for that stock.",
    what: "Alerts for the Dhaka Stock Exchange where each stock gets its own definition of unusual. That cut alerts from 18.6 to 4.2 a year per stock. In English and Bangla.",
    facts: ["976,943 trading sessions audited", "98 automated tests"],
    video: "assets/media/dse-alerts-preview.mp4", poster: "assets/media/dse-alerts-poster.webp", tall: true,
    links: [["Open the product", "https://dsealerts-bd.indiasouthcentral.cloudapp.azure.com"], ["Code", "https://github.com/ZubayerOjhor/dse-alerts"]],
  },
  {
    more: true,
    name: "Leonida Hype Index", kind: "Data story, public data",
    headline: "Everyone said GTA VI would print money. Did it?",
    what: "Day-one sales, a ten-year scenario, and why the publisher's shares barely moved. Refreshed every day by an automated job.",
    facts: ["Daily refresh by GitHub Actions"],
    poster: "assets/media/leonida-poster.jpg",
    links: [["Read the story", "https://zubayerojhor.github.io/leonida-hype-index/"], ["Code", "https://github.com/ZubayerOjhor/leonida-hype-index"]],
  },
];

exports.leading = [
  ["Leading and mentoring four analysts", "I set priorities, review the work and set the quality bar for everything the team sends out."],
  ["One definition for each number", "Agreed with operations, sales and finance, so reports stopped contradicting each other."],
  ["Request priorities and service standards", "I wrote the department procedure: quality checks, automation rules and a P1 to P4 scale for requests."],
  ["Monthly revenue reconciliation", "I own the reconciliation with Accounts across 500+ merchants, and the fee adjustments that follow."],
];
// One decision, told as a story. From the CV: guidelines on production credential handling with AI tools.
exports.decision = {
  kicker: "A decision I had to make",
  title: "AI assistants could speed the team up. They could also reach live company data.",
  steps: [
    ["The situation", "The analysts started using AI coding assistants. The quickest way to use one is to hand it a database connection."],
    ["What I decided", "Three rules: production passwords stay in the system vault, an assistant gets read-only access, and it never sees a credential."],
    ["What came of it", "They are the team's standing guidelines, and the data agent is built on them. The team kept the speed without opening the databases."],
  ],
  case: "data-agent",
};

exports.about = {
  quote: "My job is to make sure a manager can open one page in the morning and trust what it says.",
  body: [
    "I started in commercial analysis at a publisher: forecasting, market research and campaign results. At CarryBee I moved from analysing the business to building the systems it is analysed with, and then to leading the team that runs them.",
  ],
  path: [
    { when: "Sep 2025 to now", role: "Deputy Manager, Data Intelligence & Research", org: "CarryBee Express Ltd., US-Bangla Airlines Group", note: "Promoted from Assistant Manager. Leads the central data team of a nationwide courier network." },
    { when: "Mar to Jul 2025", role: "Business Analyst", org: "Power IT and Electronics Ltd.", note: "Dashboards, market segmentation, requirements" },
    { when: "Oct 2022 to Jan 2025", role: "Portfolio Manager, Commercial Analytics and Forecasting", org: "Panjeree Publications Ltd.", note: "Forecasting for 200+ products, market research, campaigns" },
    { when: "Feb to Jun 2022", role: "Business Analyst (Internship)", org: "Walton Hi-Tech Industries PLC", note: "Competitor and sales gap analysis" },
  ],
  education: [
    { when: "2023", role: "MSc in Applied Statistics & Data Science", org: "Jahangirnagar University, CGPA 3.85 of 4.00" },
    { when: "2018 to 2022", role: "BBA in Technology Management", org: "Islamic University of Technology, CGPA 3.74 of 4.00" },
  ],
};

// Commercial results from earlier roles. Each figure is on the CV.
exports.before = [
  ["3.5x", "sales growth in service and admission products, through three new distribution channels"],
  ["4,200", "institutions covered by market research that supported a 6% market share gain for two new products"],
  ["22%", "better lead conversion across 20+ marketing campaigns"],
];
