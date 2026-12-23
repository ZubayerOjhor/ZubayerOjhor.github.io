// Everything the site says. Edit here, then run: node build.js
// Rules: figures come from the CV, my own review slides, the company dashboard I run (ratios only, never amounts)
// or the public projects. No internal names, no internal links, no amounts of money.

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
    "Md. Zubayer (Zubayer Ojhor), analytics lead in Dhaka. Data pipelines, dashboards, forecasting and churn models that grow revenue and fix operations.",
  alsoKnownAs: ["Zubayer Ojhor", "Md Zubayer"],
  employer: "CarryBee Express Ltd.",
  knows: ["Business analytics", "Data analysis", "Data engineering", "Data pipelines", "Dashboards and reporting automation", "Demand forecasting", "Churn prediction", "Revenue assurance", "Growth analytics", "SQL", "Python", "Analytics team leadership"],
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
    "I lead a team of four analysts at CarryBee, part of US-Bangla Airlines Group. We find revenue leakage, fix service bottlenecks and support commercial growth across 250+ hubs, from the first analysis to the systems and decisions that follow.",
  chips: [["3.1x", "company orders, year on year"], ["51% to 77%", "pickup requests collected"], ["46%", "lower weekly SMS cost"]],
  demoTitle: "Which hubs need attention today?",
};

// What changed, in three themes. Each theme has one lead figure drawn as before and after, and three results.
// own = who did what. Orders and revenue are ratios from the company dashboard I run: Sep to Nov 2026 against Sep to Nov 2025.
exports.results = {
  title: "What the work changed",
  intro: "Results from my work at CarryBee, grouped by the part of the business they changed. These figures are real. Only the demos and model tests on this site use synthetic data.",
  themes: [
    {
      id: "growth", line: "sales", name: "Growth and revenue",
      big: "3.1", unit: "x", bigLabel: "company orders, year on year",
      bars: [["Sep to Nov 2025", 32, "1x"], ["Sep to Nov 2026", 100, "3.1x"]],
      note: "Sep to Nov 2026 against the same months of 2025. Net revenue grew 3.3x. This is company-wide growth. My team supplied the analysis behind it: who to win back, what each sales team should target, and which offers pay for themselves.",
      items: [
        { v: "40%", t: "smaller share of parcels billed at the lowest weight rate",
          d: "I found an unusual concentration in the lightest bracket and took it to management. A heavier bracket pays a higher fee, so the fix went straight into revenue.",
          own: "Found by me, corrected with Operations", case: "weight-slab" },
        { v: "6,388", t: "customer accounts analysed to predict who will leave",
          d: "Account managers get a ranked win-back and order-drop list every morning, with the reason behind each score.",
          own: "Built by me, used by Sales", case: "churn" },
        { v: "7", t: "sales teams given monthly targets by one published rule",
          d: "Achievement, retention and account ownership are tracked against those targets in one dashboard.",
          own: "Designed by me, built with my team", case: "sales-dashboard" },
      ],
      also: "Also: an offer programme checked against unit economics, a revised incentive model, and win-back analysis by region.",
    },
    {
      id: "ops", line: "ops", name: "Operations and service",
      big: "77", unit: "%", case: "pickup-monitoring", bigLabel: "of pickup requests collected, up from 51%",
      bars: [["Before", 51, "51%"], ["After", 77, "77%"]],
      note: "Before pickup monitoring, a request could sit unassigned all day, unseen. Now each one is followed by hub, customer and agent. Requests assigned to a run rose from 57% to 80%.",
      items: [
        { v: "11%", t: "lower average backlog within two months",
          d: "Each of 250+ hubs gets a daily list of its aged parcels, oldest first, and reports back on every one.",
          own: "Designed by me, run with Operations managers", case: "zero-backlog" },
        { v: "1 to 3 days", t: "of warning before a hub falls behind",
          d: "When parcels near the backlog limit, hold rate and agent load all rise together, the chance of a service drop goes from 21% to 49%.",
          own: "Built by my team, sent to Operations twice a week", case: "early-warning" },
        { v: "7 to 9%", t: "error on the live demand forecast behind hiring plans",
          d: "On company data the forecast misses by 7 to 9% of volume. Set against what each delivery agent really carries, it shows which hubs are short.",
          own: "Led by me, built by my team", case: "forecast-capacity" },
      ],
      also: "Also: transit time monitoring by stage, a 72-hour target for returns, and weekly tracking of wrongly routed parcels.",
    },
    {
      id: "fin", line: "mgmt", name: "Finance and revenue protection",
      big: "46", unit: "%", case: "sms-cost", bigLabel: "lower weekly SMS cost",
      bars: [["Before", 100, "100%"], ["After", 54, "54%"]], barsNote: "Weekly SMS cost, taking the earlier level as 100%",
      note: "My team broke SMS spending down by message type. Two types made up 46% of the cost. I took that to management, and they switched both off.",
      items: [
        { v: "2", t: "system faults found behind customer payment gaps",
          d: "Failed payment entries and expired discounts were distorting what customers were paid. We traced both, and the affected accounts were corrected.",
          own: "Found by my team, fixed with Tech and Accounts", case: "revenue-assurance" },
        { v: "500+", t: "customer accounts reconciled with Accounts every month",
          d: "I own the monthly reconciliation and the fee adjustments that follow. Finance has one revenue history from the first day of business.",
          own: "Owned by me", case: "revenue-assurance" },
        { v: "64%", t: "of 1,109 overdue accounts responded to one recovery drive",
          d: "A weekly tracker splits negative balances by cause. In the first phase, 705 of the 1,109 accounts contacted responded.",
          own: "Designed by my team, run with Accounts", case: "revenue-assurance" },
      ],
      also: "Also: a break-even and unit economics model, an early warning on accounts likely to fall behind, VAT and tax reconciliation, and audit data packs.",
    },
  ],
  // Projects from earlier jobs. Every figure is on the CV.
  breadth: {
    title: "Earlier projects, in other industries",
    text: "The same method worked before logistics. My independent projects add consumer goods, digital payments, apparel exports and the stock market.",
    items: [
      { tag: "Publishing", v: "3.5x", t: "sales growth in one product line", d: "At Panjeree Publications I read the demand signals, found three new distribution channels for service and admission products, and got them running." },
      { tag: "Publishing", v: "6%", t: "market share gained by two new products", d: "I led market research across 4,200 institutions. The findings shaped where and how the two products were launched." },
      { tag: "Electronics", v: "8", t: "dashboards that replaced manual reports", d: "At Power IT and Electronics I built BI dashboards for cost, inventory, project timelines and customer satisfaction, and a market segmentation that found 50+ high-value opportunities." },
    ],
  },
};

// How a finding becomes a result, and who does which part.
exports.method = {
  title: "From a finding to a result",
  steps: [
    ["Find it in the data", "Most of the results on this page started as a number that looked wrong, not as a request."],
    ["Build a fix that scales", "A tracker, a model or a dashboard that runs every day without us."],
    ["Take it to top management", "With the evidence, the options and the cost of doing nothing."],
    ["Hand over and follow up", "The team that owns the process carries it out. We keep measuring until the number moves."],
  ],
  roles: [
    ["Built by me", "Central dashboard, churn model, break-even model, data agent"],
    ["Built by my team, led by me", "Forecast and capacity, hub service health, operations trackers"],
    ["Designed by us, carried out by other teams", "Backlog clearing, weight correction, due recovery, SMS cost"],
  ],
};

// The data engineering under everything. Facts are from my own pipelines.
exports.platform = {
  title: "The data engineering underneath",
  intro: "Every dashboard, model and report on this page reads from one pipeline that I designed and run. The map shows where the data goes. Pick any stop to open its case study.",
  stats: [["3", "source databases"], ["25+", "reports automated"], ["50+", "KPIs refreshed daily"], ["30%", "less manual reporting"]],
  facts: [
    ["Ingest", "Scheduled Python and SQL jobs read three production databases through a replica and pull only what changed."],
    ["Model", "A DuckDB working layer and a Postgres serving layer hold one definition for each number. For the company warehouse I define the data marts and validate the bronze, silver and gold layers."],
    ["Check", "A release is blocked unless its totals match the source. One pipeline runs 89 automated checks before anything is shown."],
    ["Ship", "Jobs run on a Linux server, every run is logged, and I release changes through CI/CD."],
    ["Tune", "One index change took a scheduled job from 85 minutes to 17."],
    ["Protect", "Row-level security in the database, read-only service accounts, credentials kept in a vault, and AI assistants limited to tool calls."],
  ],
  stack: ["PostgreSQL", "Python", "SQL", "DuckDB", "Supabase", "Linux", "CI/CD", "Cloudflare Pages", "Apps Script", "Power BI", "Superset"],
};

// Everything delivered, grouped by who it was for. From my review slides, with internal names replaced by plain ones.
// [name, built for, what it solved, state, case id]. state: done | wip | proto
exports.work = {
  title: "Everything delivered, by who it was for",
  intro: "The case studies show three pieces of work in depth. This is the full list. Some I built alone, some my team built under my lead, and some were carried out by other teams from our design.",
  groups: [
    { name: "Top management", items: [
      ["Central management dashboard", "Top management", "Rebuilt a spreadsheet report as an interactive web dashboard, and added forecasts and a daily brief sent to phones.", "done", "central-dashboard"],
      ["Monthly business review", "Top management", "The monthly review pack, generated from the same checked data as the dashboards.", "done", "business-reviews"],
      ["Weekly analytics report", "Operations and Business heads", "The week's findings from both sides of the business, on a fixed schedule.", "done"],
      ["Break-even and unit economics model", "Top management", "How far the business is from break-even, and which pricing rules close the gap fastest.", "done", "break-even"],
    ] },
    { name: "Operations", items: [
      ["Operations performance dashboard", "Operations", "Replaced manual operations reporting with live monitoring of hubs, divisions and delivery agents.", "done", "ops-dashboard"],
      ["Pickup monitoring", "Operations", "Follows each pickup request by hub, customer and agent. Requests collected rose from 51% to 77%.", "done", "pickup-monitoring"],
      ["First-mile analytics", "Operations", "Moved inbound team tracking from hand-kept sheets to system data.", "done"],
      ["Transit time monitoring", "Operations", "Shows which stage of the first mile breaks its time limit, and where the breaks repeat.", "done"],
      ["Sorting centre to hub tracker", "Operations", "Tracks parcels that left the sorting centre but missed the hub deadline, down to the container, so missing parcels can be located.", "done"],
      ["Return flow monitoring", "Operations", "Tracks returns by stage and age against a 72-hour target, and flags the late ones.", "done"],
      ["Late return analysis", "Operations and performance management", "Identified the hubs behind late return attempts. The findings were validated and used in compensation decisions.", "done"],
      ["Backlog reporting", "Operations", "A daily list of aged parcels for every hub, with a loop where hubs report back on each one.", "done", "zero-backlog"],
      ["Hub service health report", "Operations, twice a week", "Predicts which hubs are heading for backlog or a service drop in the next one to three days.", "done", "early-warning"],
      ["Demand forecast and capacity planning", "Operations", "A demand forecast with 7 to 9% error, set against agent capacity, attrition risk, re-attempts and active days.", "done", "forecast-capacity"],
      ["Pickup automation tracker", "Operations and Business", "Tracks how the automated pickup feature performs and which customers are not using it, so account managers can bring them on.", "done"],
      ["Agent onboarding and activity tracker", "Operations and Supply", "Tracks onboarding and activity for delivery agents, with a forecast of how many are needed.", "wip"],
    ] },
    { name: "Sales and growth", items: [
      ["Sales dashboard", "Sales teams", "Targets, achievement, retention, customer health and account ownership in one place.", "done", "sales-dashboard"],
      ["Field sales dashboard", "Field sales team", "Customer health and account manager performance for the field sales team.", "done"],
      ["Churn prediction", "Sales", "Scores each customer's risk of leaving and feeds the win-back and order-drop lists.", "done", "churn"],
      ["Account management CRM and issue framework", "Business development", "Points account managers at high-priority problems. Issues are raised from time-limit breaches and resolved by Business and Operations in one place.", "done"],
      ["Top customer analytics", "Business development", "Performance review and issue finding for the largest accounts.", "done"],
      ["Offer programme by customer segment", "Business development", "Customer segments and a cost analysis to find the offer that pays for itself in each segment.", "done"],
      ["Incentive model revamp", "Sales", "Compared the old and the new incentive model on real results before the change.", "done"],
      ["Wrong address tracker", "Business development", "Weekly tracking of parcels routed wrongly because of an incorrect address, so the business team can bring the number down.", "done"],
      ["Win-back analysis", "Business development", "Why customers left, by region, set against current performance to support an evidence-backed win-back.", "wip"],
    ] },
    { name: "Finance and accounts", items: [
      ["Monthly revenue recognition", "Finance and Accounts", "Revenue recognised month by month from the first day of business, giving Finance one consistent history.", "done", "revenue-assurance"],
      ["Accounts and system revenue reconciliation", "Finance and Accounts", "Found the causes of the gap between the accounts and the operating system.", "done", "revenue-assurance"],
      ["Revenue analytics dashboard", "Finance and Accounts", "One view of how each month's fees become recognised revenue, so billing, settlement and invoicing gaps show early.", "done"],
      ["VAT and tax reconciliation", "Finance and Accounts", "An urgent revenue reconciliation for VAT and tax, delivered inside a short window.", "done"],
      ["Due recovery project", "Accounts and Recovery", "A data-led recovery drive: 1,109 overdue accounts contacted, 705 responded.", "done", "revenue-assurance"],
      ["Negative balance tracker", "Finance and Accounts", "A weekly view of customers with a negative balance, split by cause.", "done"],
      ["Customer account adjustments", "Business development", "Corrections applied to the affected customer accounts, restoring trust in payments.", "done"],
      ["System fault analysis", "Tech and Accounts", "Found two system faults behind payment gaps and started the correction.", "done", "revenue-assurance"],
      ["SMS cost analysis", "Cost control", "Found the two message types behind 46% of SMS cost. Weekly cost fell 46% after they were switched off.", "done", "sms-cost"],
      ["Audit data packs", "Audit", "Hub revenue and hub payment invoices at parcel and hub level, as the audit required.", "done"],
      ["Credit risk warning", "Finance", "Scores accounts for payment risk each day and shows the reason behind each flag.", "proto", "credit-risk"],
    ] },
    { name: "People and governance", items: [
      ["Job scorecards", "HR and every department", "KPIs collected and evaluated for each role, company-wide.", "done"],
      ["Hub manager attendance", "Governance", "Daily attendance rate, so incomplete attendance is found and acted on.", "done"],
      ["Request priorities and service standards", "Data team and its requesters", "The department procedure: quality checks, automation rules and a P1 to P4 scale for requests.", "done"],
    ] },
    { name: "Data platform and AI", items: [
      ["Data pipeline and automation layer", "Every team", "25+ recurring reports automated on one checked pipeline.", "done", "central-dashboard"],
      ["Data warehouse and self-service BI", "Every team", "Validating warehouse data and defining data marts and a semantic layer, so teams can answer their own questions.", "wip"],
      ["Data agent", "Data team", "An AI agent that answers business questions from the data warehouse through tool calls, read-only.", "done", "data-agent"],
      ["Team assistant", "Managers", "Ask for a standard report in plain language on WhatsApp.", "proto", "team-assistant"],
    ] },
  ],
};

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
  "sms-cost": {
    name: "SMS cost analysis", sub: "", state: "live", line: "mgmt", lineName: "Finance",
    title: "Finding where the SMS budget went",
    problem: "The company paid for every SMS it sent to customers, but nobody had looked at which messages the money went on.",
    built: "A breakdown of SMS cost by message type, set against what each type did for the customer.",
    how: [
      "Every message was grouped by type and costed.",
      "Two types, sent when a parcel is assigned and when it goes out for delivery, made up 46% of the cost.",
      "I took the breakdown and the options to management.",
    ],
    result: "Management switched the two types off. Weekly SMS cost fell by 46%.",
    role: "The analysis came from my team and I made the recommendation. The decision was management's.",
    stack: "SQL, Google Sheets",
  },
  "revenue-assurance": {
    name: "Revenue reconciliation", sub: "", state: "live", line: "mgmt", lineName: "Finance",
    title: "One revenue figure that Accounts and the system agree on",
    problem: "Revenue in the operating system and revenue in the accounts did not match, and each month's gap had to be explained by hand.",
    built: "A monthly reconciliation across 500+ customer accounts, a revenue history recognised month by month from the first day of business, and a weekly tracker of accounts with a negative balance.",
    how: [
      "Each month's fees are followed from the parcel to the invoice to recognised revenue, and every difference is given a cause.",
      "Two system faults were found this way: failed entries in the payment process, and expired discounts. The affected accounts were corrected.",
      "Negative balances are split by cause every week. A recovery drive contacted 1,109 overdue accounts, and 705 responded.",
      "The same data answered an urgent VAT and tax reconciliation and the audit team's requests.",
    ],
    result: "Accounts declare revenue from one checked figure each month, and gaps in billing, settlement and invoicing show up early.",
    role: "I own the reconciliation and the adjustments. Accounts and Tech carried out the fixes.",
    stack: "SQL, Python, Google Sheets",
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
    result: "Planners see where forecast load exceeds capacity, and how many agents would close the gap. On company data the forecast's error is 7 to 9% of volume.",
    role: "I led the analysts who built the model, ran the backtest and designed the capacity view.",
    stack: "Python, time-series models, SQL", widget: "planner", check: "forecast",
    example: "A hub is forecast to receive 1,440 parcels a day next month. Its 20 agents carry about 60 each, so 1,200 in all. The gap is 240 a day, which is four more agents.",
  },
  "early-warning": {
    name: "Hub service health", sub: "hubs likely to slip", state: "live",
    title: "Spotting the hubs that will fall behind before they do",
    problem: "A backlog is visible only after it has formed. Managers wanted to know a few days earlier.",
    built: "A report listing the hubs likely to slip in the next one to three days, with the signals behind each. It goes to Operations twice a week and covers every hub.",
    how: [
      "Signals come from parcels close to the backlog limit, hold rate, agent load and recent delivery pace.",
      "Parcels close to the limit today predict new backlog two days later, with a correlation of 0.64.",
      "When near-limit parcels, hold rate and agent load all rise together, the chance of a service drop goes from 21% to 49%.",
    ],
    result: "Operations sees which hubs to act on before the backlog forms, not after.",
    role: "I designed the signals. My team built the pipeline and I reviewed the findings with Operations.",
    stack: "Python, SQL",
  },
  "pickup-monitoring": {
    name: "Pickup monitoring", sub: "", state: "live", line: "ops",
    title: "Following every pickup request until it is collected",
    problem: "A customer's pickup request could sit unassigned all day, and nobody saw it until the customer complained.",
    built: "A dashboard that follows each request from booking to collection, by hub, customer and delivery agent.",
    how: [
      "Each request is tracked through two steps: assigned to an agent's run, then collected.",
      "Hubs and managers see their unassigned and uncollected requests during the day, not the next morning.",
      "A second view covers the first mile: which stage breaks its time limit, and where the breaks repeat.",
    ],
    result: "Since launch, requests collected rose from 51% to 77%, and requests assigned to a run from 57% to 80%.",
    role: "My team and I built it. Hub and operations managers act on it every day.",
    stack: "SQL, Python",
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
    name: "Data agent", sub: "asks the warehouse", state: "live",
    title: "An AI agent that answers business questions from the data warehouse",
    problem: "Simple data questions waited in a queue for an analyst to write the query.",
    built: "A bridge between AI assistants and the data warehouse. The assistant has no connection of its own. It calls a small set of tools, and a shared memory holds the business definitions and saved queries.",
    how: [
      "The assistant works by tool calls: look up the tables, check what a query will cost, run it read-only, save what it learned.",
      "Credentials stay in the system vault. The model never sees one.",
      "Every query is logged with its run time, so an analyst can check any answer.",
      "What the agent learns about the data is kept, so the next question starts from there.",
    ],
    result: "Used by the data team every day to answer questions and draft queries faster.",
    role: "I designed the guardrails and built the bridge.",
    stack: "Python, MCP server (tool calling), PostgreSQL",
    example: "Asked which hubs had the most parcels stuck yesterday, the agent calls the schema tool to find the right tables, checks what the query will cost, runs it read-only and answers with the query attached, so an analyst can verify it.",
  },
  "team-assistant": {
    name: "Team assistant", sub: "prototype", state: "proto",
    title: "Asking for a report in plain language, on WhatsApp",
    problem: "Managers ask for the same figures many times a day, usually from their phone.",
    built: "A prototype assistant that answers from a prepared daily snapshot of the data, with a menu of standard reports.",
    how: [
      "It answers from a prepared daily snapshot, so replies are fast.",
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
    links: [["Open the dashboard", "https://zubayerojhor.me/bd-fmcg-sales-intelligence/"], ["Target method", "https://github.com/ZubayerOjhor/bd-fmcg-sales-intelligence/blob/main/docs/target_method.md"], ["Code", "https://github.com/ZubayerOjhor/bd-fmcg-sales-intelligence"]],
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
    links: [["Explore the analysis", "https://zubayerojhor.me/bd-digital-payments/"], ["Strategy memo", "https://github.com/ZubayerOjhor/bd-digital-payments/blob/main/memo/strategy_memo.pdf"], ["Code", "https://github.com/ZubayerOjhor/bd-digital-payments"]],
  },
  {
    more: true,
    name: "Bangladesh apparel after LDC graduation", kind: "Strategy study, public data",
    headline: "Bangladesh's garment exports face EUR 2.3bn in potential EU duty.",
    what: "A scenario, not a forecast: if duty-free access ends around 2032 and nothing replaces it, 2025's EU sales would carry about EUR 2.3bn in duty. I compared six import markets to see where Bangladesh should compete next.",
    facts: ["EUR 0.8bn if GSP+ is secured", "6 import markets, 2015 to 2026"],
    video: "assets/media/apparel-demo.mp4", poster: "assets/media/apparel-poster.webp",
    links: [["Explore the analysis", "https://zubayerojhor.me/bd-apparel-after-ldc/"], ["Strategy memo", "https://github.com/ZubayerOjhor/bd-apparel-after-ldc/blob/main/memo/strategy_memo.pdf"], ["Code", "https://github.com/ZubayerOjhor/bd-apparel-after-ldc"]],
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
    links: [["Read the story", "https://zubayerojhor.me/leonida-hype-index/"], ["Code", "https://github.com/ZubayerOjhor/leonida-hype-index"]],
  },
];

exports.leading = [
  ["Leading and mentoring four analysts", "I set priorities, review the work and set the quality bar. Some projects I build myself, others the team builds and I own."],
  ["One definition for each number", "Agreed with operations, sales and finance, so reports stopped contradicting each other."],
  ["Request priorities and service standards", "I wrote the department procedure: quality checks, automation rules and a P1 to P4 scale for requests."],
];
// One decision, told as a story: AI assistants reach the warehouse only through a bridge of tools.
exports.decision = {
  kicker: "A decision I had to make",
  title: "AI assistants could speed the team up. The question was how they should reach the data.",
  steps: [
    ["The situation", "The analysts started using AI coding assistants. Left alone, each person would have wired one to the data in their own way."],
    ["What I decided", "No assistant gets a connection of its own. I built a bridge to the data warehouse: a small set of tools the assistant can call to look up tables, check a query's cost and run it read-only. Credentials stay in the vault."],
    ["What came of it", "It is the team's standing rule, and the data agent is that bridge. Questions get answered faster, every query is logged, and no assistant ever holds a password."],
  ],
  case: "data-agent",
};

exports.about = {
  quote: "My job is to make sure a manager can open one page in the morning and trust what it says.",
  body: [
    "I started in commercial analysis at a publisher: forecasting, market research and campaign results. At CarryBee I moved from analysing the business to building the systems it is analysed with, and then to leading the team that runs them. The method carries across industries: agree what each number means, automate it, and tie it to a decision someone owns.",
  ],
  path: [
    { when: "Sep 2025 to now", role: "Deputy Manager, Data Intelligence & Research", org: "CarryBee Express Ltd., US-Bangla Airlines Group", note: "Promoted from Assistant Manager. Leads the central data team serving Operations, Sales, Finance and top management." },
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
