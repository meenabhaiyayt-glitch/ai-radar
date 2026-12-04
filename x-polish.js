/* AI Radar UI polish (v43): smooth circular reveal when switching light/dark.
   Wraps the existing #x-theme click handler; falls back to it untouched. */
(function () {
  var btn = document.getElementById("x-theme");
  if (!btn || !document.startViewTransition) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement, inner = false;
  btn.addEventListener("click", function (e) {
    if (inner) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add("x-vt");
    var vt;
    try {
      vt = document.startViewTransition(function () { inner = true; btn.click(); inner = false; root.classList.remove("x-theming"); });
    } catch (err) { root.classList.remove("x-vt"); inner = true; btn.click(); inner = false; return; }
    vt.ready.then(function () {
      root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
    vt.finished.then(function () { root.classList.remove("x-vt"); }, function () { root.classList.remove("x-vt"); });
  }, true);
})();

/* "Make your own feed": chips hop to new spots around the button every few seconds,
   never overlapping each other or the button. The button already stacks above
   the chips (z-index 2 vs 1) and the chips take no pointer events (CSS), so
   even a chip gliding past the button mid-transition can never cover it. */
(function () {
  var stage = document.querySelector("#quiz-promo .x-feed__stage");
  if (!stage) return;
  var chips = [].slice.call(stage.querySelectorAll(".x-feed__chips li"));
  var btn = stage.querySelector(".x-feed__wrap");
  function hit(a, b, g) { return a.l < b.r + g && a.r + g > b.l && a.t < b.b + g && a.b + g > b.t; }
  function layout() {
    var W = stage.clientWidth, H = stage.clientHeight, pad = 8;
    if (!W || !H) return null;
    var br = btn.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var bx = { l: br.left - sr.left, r: br.right - sr.left, t: br.top - sr.top, b: br.bottom - sr.top };
    var placed = [], out = [];
    for (var i = 0; i < chips.length; i++) {
      var w = chips[i].offsetWidth, h = chips[i].offsetHeight, ok = false;
      for (var n = 0; n < 120 && !ok; n++) {
        var x = pad + Math.random() * Math.max(0, W - w - pad * 2), y = pad + Math.random() * Math.max(0, H - h - pad * 2);
        var r = { l: x, r: x + w, t: y, b: y + h };
        if (hit(r, bx, 24)) continue;
        ok = true;
        for (var k = 0; k < placed.length; k++) if (hit(r, placed[k], 12)) { ok = false; break; }
        if (ok) { placed.push(r); out.push([x + w / 2, y + h / 2]); }
      }
      if (!ok) return null;
    }
    return out;
  }
  function place() {
    var pos = null;
    for (var tries = 0; tries < 40 && !pos; tries++) pos = layout();
    if (!pos) return; /* keep the last good layout */
    chips.forEach(function (li, i) {
      li.style.setProperty("--x", pos[i][0] + "px");
      li.style.setProperty("--y", pos[i][1] + "px");
    });
    stage.classList.add("is-ready");
  }
  function start() {
    place();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var timer = setInterval(place, 2600);
    document.addEventListener("visibilitychange", function () {
      clearInterval(timer); if (!document.hidden) timer = setInterval(place, 2600);
    });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(place, 150); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();

/* Loading state (v47): turns each plain "Loading …" into a cute radar with
   rotating, personal messages. Site code still replaces it when data lands. */
(function () {
  var LINES = {
    releases: ["Scanning today's launches", "Catching fresh drops", "Checking every lab's blog"],
    models: ["Waking up the models", "Lining up the smartest ones", "Reading the leaderboards"],
    tools: ["Sharpening the tools", "Finding tools you'll open today", "Sorting the good from the hype"],
    offers: ["Hunting free offers", "Checking what's still free", "Counting the deals"],
    alternatives: ["Finding free alternatives", "Skipping the paywalls", "Matching free picks"],
    apps: ["Spotting new AI apps", "Unboxing fresh apps", "Checking what just shipped"],
    benchmarks: ["Crunching benchmark scores", "Lining up the numbers", "Running the race"],
    charts: ["Drawing the charts", "Plotting the scores", "Connecting the dots"],
    prompts: ["Polishing prompts", "Picking prompts that work", "Warming up the words"],
    saved: ["Fetching your saved picks", "Opening your stash", "Getting your list"],
    def: ["Tuning the radar", "Almost there", "Picking up signals"]
  };
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function first() {
    try { var u = window.__radarAuth && window.__radarAuth.getUser(); if (!u) return "";
      var m = u.user_metadata || {}; var n = (m.full_name || m.name || "").trim().split(" ")[0]; return n; } catch (e) { return ""; }
  }
  function key(t) { t = t.toLowerCase(); for (var k in LINES) if (t.indexOf(k) !== -1) return k; if (t.indexOf("alternative") !== -1) return "alternatives"; return "def"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function upgrade(el) {
    if (el.classList.contains("x-ld")) return;
    var label = (el.textContent || "").trim(), lines = LINES[key(label)], i = 0;
    el.classList.add("x-ld");
    el.setAttribute("role", "status"); el.setAttribute("aria-label", label || "Loading");
    el.innerHTML = '<span class="x-ld__radar" aria-hidden="true"><span class="x-ld__blip"></span><span class="x-ld__blip"></span><span class="x-ld__blip"></span><span class="x-ld__face"></span></span>' +
      '<span class="x-ld__body" aria-hidden="true"><span class="x-ld__msg"></span><span class="x-ld__bars"><i></i><i></i></span></span>';
    var msg = el.querySelector(".x-ld__msg");
    function text() { var n = first(), l = lines[i % lines.length] + "…"; return n && i % lines.length === 0 ? "Hey <b>" + esc(n) + "</b>, " + esc(l.charAt(0).toLowerCase() + l.slice(1)) : esc(l); }
    msg.innerHTML = text();
    if (RM) return;
    var t = setInterval(function () {
      if (!el.isConnected) return clearInterval(t);
      msg.classList.add("is-out");
      setTimeout(function () { i++; msg.innerHTML = text(); msg.classList.remove("is-out"); }, 350);
    }, 1800);
  }
  function scan(root) { [].forEach.call((root || document).querySelectorAll(".x-loading:not(.x-ld)"), upgrade); }
  scan();
  if (window.MutationObserver) new MutationObserver(function (ms) {
    for (var a = 0; a < ms.length; a++) for (var b = 0; b < ms[a].addedNodes.length; b++) {
      var n = ms[a].addedNodes[b]; if (n.nodeType !== 1) continue;
      if (n.classList.contains("x-loading")) upgrade(n); else if (n.querySelector) scan(n);
    }
  }).observe(document.body, { childList: true, subtree: true });
})();

/* v48: full-screen quiz extras (progress bar, step animation) */
(function () {
  function wire(modal) {
    var stepEl = modal.querySelector("#x-quiz-step"), top = modal.querySelector(".x-quiz__top");
    if (!stepEl || !top || top.querySelector(".x-qprog")) return;
    var prog = document.createElement("span"); prog.className = "x-qprog"; prog.setAttribute("aria-hidden", "true");
    top.insertBefore(prog, top.querySelector(".x-quiz__x"));
    var lastTitle = "";
    function sync() {
      var m = (stepEl.textContent || "").match(/(\d+)\s+of\s+(\d+)/); if (!m) return;
      var cur = +m[1], tot = +m[2];
      if (prog.children.length !== tot) prog.innerHTML = new Array(tot + 1).join("<i></i>");
      [].forEach.call(prog.children, function (i, k) { i.classList.toggle("is-on", k < cur); });
      var t = modal.querySelector("#x-quiz-title"), title = t ? t.textContent : "";
      if (title !== lastTitle) {
        lastTitle = title;
        [t, modal.querySelector("#x-quiz-hint")].forEach(function (el) { if (!el) return; el.classList.remove("x-qanim"); void el.offsetWidth; el.classList.add("x-qanim"); });
      }
    }
    new MutationObserver(sync).observe(modal, { childList: true, subtree: true, characterData: true });
    sync();
  }
  var q = document.getElementById("x-quiz"); if (q) wire(q);
  new MutationObserver(function () { var m = document.getElementById("x-quiz"); if (m) wire(m); })
    .observe(document.body, { childList: true });
})();

/* v48: "Creating your feed" moment after the quiz, then a personal header on the home feed */
(function () {
  var d = document;
  var FLAG = { India: "🇮🇳", USA: "🇺🇸", UK: "🇬🇧", UAE: "🇦🇪", Canada: "🇨🇦", Australia: "🇦🇺", Other: "🌍" };
  var INT_ICON = { "Free Alternatives": "🔁", "Best AI Models": "⭐", "Free Offers": "🎁", "New Tools": "✨", "Prompts & Tricks": "💡" };
  var USE_ICON = { "Coding": "💻", "Images / Video": "🎬", "Writing": "✍️", "Business": "💼", "Study": "📚", "Bas explore karna hai": "🔍" };
  var USE_LBL = { "Bas explore karna hai": "Just exploring" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function firstName() { try { var u = window.__radarAuth && window.__radarAuth.getUser(); var m = (u && u.user_metadata) || {}; return String(m.full_name || m.name || "").trim().split(" ")[0]; } catch (e) { return ""; } }
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.__radarFeedIntro = function (p, mode) {
    try {
      p = p || {};
      var ints = p.interests || [], uses = p.use_case || [];
      var steps = [];
      if (p.country) steps.push((FLAG[p.country] || "🌍") + " Setting offers and prices for " + esc(p.country));
      if (ints.indexOf("Best AI Models") > -1) steps.push("⭐ Ranking the best AI models for you");
      if (uses.length) steps.push((USE_ICON[uses[0]] || "✨") + " Picking tools for " + esc(uses.map(function (u) { return USE_LBL[u] || u; }).slice(0, 2).join(" & ")));
      if (ints.indexOf("Free Offers") > -1 || ints.indexOf("Free Alternatives") > -1) steps.push("🎁 Finding free offers and alternatives");
      steps.push("🧭 Arranging your home page");
      steps = steps.slice(0, 4);
      var sats = [];
      if (p.country && FLAG[p.country]) sats.push(FLAG[p.country]);
      ints.forEach(function (i) { if (INT_ICON[i]) sats.push(INT_ICON[i]); });
      uses.forEach(function (u) { if (USE_ICON[u]) sats.push(USE_ICON[u]); });
      if (!sats.length) sats = ["⭐", "✨", "🎁"];
      sats = sats.slice(0, 5);
      var edit = mode === "edit";
      var el = d.createElement("div");
      el.className = "x-build"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      el.innerHTML = '<div class="x-build__in"><div class="x-build__orbit" aria-hidden="true"><span class="x-build__ring"></span>' +
        sats.map(function (s, i) { return '<span class="x-build__sat" style="--d:' + (-(6 / sats.length) * i).toFixed(2) + 's">' + s + "</span>"; }).join("") +
        '<span class="x-build__core"><span class="x-build__pct"><b>0</b><small>%</small></span></span></div>' +
        '<h2 class="x-build__title">' + (edit ? "Updating your <em>feed</em>" : "Creating your own <em>feed</em>") + "</h2>" +
        '<ol class="x-build__steps">' + steps.map(function (s) { return '<li><span class="x-build__dot"></span><span>' + s + "</span></li>"; }).join("") + "</ol></div>";
      d.body.appendChild(el);
      var lis = el.querySelectorAll("li"), pct = el.querySelector(".x-build__pct b");
      var total = RM ? 600 : (edit ? 2200 : 3400), per = total / lis.length, t0 = performance.now();
      function tick(t) {
        var k = Math.min((t - t0) / total, 1), e = 1 - Math.pow(1 - k, 2);
        pct.textContent = Math.round(e * 100);
        var at = Math.min(Math.floor((t - t0) / per), lis.length);
        [].forEach.call(lis, function (li, i) { li.classList.toggle("is-done", i < at); li.classList.toggle("is-on", i <= at); });
        if (k < 1) requestAnimationFrame(tick); else done();
      }
      requestAnimationFrame(tick);
      function done() {
        try { scrollTo({ top: 0, behavior: "instant" }); } catch (e) { scrollTo(0, 0); }
        paintHeader(true);
        el.classList.add("is-out");
        setTimeout(function () { el.remove(); }, 620);
        try { window.__radarQuiz && window.__radarQuiz.toast(edit ? "Your feed is updated." : "Your feed is ready ✨"); } catch (e) {}
      }
      return true;
    } catch (e) { return false; }
  };

  function greet() { var h = new Date().getHours(); return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }
  function paintHeader(fresh) {
    var fy = d.getElementById("foryou"); if (!fy) return;
    var p = window.__radarPrefs, u = window.__radarAuth && window.__radarAuth.getUser();
    var old = fy.querySelector(".x-me");
    if (!p || !u) { if (old) { old.remove(); var hd = fy.querySelector(".head"); if (hd) hd.hidden = false; } return; }
    var head = fy.querySelector(".head"); if (!head) return;
    var n = firstName(), tags = [];
    /* v-next: interests read as the strong chips (they drive the ranking),
       use case and country as quiet ones; Edit opens the existing quiz. */
    (p.interests || []).forEach(function (i) { tags.push('<span class="is-int">' + (INT_ICON[i] || "") + " " + esc(i) + "</span>"); });
    (p.use_case || []).forEach(function (x) { tags.push("<span>" + (USE_ICON[x] || "") + " " + esc(USE_LBL[x] || x) + "</span>"); });
    if (p.country) tags.push("<span>" + (FLAG[p.country] || "") + " " + esc(p.country) + "</span>");
    var _real = (p.interests || []).filter(function (i) { return ["Free Offers", "Best AI Models", "New Tools", "Free Alternatives", "Prompts & Tricks"].indexOf(i) > -1; });
    var sub = _real.length ? "Ranked for you by your interests, what you use AI for, and what's new." : "A starter mix of what's popular. Pick interests to make it yours.";
    var html = '<p class="head__eyebrow">Your feed</p><h2 class="x-me__hi">' + greet() + (n ? ", <em>" + esc(n) + "</em>" : "") + ".</h2>" +
      '<p class="x-me__sub">' + sub + "</p>" +
      '<div class="x-me__tags">' + tags.slice(0, 8).join("") + '<a class="x-me__edit" href="preferences">Edit picks</a></div>';
    var box = old || d.createElement("div");
    box.className = "x-me"; box.innerHTML = html;
    var eb = box.querySelector(".x-me__edit");
    if (eb) eb.addEventListener("click", function (e) { var q = window.__radarQuiz; if (q && q.openEdit) { e.preventDefault(); q.openEdit(); } });
    if (!old) head.parentNode.insertBefore(box, head);
    head.hidden = true;
    if (fresh && !RM) { fy.classList.remove("x-feed-new"); void fy.offsetWidth; fy.classList.add("x-feed-new"); }
  }
  d.addEventListener("airadar:prefs", function () { setTimeout(function () { paintHeader(false); }, 0); });
  try { window.__radarAuth && window.__radarAuth.onAuthChange(function () { setTimeout(function () { paintHeader(false); }, 0); }); } catch (e) {}
  paintHeader(false);
})();
