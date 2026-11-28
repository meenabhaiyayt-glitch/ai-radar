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
   never overlapping each other or the button. */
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
      for (var n = 0; n < 80 && !ok; n++) {
        var x = pad + Math.random() * Math.max(0, W - w - pad * 2), y = pad + Math.random() * Math.max(0, H - h - pad * 2);
        var r = { l: x, r: x + w, t: y, b: y + h };
        if (hit(r, bx, 14)) continue;
        ok = true;
        for (var k = 0; k < placed.length; k++) if (hit(r, placed[k], 10)) { ok = false; break; }
        if (ok) { placed.push(r); out.push([x + w / 2, y + h / 2]); }
      }
      if (!ok) return null;
    }
    return out;
  }
  function place() {
    var pos = null;
    for (var tries = 0; tries < 30 && !pos; tries++) pos = layout();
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
