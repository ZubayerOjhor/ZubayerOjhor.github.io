/* The working dashboard on the home page.
   Invented data for an invented courier network. Numbers are generated from the
   calendar date, so the page shows the last 30 days and stays the same all day. */
(function () {
  "use strict";
  var root = document.getElementById("demo");
  if (!root) return;

  var ZONES = { all: "All", in: "Inside Dhaka", sub: "Around Dhaka", out: "Outside Dhaka" };
  // name, zone, parcels a day, delivery success, share stuck over 3 days, first attempt in 24 h
  var HUBS = [
    ["Mirpur", "in", 1850, 0.915, 0.022, 0.86], ["Uttara", "in", 1620, 0.905, 0.026, 0.84],
    ["Dhanmondi", "in", 1480, 0.921, 0.019, 0.88], ["Motijheel", "in", 1310, 0.898, 0.031, 0.82],
    ["Badda", "in", 1190, 0.902, 0.034, 0.81],
    ["Gazipur", "sub", 980, 0.874, 0.041, 0.74], ["Narayanganj", "sub", 910, 0.881, 0.038, 0.76],
    ["Savar", "sub", 760, 0.869, 0.047, 0.72], ["Keraniganj", "sub", 540, 0.862, 0.052, 0.7],
    ["Chattogram", "out", 1240, 0.846, 0.058, 0.63], ["Sylhet", "out", 690, 0.832, 0.066, 0.58],
    ["Khulna", "out", 610, 0.838, 0.061, 0.6], ["Rajshahi", "out", 580, 0.829, 0.07, 0.57],
    ["Rangpur", "out", 470, 0.818, 0.082, 0.53], ["Cumilla", "out", 520, 0.841, 0.063, 0.61],
    ["Barishal", "out", 390, 0.812, 0.088, 0.51],
  ];
  var WEEKDAY = [1.07, 1.03, 1.0, 1.01, 0.97, 0.6, 0.9]; // Sunday first; Friday is the weekend
  var DAY = 86400000, DAYS = 60;
  var today = Math.floor(Date.now() / DAY);

  function rnd(a, b) { // steady pseudo-random number in 0..1 for a pair of integers
    var t = (a * 374761393 + b * 668265263) | 0;
    t = (t ^ (t >>> 13)) * 1274126177 | 0;
    return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
  }

  // build[h][i]: one record per hub per day, oldest first
  var data = HUBS.map(function (h, hi) {
    var rows = [];
    for (var i = 0; i < DAYS; i++) {
      var d = today - DAYS + i, wd = new Date(d * DAY).getUTCDay();
      var growth = 1 + 0.0016 * i;
      var p = Math.round(h[2] * WEEKDAY[wd] * growth * (0.93 + 0.14 * rnd(d, hi)));
      var sr = Math.min(0.97, h[3] + 0.03 * (rnd(d, hi + 40) - 0.5));
      // three hubs fall behind in the last ten days: that is what the table is for
      var slip = (hi === 4 || hi === 7 || hi === 12) && i > DAYS - 11 ? 1 + 0.1 * (i - (DAYS - 11)) : 1;
      var bl = Math.round(h[2] * h[4] * slip * (0.8 + 0.4 * rnd(d, hi + 80)));
      var drag = 1 + 0.12 * (slip - 1);
      var fa = Math.min(0.96, h[5] + 0.05 * (rnd(d, hi + 120) - 0.5)) / drag;
      rows.push({ d: d, p: p, ok: Math.round(p * sr / drag), bl: bl, fa: Math.round(p * fa) });
    }
    return rows;
  });

  var S = { zone: "all", days: 14, m: "p" };
  var MEAS = {
    p: { name: "Parcels processed", unit: "", kind: "bar" },
    sr: { name: "Delivery success", unit: "%", kind: "line" },
    bl: { name: "Backlog aged 3+ days", unit: "", kind: "bar" },
    fa: { name: "First attempt within 24 h", unit: "%", kind: "line" },
  };
  var nf = new Intl.NumberFormat("en-US");
  var df = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svg(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }
  function pick() { var out = []; HUBS.forEach(function (h, i) { if (S.zone === "all" || h[1] === S.zone) out.push(i); }); return out; }

  function totals(ids, from, to) { // days from..to-1
    var t = { p: 0, ok: 0, fa: 0, bl: 0 };
    ids.forEach(function (h) {
      for (var i = from; i < to; i++) { var r = data[h][i]; t.p += r.p; t.ok += r.ok; t.fa += r.fa; }
      t.bl += data[h][to - 1].bl;
    });
    return t;
  }
  function daily(ids, i) {
    var t = { p: 0, ok: 0, bl: 0, fa: 0 };
    ids.forEach(function (h) { var r = data[h][i]; t.p += r.p; t.ok += r.ok; t.bl += r.bl; t.fa += r.fa; });
    return { d: data[0][i].d, p: t.p, sr: 100 * t.ok / t.p, bl: t.bl, fa: 100 * t.fa / t.p };
  }
  function delta(node, now, was, opts) {
    var diff = opts.points ? now - was : 100 * (now - was) / was, flat = Math.abs(diff) < 0.05;
    var up = diff > 0, good = opts.lowerIsBetter ? !up : up;
    node.className = "d " + (flat ? "flat" : good ? "up" : "down");
    node.textContent = (flat ? "No change" : (up ? "\u25B2 " : "\u25BC ") + Math.abs(diff).toFixed(1) + (opts.points ? " pts" : "%"));
  }

  // ----- controls -----
  function seg(host, key, options) {
    Object.keys(options).forEach(function (v) {
      var b = el("button", "", options[v]); b.type = "button";
      b.setAttribute("aria-pressed", String(S[key] == v));
      b.addEventListener("click", function () {
        S[key] = key === "days" ? +v : v;
        host.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        render();
      });
      host.appendChild(b);
    });
  }
  seg(root.querySelector("[data-seg=zone]"), "zone", ZONES);
  seg(root.querySelector("[data-seg=days]"), "days", { 14: "14 days", 30: "30 days" });

  var kp = {}; ["p", "sr", "bl", "fa"].forEach(function (k) {
    kp[k] = root.querySelector("[data-kpi=" + k + "]");
    kp[k].addEventListener("click", function () { S.m = k; render(); });
  });
  var chart = root.querySelector(".chart"), tip = root.querySelector(".tip"), title = root.querySelector(".chart-title");
  var daysNote = document.querySelector("[data-days]"), brief = root.querySelector("[data-brief]");
  var tbody = root.querySelector(".hubs tbody"), srTable = root.querySelector("[data-sr]");

  function render() {
    daysNote.textContent = S.days;
    Object.keys(kp).forEach(function (k) { kp[k].setAttribute("aria-pressed", String(k === S.m)); });
    var ids = pick(), to = DAYS, from = DAYS - S.days, prev = from - S.days;
    var now = totals(ids, from, to), was = totals(ids, prev, from);
    kp.p.querySelector(".v").textContent = nf.format(now.p);
    delta(kp.p.querySelector(".d"), now.p, was.p, {});
    kp.sr.querySelector(".v").textContent = (100 * now.ok / now.p).toFixed(1) + "%";
    delta(kp.sr.querySelector(".d"), 100 * now.ok / now.p, 100 * was.ok / was.p, { points: true });
    kp.bl.querySelector(".v").textContent = nf.format(now.bl);
    delta(kp.bl.querySelector(".d"), now.bl, was.bl, { lowerIsBetter: true });
    kp.fa.querySelector(".v").textContent = (100 * now.fa / now.p).toFixed(1) + "%";
    delta(kp.fa.querySelector(".d"), 100 * now.fa / now.p, 100 * was.fa / was.p, { points: true });

    var series = []; for (var i = from; i < to; i++) series.push(daily(ids, i));
    draw(series);

    // hubs with the largest share of parcels stuck
    var rows = ids.map(function (h) {
      var t = totals([h], from, to), last = data[h][to - 1];
      return { name: HUBS[h][0], zone: HUBS[h][1] === "all" ? "" : ZONES[HUBS[h][1]], p: t.p, sr: 100 * t.ok / t.p, bl: last.bl, share: 100 * last.bl / (t.p / S.days) };
    }).sort(function (a, b) { return b.share - a.share; }).slice(0, 4);
    var top = rows[0].share;
    // the reading a manager wants first: who, why, and what to check
    var dv = 100 * (now.p - was.p) / was.p, db = 100 * (now.bl - was.bl) / was.bl, w = rows[0];
    var netSr = 100 * now.ok / now.p, gap = netSr - w.sr;
    brief.textContent = "";
    brief.appendChild(el("b", "", w.name + " needs attention"));
    brief.appendChild(el("span", "", nf.format(w.bl) + " aged parcels, " + w.share.toFixed(0) + "% of its daily volume. Delivery success is " + Math.abs(gap).toFixed(1) + " points " + (gap >= 0 ? "below" : "above") + " the average for " + (S.zone === "all" ? "the network" : ZONES[S.zone]) + "."));
    brief.appendChild(el("span", "net", (S.zone === "all" ? "Network" : ZONES[S.zone]) + ": backlog " + (db >= 0 ? "up " : "down ") + Math.abs(db).toFixed(1) + "%, volume " + (dv >= 0 ? "up " : "down ") + Math.abs(dv).toFixed(1) + "%."));
    var act = el("span", "act"); act.appendChild(el("b", "", "Investigate "));
    act.appendChild(document.createTextNode(gap >= 3 ? "failed delivery attempts first: success there is well below average." : "whether aged parcels are being sent out at all: rider capacity and dispatch. Success there is close to average."));
    brief.appendChild(act);
    tbody.textContent = "";
    rows.forEach(function (r) {
      var tr = el("tr");
      tr.appendChild(el("td", "", r.name));
      tr.appendChild(el("td", "z opt", r.zone));
      tr.appendChild(el("td", "", nf.format(r.bl)));
      var td = el("td", "", r.share.toFixed(0) + "%"), m = el("span", "meter"), bar = el("i");
      bar.style.width = Math.round(100 * r.share / top) + "%"; m.appendChild(bar); td.appendChild(m);
      tr.appendChild(td);
      tr.appendChild(el("td", "", r.sr.toFixed(1) + "%"));
      tbody.appendChild(tr);
    });
  }

  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; }

  // The chart is drawn at the size of its box: one unit is one pixel, so labels keep their set size and the
  // number of bars, their width and the date labels all follow the width. still = redraw without the entrance animation.
  var lastSeries = null;
  function draw(series, still) {
    lastSeries = series;
    chart.classList.toggle("still", !!still);
    var fs = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
    var cw = Math.max(200, Math.round(chart.clientWidth || 560)), small = cw < 430;
    var M = MEAS[S.m], W = cw, H = small ? Math.round(215 * fs) : Math.round(Math.max(168 * fs, Math.min(300 * fs, cw * 0.3))),
      L = Math.round((small ? 40 : 44) * fs), R = 8, T = 10, B = Math.round((small ? 28 : 24) * fs), pw = W - L - R, ph = H - T - B;
    title.textContent = M.name + ", by day";
    var vals = series.map(function (r) { return r[S.m]; }), lo = 0, hi;
    var step;
    if (M.kind === "line") {
      lo = Math.floor(Math.min.apply(null, vals) - 1); hi = Math.ceil(Math.max.apply(null, vals) + 1);
      step = Math.ceil((hi - lo) / 4); hi = lo + step * Math.ceil((hi - lo) / step);
    } else {
      hi = niceMax(Math.max.apply(null, vals) * 1.04);
      var lead = hi / Math.pow(10, Math.floor(Math.log10(hi)));
      step = hi / (lead === 1 || lead === 2 ? 4 : 5);
    }
    var y = function (v) { return T + ph - ph * (v - lo) / (hi - lo); };
    var band = pw / series.length, x = function (i) { return L + band * (i + 0.5); };
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": M.name + " for each of the last " + S.days + " days. The table after the chart lists the values." });
    for (var v = lo; v <= hi + 1e-9; v += step) {
      var gy = y(v);
      s.appendChild(svg("line", { class: "grid", x1: L, x2: W - R, y1: gy, y2: gy }));
      var t = svg("text", { class: "axis", x: L - 8, y: gy + 4 * fs, "text-anchor": "end" });
      t.textContent = M.unit ? v.toFixed(0) + "%" : v >= 1000 ? +(v / 1000).toFixed(1) + "k" : String(+v.toFixed(0));
      s.appendChild(t);
    }
    // date labels: as many as fit without touching
    var need = Math.ceil((small ? 58 : 52) * fs / band), every = 14;
    [1, 2, 5, 7, 10].some(function (n) { if (n >= need) { every = n; return true; } return false; });
    series.forEach(function (r, i) {
      if ((series.length - 1 - i) % every) return;
      var t = svg("text", { class: "axis", x: x(i), y: H - 6 * fs, "text-anchor": "middle" });
      t.textContent = df.format(new Date(r.d * DAY)); s.appendChild(t);
    });
    var avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    var marks = [], cross = null, dot = null;
    if (M.kind === "bar") {
      var bw = Math.max(2, Math.min(34 * fs, band * 0.66));
      series.forEach(function (r, i) {
        var top = y(r[S.m]), h = T + ph - top, rr = Math.min(4, bw / 2, h);
        var bx = x(i) - bw / 2, by = T + ph;
        var p = svg("path", { class: "bar", d: "M" + bx + " " + by + "V" + (top + rr) + "q0 " + (-rr) + " " + rr + " " + (-rr) + "h" + (bw - 2 * rr) + "q" + rr + " 0 " + rr + " " + rr + "V" + by + "z" });
        p.style.animationDelay = i * 16 + "ms"; s.appendChild(p); marks.push(p);
      });
    } else {
      s.appendChild(svg("path", { class: "line", pathLength: 1, d: series.map(function (r, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(r[S.m]).toFixed(1); }).join("") }));
      cross = svg("line", { class: "cross", y1: T, y2: T + ph, visibility: "hidden" }); s.appendChild(cross);
      dot = svg("circle", { class: "dot", r: 5, visibility: "hidden" }); s.appendChild(dot);
      var end = series.length - 1;
      s.appendChild(svg("circle", { class: "dot", r: 4.5, cx: x(end), cy: y(series[end][S.m]) }));
    }
    s.appendChild(svg("line", { class: "ref", x1: L, x2: W - R, y1: y(avg), y2: y(avg) }));
    var hit = svg("rect", { x: L, y: T, width: pw, height: ph + B, fill: "transparent" });
    s.appendChild(hit);
    function show(ev) {
      var box = s.getBoundingClientRect(), px = (ev.clientX - box.left) * W / box.width;
      var i = Math.max(0, Math.min(series.length - 1, Math.floor((px - L) / band))), r = series[i], val = r[S.m];
      marks.forEach(function (m, k) { m.classList.toggle("on", k === i); });
      if (cross) { cross.setAttribute("x1", x(i)); cross.setAttribute("x2", x(i)); cross.setAttribute("visibility", "visible"); dot.setAttribute("cx", x(i)); dot.setAttribute("cy", y(val)); dot.setAttribute("visibility", "visible"); }
      tip.textContent = "";
      tip.appendChild(el("b", "", M.unit ? val.toFixed(1) + "%" : nf.format(val)));
      tip.appendChild(document.createTextNode(new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(r.d * DAY))));
      var cx = x(i) * box.width / W, half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(box.width - half, cx)) + "px";
      tip.style.top = (y(val) * box.height / H - 10) + "px";
      tip.classList.add("show");
    }
    function hide() { tip.classList.remove("show"); marks.forEach(function (m) { m.classList.remove("on"); }); if (cross) { cross.setAttribute("visibility", "hidden"); dot.setAttribute("visibility", "hidden"); } }
    hit.addEventListener("pointermove", show); hit.addEventListener("pointerdown", show); hit.addEventListener("pointerleave", hide);
    chart.replaceChild(s, chart.querySelector("svg"));

    // the same values as a table, for screen readers
    srTable.textContent = "";
    var cap = el("caption", "", M.name + " by day"); srTable.appendChild(cap);
    series.forEach(function (r) {
      var tr = el("tr"); tr.appendChild(el("th", "", df.format(new Date(r.d * DAY))));
      tr.appendChild(el("td", "", M.unit ? r[S.m].toFixed(1) + "%" : nf.format(r[S.m]))); srTable.appendChild(tr);
    });
  }

  render();
  // redraw when the chart's own box changes size (window resize, rotation, zoom), once per frame, keeping the selection
  var lastW = chart.clientWidth, frame = 0;
  function onSize() {
    if (frame) return;
    frame = requestAnimationFrame(function () {
      frame = 0;
      var w = chart.clientWidth;
      if (w && Math.abs(w - lastW) >= 1 && lastSeries) { lastW = w; tip.classList.remove("show"); draw(lastSeries, true); }
    });
  }
  if ("ResizeObserver" in window) new ResizeObserver(onSize).observe(chart); else window.addEventListener("resize", onSize);
})();
