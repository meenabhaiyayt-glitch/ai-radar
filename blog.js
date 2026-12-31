/* AI Radar blog: "Copy link" share button. */
(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-copy-link]") : null;
    if (!b) return;
    var url = b.getAttribute("data-copy-link") || location.href, label = b.textContent;
    function done(ok) { b.textContent = ok ? "Link copied" : "Copy failed"; b.classList.toggle("is-done", ok); setTimeout(function () { b.textContent = label; b.classList.remove("is-done"); }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
    else { try { var t = document.createElement("textarea"); t.value = url; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); var ok = document.execCommand("copy"); document.body.removeChild(t); done(ok); } catch (err) { done(false); } }
  });
})();
