/* Page behaviour: case study drawer, small-screen menu, recordings, things that start on scroll. */
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var base = function () { return location.pathname + location.search; };

  /* ----- case study drawer. The address, the Back button and the open panel always agree. ----- */
  var cases = JSON.parse(document.getElementById("case-data").textContent);
  var dlg = document.getElementById("case"), opener = null;
  function f(name) { return dlg.querySelector('[data-f="' + name + '"]'); }
  function mk(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var nfmt = new Intl.NumberFormat("en-US");
  /* small working examples shown inside a case study. All figures in them are invented. */
  var WIDGETS = {
    recon: { title: "Try the check, with invented figures", draw: function (host) {
      var rows = [["Parcels, Inside Dhaka", 18311, 18240], ["Parcels, Outside Dhaka", 9870, 9870], ["Delivery fee, Tk", 1204550, 1204550]];
      var t = mk("table", "recon"), head = mk("tr"); ["Check", "Source", "Cache", "Result"].forEach(function (h) { var th = mk("th", "", h); th.scope = "col"; head.appendChild(th); }); t.appendChild(head);
      var cells = rows.map(function (r) { var tr = mk("tr"); tr.appendChild(mk("td", "", r[0])); tr.appendChild(mk("td", "", nfmt.format(r[1]))); var c = mk("td", "", nfmt.format(r[2])), res = mk("td"); tr.appendChild(c); tr.appendChild(res); t.appendChild(tr); return { c: c, res: res, src: r[1], cache: r[2] }; });
      var status = mk("p", "recon-status"), btn = mk("button", "recon-btn"); btn.type = "button"; status.setAttribute("aria-live", "polite");
      function paint(fixed) {
        cells.forEach(function (x) { var v = fixed ? x.src : x.cache, ok = v === x.src; x.c.textContent = nfmt.format(v); x.res.textContent = ok ? "Match" : nfmt.format(x.src - v) + " missing"; x.res.className = ok ? "ok" : "bad"; });
        status.className = "recon-status " + (fixed ? "ok" : "bad");
        status.textContent = fixed ? "All checks pass. The page is published." : "Publish blocked. Managers keep the last correct page until the gap is explained.";
        btn.textContent = fixed ? "Break it again" : "Reload the missing rows"; btn.dataset.fixed = fixed ? "1" : "";
      }
      btn.addEventListener("click", function () { paint(!btn.dataset.fixed); });
      host.appendChild(t); host.appendChild(status); host.appendChild(btn); paint(false);
    } },
    risk: { title: "An example risk report, from the synthetic benchmark", draw: function (host) {
      var R = JSON.parse(document.getElementById("risk-data").textContent), pc = function (x) { return Math.round(100 * x) + "%"; };
      var pts = function (v) { return (v >= 0 ? "+" : "\u2212") + Math.abs(v).toFixed(1); };
      var box = mk("div", "risk"), top = mk("p", "risk-top"); top.appendChild(mk("b", "", "Merchant " + nfmt.format(R.merchant) + ", simulated")); top.appendChild(mk("span", "", "High risk: " + pc(R.score) + " chance of leaving in 30 days")); box.appendChild(top);
      box.appendChild(mk("p", "risk-base", "The average merchant's risk is " + pc(R.base_prob) + ". What moves this one away from it:"));
      var rows = R.top.map(function (r) { return [r.text, r.points]; }).concat([["Everything else", R.rest_points]]);
      var most = Math.max.apply(null, rows.map(function (r) { return Math.abs(r[1]); }));
      rows.forEach(function (r) {
        var row = mk("div", "risk-row"); row.appendChild(mk("span", "", r[0])); var track = mk("i", r[1] >= 0 ? "up" : "dn"), bar = mk("b"); bar.style.width = Math.max(3, 50 * Math.abs(r[1]) / most) + "%"; track.appendChild(bar); row.appendChild(track);
        row.appendChild(mk("em", r[1] >= 0 ? "up" : "dn", pts(r[1]))); box.appendChild(row); });
      var sum = mk("p", "risk-sum"); sum.appendChild(document.createTextNode(pc(R.base_prob) + " average, " + pts(Math.round(1000 * (R.score - R.base_prob)) / 10) + " points, gives ")); sum.appendChild(mk("b", "", pc(R.score))); box.appendChild(sum);
      box.appendChild(mk("p", "risk-note", "Each bar is a SHAP value in percentage points: how far that reason moves the predicted risk up (orange, to the right) or down (green, to the left) from the average merchant. They add up exactly to the score."));
      var act = mk("p", "risk-act"); act.appendChild(mk("b", "", "Suggested action: ")); act.appendChild(document.createTextNode("the account manager calls within two days. " + (R.churned ? "In the benchmark, this merchant did go on to leave." : "In the benchmark, this merchant stayed."))); box.appendChild(act); host.appendChild(box);
    } },
    planner: { title: "The planner, rebuilt as a public demo", draw: function (host) {
      var b = mk("a", "open-demo", "Open the interactive planner"); b.href = "planner/"; host.appendChild(b);
      var a = mk("a", "planner-shot"); a.href = "planner/"; var img = mk("img"); img.src = "assets/media/planner.jpg"; img.alt = "Screenshot of the forecast and capacity planner"; img.loading = "lazy"; a.appendChild(img); host.appendChild(a);
    } }
  };
  function fill(id) {
    var c = cases[id];
    f("line").textContent = c.line + " line";
    dlg.querySelector(".case-line i").style.background = c.color;
    f("state").textContent = c.state === "proto" ? "Working prototype" : "In daily use";
    ["title", "problem", "built", "result", "role", "stack"].forEach(function (k) { f(k).textContent = c[k]; });
    var ul = f("how"); ul.textContent = "";
    c.how.forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
    f("example").textContent = c.example || "";
    dlg.querySelector('[data-x="example"]').hidden = f("example").hidden = !c.example;
    var wd = f("widget"), wt = dlg.querySelector('[data-x="widget"]'); wd.textContent = "";
    wd.hidden = wt.hidden = !c.widget;
    if (c.widget) { wt.textContent = WIDGETS[c.widget].title; WIDGETS[c.widget].draw(wd); }
    var ck = f("check"); ck.textContent = ""; ck.hidden = dlg.querySelector('[data-x="check"]').hidden = !c.check;
    if (c.check) {
      ck.appendChild(mk("p", "", c.check.intro));
      var tb = mk("table", "check"); c.check.rows.forEach(function (r) { var tr = mk("tr"), th = mk("th", "", r[0]); th.scope = "row"; tr.appendChild(th); tr.appendChild(mk("td", "", r[1])); tb.appendChild(tr); }); ck.appendChild(tb);
      ck.appendChild(mk("p", "check-note", c.check.note));
      var more = mk("a", "check-link", c.check.link[0]); more.href = c.check.link[1]; ck.appendChild(more);
    }
    ["prev", "next"].forEach(function (dir) {
      var b = dlg.querySelector('[data-go="' + dir + '"]'), to = c[dir];
      b.hidden = !to; b.dataset.id = to || ""; b.textContent = "";
      if (to) {
        var s = document.createElement("small"); s.textContent = dir === "prev" ? "Previous stop" : "Next stop on this line";
        b.appendChild(s); b.appendChild(document.createTextNode(cases[to].name));
      }
    });
    dlg.querySelector(".case-nav").hidden = !c.prev && !c.next;
    document.querySelectorAll(".st.on").forEach(function (n) { n.classList.remove("on"); });
    var st = document.querySelector('.map-svg .st[data-case="' + id + '"]'); if (st) st.classList.add("on");
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0; dlg.querySelector(".case-x").focus();
  }
  function open(id) {
    if (!cases[id]) return;
    var state = { caseId: id };
    if (history.state && history.state.caseId) history.replaceState(state, "", "#case-" + id);
    else history.pushState(state, "", "#case-" + id);
    fill(id);
  }
  function shut() { // every way of closing goes through history, so Back and Close do the same thing
    if (history.state && history.state.caseId) history.back(); else if (dlg.open) dlg.close();
  }
  window.addEventListener("popstate", function (ev) {
    if (ev.state && ev.state.caseId && cases[ev.state.caseId]) fill(ev.state.caseId);
    else if (dlg.open) dlg.close();
  });
  dlg.addEventListener("cancel", function (ev) { ev.preventDefault(); shut(); }); // Escape
  dlg.addEventListener("close", function () {
    document.querySelectorAll(".st.on").forEach(function (n) { n.classList.remove("on"); });
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  });
  dlg.addEventListener("click", function (ev) {
    if (ev.target === dlg || ev.target.closest(".case-x")) return shut();
    var go = ev.target.closest("[data-go]");
    if (go && go.dataset.id) open(go.dataset.id);
  });
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest("[data-case]");
    if (!a) return;
    ev.preventDefault(); opener = a; open(a.dataset.case);
    if (a.dataset.show) { var part = dlg.querySelector('[data-x="' + a.dataset.show + '"]'); if (part && !part.hidden) part.scrollIntoView({ block: "start" }); }
  });
  window.addEventListener("hashchange", function () { // a case link typed or clicked while the page is already open
    var h = location.hash.match(/^#case-(.+)$/);
    if (h && cases[h[1]] && !(history.state && history.state.caseId)) { history.replaceState({ caseId: h[1] }, "", location.hash); fill(h[1]); }
  });
  var m = location.hash.match(/^#case-(.+)$/);
  if (m && cases[m[1]]) { // opened from a shared link: put the plain page underneath so Back closes the panel
    history.replaceState(null, "", base());
    document.getElementById("map").scrollIntoView();
    open(m[1]);
  }

  /* on a phone the map list starts with the first line open, not the three shared steps */
  var trunk = document.querySelector(".map-list details");
  if (trunk && window.matchMedia("(max-width: 760px)").matches) trunk.open = false;

  /* ----- all work: one group at a time. Without this script every group is shown, one after another. ----- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".work-tabs [role=tab]"));
  function pick(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false"); t.tabIndex = on ? 0 : -1;
      var p = document.getElementById(t.getAttribute("aria-controls")); if (on) p.removeAttribute("data-off"); else p.setAttribute("data-off", "");
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { pick(t); });
    t.addEventListener("keydown", function (ev) {
      var to = ev.key === "ArrowRight" ? i + 1 : ev.key === "ArrowLeft" ? i - 1 : ev.key === "Home" ? 0 : ev.key === "End" ? tabs.length - 1 : null;
      if (to === null) return;
      ev.preventDefault(); pick(tabs[(to + tabs.length) % tabs.length], true);
    });
  });

  /* ----- small-screen menu ----- */
  var menu = document.querySelector(".menu");
  if (menu) {
    menu.addEventListener("click", function (ev) { if (ev.target.closest("a")) menu.open = false; });
    document.addEventListener("click", function (ev) { if (menu.open && !menu.contains(ev.target)) menu.open = false; });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
  }

  /* ----- start things when they come into view ----- */
  function count(node) {
    var end = +node.dataset.count, t0 = null, dec = (node.dataset.count.split(".")[1] || "").length, fmt = new Intl.NumberFormat("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (calm) return;
    node.textContent = "0";
    function tick(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / 1100), eased = 1 - Math.pow(1 - k, 3);
      node.textContent = fmt.format(dec ? end * eased : Math.round(end * eased));
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  document.querySelectorAll(".res-card, .feat, .proj, .lead-grid > div, .flow, .de-facts > div").forEach(function (n) {
    var i = Array.prototype.indexOf.call(n.parentNode.children, n);
    n.setAttribute("data-rise", ""); n.style.setProperty("--d", (i % 3) * 0.09 + "s");
  });
  if (!("IntersectionObserver" in window)) { document.documentElement.className = ""; return; }
  var once = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      it.target.classList.add("seen");
      it.target.querySelectorAll("[data-count]").forEach(count);
      once.unobserve(it.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll("[data-rise], .map").forEach(function (n) { once.observe(n); });

  /* ----- project recordings: the visitor starts and stops them, one at a time ----- */
  var vids = Array.prototype.slice.call(document.querySelectorAll("video[data-src]"));
  function label(v) { var b = v.parentNode.querySelector(".play"); b.classList.toggle("playing", !v.paused); b.querySelector("span").textContent = v.paused ? "Play demo" : "Pause"; b.setAttribute("aria-label", (v.paused ? "Play" : "Pause") + " the recording of " + v.dataset.name); }
  vids.forEach(function (v) {
    var b = v.parentNode.querySelector(".play");
    b.addEventListener("click", function () {
      if (!v.src) v.src = v.dataset.src;
      if (v.paused) { vids.forEach(function (o) { if (o !== v && !o.paused) o.pause(); }); v.play(); } else v.pause();
    });
    v.addEventListener("play", function () { label(v); }); v.addEventListener("pause", function () { label(v); });
    var z = v.parentNode.querySelector(".zoom");
    if (!v.requestFullscreen && !v.webkitEnterFullscreen) z.hidden = true;
    z.addEventListener("click", function () {
      if (!v.src) v.src = v.dataset.src;
      if (v.requestFullscreen) v.requestFullscreen().then(function () { v.play(); }).catch(function () {});
      else { v.play(); v.webkitEnterFullscreen(); } // iPhone
    });
  });
  document.addEventListener("fullscreenchange", function () { vids.forEach(function (v) { v.controls = document.fullscreenElement === v; }); });
  var away = new IntersectionObserver(function (items) { items.forEach(function (it) { if (!it.isIntersecting && !it.target.paused) it.target.pause(); }); }, { threshold: 0.2 });
  vids.forEach(function (v) { away.observe(v); });

  /* ----- project row on phones: show where you are and give buttons, not only a swipe ----- */
  var row = document.querySelector(".projs"), pager = document.querySelector(".pager");
  if (row && pager) {
    var cards = [], out = pager.querySelector("span"), mq = window.matchMedia("(max-width: 760px)");
    var count = function () { cards = Array.prototype.filter.call(row.children, function (c) { return c.offsetParent !== null; }); };
    var at = function () { var w = cards[0].getBoundingClientRect().width + 14; return Math.min(cards.length - 1, Math.round(row.scrollLeft / w)); };
    var paint = function () { count(); pager.hidden = !mq.matches; var i = at(); out.textContent = "Project " + (i + 1) + " of " + cards.length; pager.children[0].disabled = i === 0; pager.children[2].disabled = i === cards.length - 1; };
    var all = document.querySelector(".all-proj button");
    if (all) all.addEventListener("click", function () {
      row.classList.add("all"); all.parentNode.hidden = true; paint();
      var first = row.querySelector(".proj.extra"); if (first) { first.setAttribute("tabindex", "-1"); first.focus({ preventScroll: true }); first.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest", inline: "start" }); }
    });
    row.addEventListener("scroll", function () { requestAnimationFrame(paint); }, { passive: true });
    pager.addEventListener("click", function (ev) { var b = ev.target.closest("[data-step]"); if (!b) return; var i = Math.max(0, Math.min(cards.length - 1, at() + +b.dataset.step)); cards[i].scrollIntoView({ behavior: calm ? "auto" : "smooth", inline: "start", block: "nearest" }); });
    mq.addEventListener("change", paint); paint();
  }
})();
