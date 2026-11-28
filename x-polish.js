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

/* "Make your own feed": chips hop to new spots around the button every few seconds. */
(function () {
  var stage = document.querySelector("#quiz-promo .x-feed__stage");
  if (!stage) return;
  var chips = [].slice.call(stage.querySelectorAll(".x-feed__chips li"));
  /* spots around the centre button (x%, y%), never on top of it */
  var spots = [[18, 16], [50, 12], [82, 16], [12, 50], [88, 50], [18, 84], [50, 88], [82, 84]];
  var narrow = matchMedia("(max-width: 520px)");
  function pool() { return narrow.matches ? [[22, 14], [50, 8], [78, 14], [22, 86], [50, 92], [78, 86]] : spots; }
  function place() {
    var p = pool().slice();
    for (var i = p.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)), t = p[i]; p[i] = p[k]; p[k] = t; }
    chips.forEach(function (li, i) {
      var s = p[i % p.length], jx = (Math.random() * 6 - 3), jy = (Math.random() * 6 - 3);
      li.style.setProperty("--x", (s[0] + jx) + "%");
      li.style.setProperty("--y", (s[1] + jy) + "%");
      li.style.setProperty("--s", (0.92 + Math.random() * 0.16).toFixed(2));
    });
  }
  place();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var timer = setInterval(place, 2600);
  document.addEventListener("visibilitychange", function () {
    clearInterval(timer); if (!document.hidden) timer = setInterval(place, 2600);
  });
  narrow.addEventListener && narrow.addEventListener("change", place);
})();
