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
