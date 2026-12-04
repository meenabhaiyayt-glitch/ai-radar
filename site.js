/* CONFIG and page data live in config.js / data-loader.js (loaded before this file).
   Data arrives async (Google Sheet, or data-fallback.js); this renders only
   once "airadar:dataready" fires, so the grids are never built from missing data. */
/* AdSense: injected only after the visitor accepts advertising (cookie consent on the home page).
   Pages without the consent banner call loadAds() directly from __radarInit. */
function loadAds() {
  if (typeof CONFIG === "undefined" || !CONFIG.ADSENSE_CLIENT || loadAds.done) return;
  loadAds.done = true;
  try {
    var d = document;
    if (!d.querySelector('script[src*="adsbygoogle.js"]')) {
      var as = d.createElement("script"); as.async = true; as.crossOrigin = "anonymous";
      as.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(CONFIG.ADSENSE_CLIENT);
      d.head.appendChild(as);
    }
    Array.prototype.slice.call(d.querySelectorAll(".x-ad")).forEach(function (box) {
      box.hidden = false;
      var ins = d.createElement("ins"); ins.className = "adsbygoogle"; ins.style.display = "block";
      ins.setAttribute("data-ad-client", CONFIG.ADSENSE_CLIENT);
      if (CONFIG.ADSENSE_SLOT) ins.setAttribute("data-ad-slot", CONFIG.ADSENSE_SLOT);
      ins.setAttribute("data-ad-format", "auto"); ins.setAttribute("data-full-width-responsive", "true");
      box.querySelector(".x-ad__unit").appendChild(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  } catch (e) {}
}

/* cookie consent (ported from the GitHub redesign, commit de1e833):
   first visit shows the banner; ads load only if advertising is accepted.
   The banner + modal are built here when the page has none, so consent
   (and the footer "Cookie settings" button) works on every page. */
(function () {
  var d = document;
  var bar = d.querySelector("#consent");
  var modal = d.querySelector("#consent-modal");
  /* The banner + modal markup lived only in index.html, so "Cookie settings"
     was dead on every other page. Build them here (same markup as home). */
  if (!bar) {
    bar = d.createElement("div");
    bar.className = "x-consent"; bar.id = "consent"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Cookie consent"); bar.hidden = true;
    bar.innerHTML = '<p>We use cookies to improve your experience, measure traffic and show ads. <a class="link" href="#privacy">Privacy Policy</a></p><div class="x-consent__btns"><button type="button" class="x-cbtn x-cbtn--main" data-consent="all">Accept all</button><button type="button" class="x-cbtn" data-consent="none">Reject non-essential</button><button type="button" class="x-cbtn x-cbtn--ghost" data-consent="custom">Customize</button></div>';
    d.body.appendChild(bar);
  }
  if (!modal) {
    modal = d.createElement("div");
    modal.className = "x-cmodal"; modal.id = "consent-modal"; modal.hidden = true;
    modal.innerHTML = '<div class="x-cmodal__card" role="dialog" aria-modal="true" aria-labelledby="cm-title" tabindex="-1"><h2 id="cm-title">Cookie preferences</h2><p class="fineprint">Choose which cookies AI Radar may use. You can change this any time from the footer.</p><label class="x-tog"><span><b>Necessary</b><small>Theme, votes and this choice. Always on.</small></span><input type="checkbox" checked disabled /><i aria-hidden="true"></i></label><label class="x-tog"><span><b>Analytics</b><small>Anonymous traffic measurement.</small></span><input type="checkbox" id="cm-analytics" /><i aria-hidden="true"></i></label><label class="x-tog"><span><b>Advertising</b><small>Google AdSense ads, which may use cookies.</small></span><input type="checkbox" id="cm-ads" /><i aria-hidden="true"></i></label><div class="x-consent__btns"><button type="button" class="x-cbtn x-cbtn--main" id="cm-save">Save preferences</button><button type="button" class="x-cbtn x-cbtn--ghost" id="cm-close">Cancel</button></div></div>';
    d.body.appendChild(modal);
  }
  var $ = function (s) { return d.querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var KEY = "air_consent", card = modal.querySelector(".x-cmodal__card"), lastFocus = null;
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; } }
  function apply(c) { if (c && c.ads) loadAds(); }
  function save(an, ads) {
    var c = { necessary: true, analytics: !!an, ads: !!ads, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    bar.hidden = true; apply(c);
    try { d.dispatchEvent(new Event("air:consent")); } catch (e) {}
  }
  function openModal() {
    var c = read() || {};
    $("#cm-analytics").checked = !!c.analytics; $("#cm-ads").checked = !!c.ads;
    lastFocus = d.activeElement; modal.hidden = false; d.body.classList.add("x-noscroll");
    setTimeout(function () { $("#cm-analytics").focus(); }, 30);
  }
  function closeModal() { modal.hidden = true; d.body.classList.remove("x-noscroll"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-consent]"); if (!b) return;
    var k = b.dataset.consent;
    if (k === "all") save(true, true); else if (k === "none") save(false, false); else openModal();
  });
  $("#cm-save").addEventListener("click", function () { save($("#cm-analytics").checked, $("#cm-ads").checked); closeModal(); });
  $("#cm-close").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  modal.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key !== "Tab") return;
    var f = $$("input:not([disabled]), button", card); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  $$("[data-cookie-settings]").forEach(function (b) { b.addEventListener("click", openModal); });
  var saved = read();
  if (saved) apply(saved); else bar.hidden = false;
})();

/* optional Gmail login (Step 4): Supabase Auth via Google, identity only.
   Injects a sign-in button into the header; signed in, it shows the
   user's avatar/initial with a small menu (email + Sign out). Runs on
   every page, independent of the Sheet data. Any failure hides the
   button — the site must never break because of auth. */
(function () {
  var d = document;
  try {
    if (typeof CONFIG === "undefined") return;
    var SB_URL = String(CONFIG.SUPABASE_URL || "").replace(/\/+$/, "");
    var SB_KEY = CONFIG.SUPABASE_ANON_KEY || "";
    if (!SB_URL || !SB_KEY || SB_URL.indexOf("__SUPABASE") !== -1) return;
    var bar = d.querySelector("header.x-bar");
    if (!bar) return;
    var wrap = d.createElement("div");
    wrap.className = "x-auth";
    wrap.innerHTML = '<button type="button" class="x-auth__btn" id="x-auth-btn" hidden></button>';
    bar.appendChild(wrap);
    var btn = wrap.querySelector("#x-auth-btn");
    /* Signed-out quiz entry point (v39): the #quiz-promo card on the home
       page starts the Google sign-in; after sign-in the quiz auto-opens. */
    var promoBtn = d.getElementById("quiz-promo-btn");
    if (promoBtn) promoBtn.addEventListener("click", function () { signIn(); });
    var menu = null, client = null, user = null, busy = false, listeners = [];
    /* Phase 0 bridge: later features (quiz, saves, votes) read the session and the
       client through window.__radarAuth instead of building a second client. */
    function notify() { listeners.forEach(function (fn) { try { fn(user); } catch (e) {} }); }
    window.__radarAuth = {
      getUser: function () { return user; },
      getClient: function () { return client; },
      onAuthChange: function (fn) { if (typeof fn === "function") { listeners.push(fn); try { fn(user); } catch (e) {} } }
    };
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function closeMenu() { if (menu) { menu.remove(); menu = null; btn.setAttribute("aria-expanded", "false"); } }
    function render() {
      closeMenu();
      var promo = d.getElementById("quiz-promo");
      if (promo) promo.hidden = !!user;
      if (!user) {
        btn.innerHTML = '<svg class="x-auth__g" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg><span class="x-auth__label">Sign in</span>';
        btn.setAttribute("aria-label", "Sign in with Google");
        btn.removeAttribute("aria-expanded");
        btn.hidden = false;
        btn.onclick = signIn;
      } else {
        var meta = user.user_metadata || {};
        var name = meta.full_name || meta.name || user.email || "Signed in";
        var av = meta.avatar_url || "";
        var initial = esc(String(name).trim().charAt(0).toUpperCase() || "A");
        btn.innerHTML = (av ? '<img class="x-auth__ava" src="' + esc(av) + '" alt="">' : '<span class="x-auth__ava x-auth__ava--init" aria-hidden="true">' + initial + "</span>") + '<span class="x-auth__name">' + esc(String(name).split(" ")[0]) + "</span>";
        btn.setAttribute("aria-label", "Account: " + name);
        btn.setAttribute("aria-expanded", "false");
        btn.hidden = false;
        btn.onclick = toggleMenu;
      }
    }
    function toggleMenu() {
      if (menu) { closeMenu(); return; }
      menu = d.createElement("div");
      menu.className = "x-auth__menu";
      menu.innerHTML = '<p class="x-auth__mail">' + esc(user.email || "") + '</p><a class="x-auth__pref" href="preferences">My Preferences</a><button type="button" class="x-auth__out">Sign out</button>';
      menu.querySelector(".x-auth__out").addEventListener("click", function () { signOut(); });
      wrap.appendChild(menu);
      btn.setAttribute("aria-expanded", "true");
    }
    function signIn() {
      if (!client || busy) return;
      busy = true;
      client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } }).catch(function () { busy = false; });
    }
    function signOut() { if (client) client.auth.signOut().catch(function () {}); }
    /* Phase 0: keep a profiles row for every signed-in user (the DB trigger covers
       new sign-ups; this covers accounts created before the trigger existed).
       Any failure is silent — the site must never break because of auth. */
    function upsertProfile() {
      try {
        if (!client || !user || !user.id) return;
        var meta = user.user_metadata || {};
        client.from("profiles").upsert({
          user_id: user.id,
          name: meta.full_name || meta.name || null,
          avatar_url: meta.avatar_url || null
        }, { onConflict: "user_id" }).then(function () {}, function () {});
      } catch (e) {}
    }
    function cleanHash() { try { if (/#access_token=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    d.addEventListener("click", function (e) { if (menu && !wrap.contains(e.target)) closeMenu(); });
    function loadSb(cb) {
      if (window.supabase && window.supabase.createClient) return cb();
      var s = d.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
      s.onload = function () { cb(); };
      s.onerror = function () { wrap.remove(); };
      d.head.appendChild(s);
    }
    loadSb(function () {
      try {
        if (!window.supabase || !window.supabase.createClient) { wrap.remove(); return; }
        client = window.supabase.createClient(SB_URL, SB_KEY);
        client.auth.getSession().then(function (r) { user = (r && r.data && r.data.session && r.data.session.user) || null; cleanHash(); render(); notify(); upsertProfile(); }).catch(function () { render(); });
        client.auth.onAuthStateChange(function (ev, session) { user = (session && session.user) || null; busy = false; cleanHash(); render(); notify(); if (user) upsertProfile(); });
      } catch (e) { try { wrap.remove(); } catch (e2) {} }
    });
  } catch (e) {}
})();

/* Phase 0 — stable item ids: a deterministic slug from an item's name, so a
   save/vote/follow keeps pointing at the same item when the Sheet reorders.
   The item type is stored separately (saved_items has item_type), so the slug
   itself is just the name. */
function radarSlug(s) {
  return String(s == null ? "" : s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "item";
}

/* Phase 1 — onboarding quiz + personal prefs. First login shows a 4-question
   quiz (country first, "where did you hear about us" last); answers save to
   Supabase user_preferences. Runs on every page, independent of Sheet data.
   Any failure hides the quiz — the site must never break because of it. */
(function () {
  var d = document;
  try {
    if (!window.__radarAuth) return;
    var COUNTRIES = ["India", "USA", "UK", "UAE", "Canada", "Australia", "Other"];
    var INTERESTS = ["Free Alternatives", "Best AI Models", "Free Offers", "New Tools", "Prompts & Tricks"];
    var USES = ["Coding", "Images / Video", "Writing", "Business", "Study", "Bas explore karna hai"];
    var REFERRALS = ["Google", "YouTube", "Instagram", "Friend", "Other"];
    /* Phase 1 fix — icons on every quiz option: country flags, referral
       platform logos (Google = inline G, YouTube/Instagram = self-hosted
       Simple Icons in logos/), emoji for the rest. data-v stays the plain
       option text so selection matching never changes. */
    var FLAG = { India: "🇮🇳", USA: "🇺🇸", UK: "🇬🇧", UAE: "🇦🇪", Canada: "🇨🇦", Australia: "🇦🇺", Other: "🌍" };
    var G_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"/></svg>';
    var REF_ICON = { Google: G_SVG, YouTube: '<img src="logos/youtube.svg" alt="">', Instagram: '<img src="logos/instagram.svg" alt="">', Friend: "👤", Other: "🌍" };
    var INT_ICON = { "Free Alternatives": "🔁", "Best AI Models": "⭐", "Free Offers": "🎁", "New Tools": "✨", "Prompts & Tricks": "💡" };
    var USE_ICON = { "Coding": "💻", "Images / Video": "🎬", "Writing": "✍️", "Business": "💼", "Study": "📚", "Bas explore karna hai": "🔍" };
    function qicon(i, o) {
      var ic = i === 0 ? (FLAG[o] || "") : i === 1 ? (INT_ICON[o] || "") : i === 2 ? (USE_ICON[o] || "") : (REF_ICON[o] || "");
      return ic ? '<span class="x-quiz__ic" aria-hidden="true">' + ic + "</span>" : "";
    }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    var prefs = null, modal = null, step = 0, mode = "onboard", shownOnce = false;
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    /* ---- toast ---- */
    var toastEl = null, toastTimer = null;
    function toast(msg) {
      if (!toastEl) {
        toastEl = d.createElement("div");
        toastEl.className = "x-toast";
        toastEl.hidden = true;
        d.body.appendChild(toastEl);
      }
      toastEl.textContent = msg;
      toastEl.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3200);
    }
    /* ---- Supabase prefs ---- */
    /* v50 fix: Supabase can return interests/use_case as text ('["a","b"]' or
       '{a,b}') instead of arrays; that crashed the feed after a refresh.
       Normalise every row to arrays, and keep a per-user copy in
       localStorage so the feed paints instantly on reload. */
    function toArr(v) {
      if (Array.isArray(v)) return v.map(String);
      if (v == null || v === "") return [];
      var t = String(v).trim();
      if (t.charAt(0) === "[") { try { var j = JSON.parse(t); if (Array.isArray(j)) return j.map(String); } catch (e) {} }
      if (t.charAt(0) === "{" && t.charAt(t.length - 1) === "}") t = t.slice(1, -1);
      return t.split(",").map(function (x) { return x.trim().replace(/^"(.*)"$/, "$1").replace(/\\"/g, '"'); }).filter(Boolean);
    }
    function rowToPrefs(row) {
      return { country: row.country || "", interests: toArr(row.interests), use_case: toArr(row.use_case), budget: row.budget || "", referral_source: row.referral_source || "" };
    }
    function cacheKey() { var u = curUser(); return u && u.id ? "air_prefs_" + u.id : ""; }
    function cacheSave(done) { var k = cacheKey(); if (!k || !prefs) return; try { localStorage.setItem(k, JSON.stringify({ p: prefs, done: !!done })); } catch (e) {} }
    function cacheRead() { var k = cacheKey(); if (!k) return null; try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v && v.p ? v : null; } catch (e) { return null; } }
    function loadPrefs(cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) return cb(null);
      c.from("user_preferences").select("country,interests,use_case,budget,referral_source,onboarding_done")
        .eq("user_id", u.id).maybeSingle()
        .then(function (r) { if (r.error) return cb(null); cb(r.data || null); }, function () { cb(null); });
    }
    function savePrefs(done, cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) { if (cb) cb(false); return; }
      var row = {
        user_id: u.id,
        country: prefs.country || null,
        interests: prefs.interests || [],
        use_case: prefs.use_case || [],
        budget: prefs.budget || null,
        referral_source: prefs.referral_source || null,
        onboarding_done: !!done
      };
      if (done) cacheSave(true);
      c.from("user_preferences").upsert(row, { onConflict: "user_id" })
        .then(function (r) { if (cb) cb(!r.error); }, function () { if (cb) cb(false); });
    }
    function publish() {
      if (prefs) { prefs.interests = toArr(prefs.interests); prefs.use_case = toArr(prefs.use_case); }
      window.__radarPrefs = prefs;
      try { d.dispatchEvent(new CustomEvent("airadar:prefs", { detail: prefs })); } catch (e) {}
      renderPrefsPage();
    }
    /* Phase 1 — show the saved answers on the Preferences page */
    function renderPrefsPage() {
      var box = d.getElementById("pref-answers");
      if (!box) return;
      if (!prefs) { box.innerHTML = "<p>Sign in to set your preferences.</p>"; return; }
      var rows = [];
      if (prefs.country) rows.push("<dt>Country</dt><dd>" + (FLAG[prefs.country] ? '<span class="x-quiz__ic" aria-hidden="true">' + FLAG[prefs.country] + "</span> " : "") + esc(prefs.country) + "</dd>");
      if ((prefs.interests || []).length) rows.push("<dt>Interests</dt><dd>" + esc(prefs.interests.join(" · ")) + "</dd>");
      if ((prefs.use_case || []).length) rows.push("<dt>Use case</dt><dd>" + esc(prefs.use_case.map(function (v) { return qlabel(2, v); }).join(" · ")) + "</dd>");
      if (prefs.referral_source) rows.push('<dt>Found us via</dt><dd><span class="x-quiz__ic" aria-hidden="true">' + (REF_ICON[prefs.referral_source] || "") + "</span> " + esc(prefs.referral_source) + "</dd>");
      box.innerHTML = rows.length ? '<dl class="x-meta">' + rows.join("") + "</dl>" : "<p>Quiz not finished yet — tap Edit to tell us your picks.</p>";
    }
    /* ---- quiz steps ---- */
    function steps() { return mode === "edit" ? [0, 1, 2] : [0, 1, 2, 3]; }
    /* Quiz language is English for everyone (user, 2026-11-28): no Hinglish
       anywhere in the quiz. Stored values stay canonical (the current
       strings) so existing rows and all matching keep working; only the
       displayed labels change. */
    function qlang() { return "en"; }
    var QT_EN = ["Which country are you from?", "What do you want?", "What do you use AI for?", "Where did you hear about us?"];
    var USE_LBL_EN = { "Bas explore karna hai": "Just exploring" };
    function qlabel(i, v) {
      if (qlang() !== "en") return v;
      if (i === 2) return USE_LBL_EN[v] || v;
      return v;
    }
    function qdef(i) {
      if (i === 0) return { t: QT_EN[0], h: "This sets your offers, examples and currency. Country only — never your exact location.", opts: COUNTRIES, multi: false, key: "country" };
      if (i === 1) return { t: QT_EN[1], h: "What you pick first shows at the top of your home page.", opts: INTERESTS, multi: true, key: "interests" };
      if (i === 2) return { t: QT_EN[2], h: prefs.country === "India" ? "Like UPI/payments tools, Hindi content, study and exams." : "Pick what you use AI for most.", opts: USES, multi: true, key: "use_case" };
      return { t: QT_EN[3], h: "Just to understand where people find us — it doesn't change your content.", opts: REFERRALS, multi: false, key: "referral_source" };
    }
    function sel(i) {
      var q = qdef(i);
      return q.multi ? (prefs[q.key] || []) : (prefs[q.key] || "");
    }
    function setSel(i, v) {
      var q = qdef(i);
      if (q.multi) {
        var a = (prefs[q.key] || []).slice(), at = a.indexOf(v);
        if (at > -1) a.splice(at, 1); else a.push(v);
        prefs[q.key] = a;
      } else prefs[q.key] = v;
    }
    function buildModal() {
      if (modal) return modal;
      modal = d.createElement("div");
      modal.className = "x-cmodal";
      modal.id = "x-quiz";
      modal.hidden = true;
      modal.innerHTML = '<div class="x-cmodal__card" role="dialog" aria-modal="true" aria-labelledby="x-quiz-title" tabindex="-1">' +
        '<div class="x-quiz__top"><span class="x-quiz__step" id="x-quiz-step"></span><button type="button" class="x-quiz__x" id="x-quiz-close" aria-label="Skip quiz">×</button></div>' +
        '<h2 id="x-quiz-title"></h2><p class="x-quiz__hint" id="x-quiz-hint"></p>' +
        '<div class="x-quiz__opts" id="x-quiz-opts"></div>' +
        '<div class="x-quiz__btns"><button type="button" class="x-cbtn" id="x-quiz-back">Back</button>' +
        '<button type="button" class="x-cbtn x-cbtn--ghost" id="x-quiz-skip">Skip</button>' +
        '<button type="button" class="x-cbtn x-cbtn--main" id="x-quiz-next">Next</button></div></div>';
      d.body.appendChild(modal);
      modal.querySelector("#x-quiz-close").addEventListener("click", skipAll);
      /* Escape + backdrop click close the quiz, like the compare modal (and
         the × button). Closing counts as skipping: partial answers save. */
      modal.addEventListener("click", function (e) { if (e.target === modal) skipAll(); });
      modal.addEventListener("keydown", function (e) { if (e.key === "Escape") skipAll(); });
      modal.querySelector("#x-quiz-back").addEventListener("click", function () { if (step > 0) { step--; renderStep(); } });
      modal.querySelector("#x-quiz-skip").addEventListener("click", function () { next(true); });
      modal.querySelector("#x-quiz-next").addEventListener("click", function () { next(false); });
      return modal;
    }
    function renderStep() {
      var list = steps(), i = list[step], q = qdef(i);
      buildModal();
      modal.querySelector("#x-quiz-step").textContent = (mode === "edit" ? "Preferences · " : "") + (step + 1) + " of " + list.length;
      modal.querySelector("#x-quiz-title").textContent = q.t;
      modal.querySelector("#x-quiz-hint").textContent = q.h;
      var box = modal.querySelector("#x-quiz-opts");
      box.innerHTML = q.opts.map(function (o) {
        var on = q.multi ? sel(i).indexOf(o) > -1 : sel(i) === o;
        return '<button type="button" class="x-quiz__chip" data-v="' + esc(o) + '" aria-pressed="' + on + '">' + qicon(i, o) + "<span>" + esc(qlabel(i, o)) + "</span></button>";
      }).join("");
      box.querySelectorAll(".x-quiz__chip").forEach(function (b) {
        b.addEventListener("click", function () {
          setSel(i, b.getAttribute("data-v"));
          /* Phase 1 fix 2 — single-choice taps move straight ahead (last
             step finishes the quiz); no separate Next/Finish tap needed. */
          if (q.multi) { renderStep(); return; }
          if (step === list.length - 1) { finish(); return; }
          savePrefs(false);
          step++; renderStep();
        });
      });
      modal.querySelector("#x-quiz-back").style.visibility = step === 0 ? "hidden" : "visible";
      modal.querySelector("#x-quiz-next").textContent = step === list.length - 1 ? "Finish" : "Next";
      modal.querySelector("#x-quiz-next").disabled = !q.multi && !sel(i);
    }
    function next(skipped) {
      if (!skipped) savePrefs(false);
      var list = steps();
      if (step === list.length - 1) return finish();
      step++;
      renderStep();
    }
    function finish() {
      /* E2E test 2026-11-28: the dialog's × never closed it — close() was
         gated on the Supabase save finishing. Close first, save in the
         background; if the save fails, say so instead of trapping the user. */
      close();
      publish();
      /* v48: full-screen "Creating your feed" moment (x-polish.js); falls back to the toast */
      var _intro = false;
      try { if (window.__radarFeedIntro) _intro = window.__radarFeedIntro(prefs, mode) === true; } catch (e) {}
      if (!_intro) toast(mode === "edit" ? "Preferences saved." : "Done — your home is now personalised.");
      savePrefs(true, function (ok) { if (!ok) toast("Couldn't save — please try again."); });
    }
    function skipAll() {
      /* never nag again: mark done with whatever partial answers exist */
      close();
      publish();
      savePrefs(true, function (ok) { if (!ok) toast("Couldn't save — please try again."); });
    }
    function open(m) {
      mode = m || "onboard";
      step = 0;
      if (!prefs) prefs = { country: "", interests: [], use_case: [], budget: "", referral_source: "" };
      buildModal();
      modal.hidden = false;
      renderStep();
      try { modal.querySelector(".x-cmodal__card").focus(); } catch (e) {}
    }
    function close() { if (modal) modal.hidden = true; }
    function maybeShow() {
      if (shownOnce) return;
      var u = curUser();
      if (!u || !u.id) return;
      shownOnce = true;
      var cached = cacheRead();
      if (cached && cached.done) { prefs = cached.p; publish(); }
      loadPrefs(function (row) {
        if (row) {
          prefs = rowToPrefs(row);
          publish();
          if (row.onboarding_done) { cacheSave(true); return; }
        } else prefs = { country: "", interests: [], use_case: [], budget: "", referral_source: "" };
        setTimeout(function () { if (curUser()) open("onboard"); }, 900);
      });
    }
    /* Phase 1 fix — is the quiz still needed? Signed in + prefs loaded +
       country missing (the answer personalisation needs; the budget question
       was removed 2026-11-28). The auto-popup fires once; the home CTA card
       (applyPersonal) is the way back in after a skip/close. */
    function needsQuiz() {
      var u = curUser();
      if (!u || !u.id || !prefs) return false;
      return !prefs.country;
    }
    window.__radarQuiz = {
      openEdit: function () {
        var u = curUser();
        if (!u) { toast("Sign in to change your preferences."); return; }
        loadPrefs(function (row) {
          if (row) prefs = rowToPrefs(row);
          open("edit");
        });
      },
      openOnboard: function () {
        var u = curUser();
        if (!u) { toast("Sign in to take the quiz."); return; }
        open("onboard");
      },
      needsQuiz: needsQuiz,
      getPrefs: function () { return prefs; },
      toast: toast
    };
    var eb = d.getElementById("pref-edit");
    if (eb) eb.addEventListener("click", function () { window.__radarQuiz.openEdit(); });
    renderPrefsPage();
    window.__radarAuth.onAuthChange(function (u) {
      if (u) maybeShow();
      else close();
    });
  } catch (e) {}
})();

/* Phase 1 — saves / bookmarks. Save buttons (.x-bookmark) live on tool, model,
   offer and alternative cards; saved rows live in Supabase saved_items.
   Signed out + Save tap = gentle toast + the item auto-saves after sign-in. */
(function () {
  var d = document;
  try {
    if (!window.__radarAuth) return;
    var saved = {}; /* "type:id" -> {type, id} */
    var curFilter = "all";
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    function toast(m) { try { if (window.__radarQuiz) window.__radarQuiz.toast(m); } catch (e) {} }
    function key(t, id) { return t + ":" + id; }
    /* Phase 2 — short "time left" text for the My Saved expiry alert. */
    function leftTxt(ms) { var m = Math.floor(ms / 60000), dd = Math.floor(ms / 864e5); return ms < 864e5 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : dd + (dd === 1 ? " day" : " days"); }
    function paintSaves() {
      Array.prototype.forEach.call(d.querySelectorAll(".x-bookmark[data-save-type]"), function (b) {
        var on = !!saved[key(b.dataset.saveType, b.dataset.saveId)];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = on ? "★ Saved" : "☆ Save";
      });
    }
    function lookup(it) {
      var name = it.id, link = "#", sub = "", end = null;
      try {
        if (it.type === "tool" && window.TOOLS) { var t = window.TOOLS.filter(function (x) { return radarSlug(x[0]) === it.id; })[0]; if (t) { name = t[0]; link = "https://" + t[1]; sub = t[2] + " · " + t[3]; } }
        else if (it.type === "model" && window.MODELS) { var m = window.MODELS.filter(function (x) { return radarSlug(x[0]) === it.id; })[0]; if (m) { name = m[0]; link = "models"; sub = m[1]; } }
        else if (it.type === "offer" && window.OFFERS) { var oi = -1; var o = window.OFFERS.filter(function (x, j) { if (radarSlug(x[1]) === it.id) { oi = j; return true; } return false; })[0]; if (o) { name = o[1]; link = o[5] ? "https://" + o[5] : "offers"; sub = o[2] + " · " + (o[0] ? "LIVE" : "ENDED"); if (window.OFFER_TIME && window.OFFER_TIME[oi] && window.OFFER_TIME[oi].end) end = Date.parse(window.OFFER_TIME[oi].end); } }
        else if (it.type === "alt" && window.SWAPS) { var found = null, paid = ""; window.SWAPS.forEach(function (g) { g.alts.forEach(function (a) { if (radarSlug(a.name) === it.id) { found = a; paid = g.paid; } }); }); if (found) { name = found.name; link = found.site || "alternatives"; sub = "Free alternative to " + paid; } }
      } catch (e) {}
      if (name === it.id) name = it.id.replace(/-/g, " ");
      return { name: name, link: link, sub: sub, end: end };
    }
    var TYPE_LABEL = { tool: "Tool", model: "Model", offer: "Offer", alt: "Alternative" };
    function renderSavedPage() {
      var list = d.getElementById("saved-list");
      if (!list) return;
      var sub = d.getElementById("saved-sub"), empty = d.getElementById("saved-empty");
      var u = curUser();
      var items = Object.keys(saved).map(function (k) { return saved[k]; });
      if (sub) sub.textContent = !u ? "Sign in to see your saved tools, models, offers and alternatives." : items.length ? items.length + " saved item" + (items.length === 1 ? "" : "s") + "." : "Nothing saved yet — tap Save on any card to keep it here.";
      var shown = curFilter === "all" ? items : items.filter(function (it) { return it.type === curFilter; });
      /* Phase 2 — expiry alert: soonest saved offer ending within 48h. */
      var soonEl = d.getElementById("saved-soon");
      if (soonEl) {
        var now2 = Date.now(), bestEnd = null;
        items.forEach(function (it) {
          if (it.type !== "offer") return;
          var l = lookup(it);
          if (l.end && l.end > now2 && l.end - now2 <= 48 * 864e5 && (!bestEnd || l.end < bestEnd.end)) bestEnd = { end: l.end, name: l.name };
        });
        soonEl.hidden = !bestEnd;
        if (bestEnd) soonEl.innerHTML = "<span>Ending soon:</span> <b>" + esc(bestEnd.name) + '</b> <span aria-hidden="true">·</span> <span class="x-cd x-cd--urgent">' + leftTxt(bestEnd.end - now2) + " left</span>";
      }
      if (!u || !items.length || !shown.length) {
        list.innerHTML = "";
        if (empty) { empty.hidden = false; empty.textContent = !u ? "Sign in to see your saved items." : !items.length ? "Nothing saved yet. Tap Save on any card to keep it here." : "Nothing saved in this type yet."; }
        return;
      }
      if (empty) empty.hidden = true;
      list.innerHTML = shown.map(function (it) {
        var l = lookup(it);
        var badges = "";
        if (it.type === "offer") {
          if (l.end && l.end > Date.now() && l.end - Date.now() <= 48 * 864e5) badges += ' <span class="x-badge">Ends in ' + esc(leftTxt(l.end - Date.now())) + "</span>";
          if (window.__radarClaims && window.__radarClaims.isClaimed(it.id)) badges += ' <span class="x-badge">✓ Claimed</span>';
        }
        return '<article class="x-card x-rv"><div class="x-top"><div><h3>' + esc(l.name) + badges + '</h3><p class="x-co">' + esc((TYPE_LABEL[it.type] || it.type) + (l.sub ? " · " + l.sub : "")) + '</p></div></div>' +
          (l.link !== "#" ? '<a class="x-open" href="' + esc(l.link) + '" target="_blank" rel="noopener">Open ↗</a>' : "") +
          '<button type="button" class="x-bookmark" data-save-type="' + esc(it.type) + '" data-save-id="' + esc(it.id) + '" data-save-name="' + esc(l.name) + '" aria-pressed="true">★ Saved</button></article>';
      }).join("");
    }
    function load(cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) { saved = {}; paintSaves(); renderSavedPage(); if (cb) cb(); return; }
      c.from("saved_items").select("item_type,item_id").eq("user_id", u.id).order("saved_at", { ascending: false })
        .then(function (r) {
          saved = {};
          (r.data || []).forEach(function (row) { saved[key(row.item_type, row.item_id)] = { type: row.item_type, id: row.item_id }; });
          paintSaves(); renderSavedPage(); if (cb) cb();
        }, function () { paintSaves(); renderSavedPage(); if (cb) cb(); });
    }
    function toggle(b) {
      var t = b.dataset.saveType, id = b.dataset.saveId, name = b.dataset.saveName || id;
      if (!t || !id) return;
      var u = curUser(), c = client();
      if (!u || !c) {
        try { localStorage.setItem("air_pending_save", JSON.stringify({ type: t, id: id, name: name })); } catch (e) {}
        toast("Sign in to save — it will save automatically after you sign in.");
        return;
      }
      var k = key(t, id), on = !!saved[k];
      if (on) delete saved[k]; else saved[k] = { type: t, id: id };
      paintSaves(); renderSavedPage();
      var p = on
        ? c.from("saved_items").delete().eq("user_id", u.id).eq("item_type", t).eq("item_id", id)
        : c.from("saved_items").insert({ user_id: u.id, item_type: t, item_id: id });
      p.then(function (r) {
        if (r.error) {
          if (on) saved[k] = { type: t, id: id }; else delete saved[k];
          paintSaves(); renderSavedPage();
          toast("Couldn't save — please try again.");
        } else if (!on) toast("Saved ✓");
      }, function () {
        if (on) saved[k] = { type: t, id: id }; else delete saved[k];
        paintSaves(); renderSavedPage();
        toast("Couldn't save — please try again.");
      });
    }
    function flushPending() {
      var raw = null;
      try { raw = localStorage.getItem("air_pending_save"); } catch (e) {}
      if (!raw) return;
      var it = null;
      try { it = JSON.parse(raw); } catch (e) {}
      if (!it || !it.type || !it.id) return;
      try { localStorage.removeItem("air_pending_save"); } catch (e) {}
      var c = client(), u = curUser();
      if (!c || !u) return;
      c.from("saved_items").insert({ user_id: u.id, item_type: it.type, item_id: it.id })
        .then(function (r) { if (!r.error) { saved[key(it.type, it.id)] = { type: it.type, id: it.id }; paintSaves(); renderSavedPage(); toast("Saved: " + (it.name || it.id)); } });
    }
    function refresh() { paintSaves(); renderSavedPage(); }
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".x-bookmark[data-save-type]") : null;
      if (b) toggle(b);
    });
    var chips = d.getElementById("saved-chips");
    if (chips) chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      curFilter = b.dataset.f || "all";
      Array.prototype.forEach.call(chips.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      renderSavedPage();
    });
    if (window.__radarDataReady) setTimeout(refresh, 0);
    else d.addEventListener("airadar:dataready", function () { setTimeout(refresh, 0); });
    window.__radarAuth.onAuthChange(function (u) {
      if (u) load(function () { flushPending(); });
      else { saved = {}; paintSaves(); renderSavedPage(); }
    });
    window.__radarSaves = { refresh: refresh, isSaved: function (t, id) { return !!saved[key(t, id)]; } };
  } catch (e) {}
})();

/* Phase 2 — per-user upvotes. One user = one vote (toggle). The count shown
   on the anonymous .x-vote box stays the anonymous item_stats total and is
   NEVER mixed with per-user votes. Per-user vote keys use the same slug()
   scheme as the anonymous votes system (inside __radarInit), so one item
   has one vote identity; saves use radarSlug (a different scheme, and a
   separate table). Signed out + vote tap = gentle toast + the vote applies
   after sign-in. */
(function () {
  var d = document;
  try {
    if (!window.__radarAuth) return;
    var uvotes = {}; /* "type:id" -> {type, id} */
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    function toast(m) { try { if (window.__radarQuiz) window.__radarQuiz.toast(m); } catch (e) {} }
    function key(t, id) { return t + ":" + id; }
    function paintUVotes() {
      Array.prototype.forEach.call(d.querySelectorAll(".x-uvote[data-uvote-type]"), function (b) {
        var on = !!uvotes[key(b.dataset.uvoteType, b.dataset.uvoteId)];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = on ? "✓ Voted" : "▲ Upvote";
      });
    }
    function load(cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) { uvotes = {}; paintUVotes(); if (cb) cb(); return; }
      c.from("user_votes").select("item_type,item_id").eq("user_id", u.id)
        .then(function (r) {
          uvotes = {};
          (r.data || []).forEach(function (row) { uvotes[key(row.item_type, row.item_id)] = { type: row.item_type, id: row.item_id }; });
          paintUVotes(); if (cb) cb();
        }, function () { paintUVotes(); if (cb) cb(); });
    }
    function toggle(b) {
      var t = b.dataset.uvoteType, id = b.dataset.uvoteId, name = b.dataset.uvoteName || id;
      if (!t || !id) return;
      var u = curUser(), c = client();
      if (!u || !c) {
        try { localStorage.setItem("air_pending_vote", JSON.stringify({ type: t, id: id, name: name })); } catch (e) {}
        toast("Sign in to vote — your vote will count after you sign in.");
        return;
      }
      var k = key(t, id), on = !!uvotes[k];
      if (on) delete uvotes[k]; else uvotes[k] = { type: t, id: id };
      paintUVotes();
      var p = on
        ? c.from("user_votes").delete().eq("user_id", u.id).eq("item_type", t).eq("item_id", id)
        : c.from("user_votes").insert({ user_id: u.id, item_type: t, item_id: id, vote: 1 });
      p.then(function (r) {
        if (r.error) {
          if (on) uvotes[k] = { type: t, id: id }; else delete uvotes[k];
          paintUVotes();
          toast("Couldn't vote — please try again.");
        } else if (!on) toast("Voted ✓");
      }, function () {
        if (on) uvotes[k] = { type: t, id: id }; else delete uvotes[k];
        paintUVotes();
        toast("Couldn't vote — please try again.");
      });
    }
    function flushPending() {
      var raw = null;
      try { raw = localStorage.getItem("air_pending_vote"); } catch (e) {}
      if (!raw) return;
      var it = null;
      try { it = JSON.parse(raw); } catch (e) {}
      if (!it || !it.type || !it.id) return;
      try { localStorage.removeItem("air_pending_vote"); } catch (e) {}
      var c = client(), u = curUser();
      if (!c || !u) return;
      c.from("user_votes").insert({ user_id: u.id, item_type: it.type, item_id: it.id, vote: 1 })
        .then(function (r) { if (!r.error) { uvotes[key(it.type, it.id)] = { type: it.type, id: it.id }; paintUVotes(); toast("Voted: " + (it.name || it.id)); } });
    }
    function refresh() { paintUVotes(); }
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".x-uvote[data-uvote-type]") : null;
      if (b) toggle(b);
    });
    if (window.__radarDataReady) setTimeout(refresh, 0);
    else d.addEventListener("airadar:dataready", function () { setTimeout(refresh, 0); });
    window.__radarAuth.onAuthChange(function (u) {
      if (u) load(function () { flushPending(); });
      else { uvotes = {}; paintUVotes(); }
    });
    window.__radarVotes = { refresh: refresh, hasVote: function (t, id) { return !!uvotes[key(t, id)]; } };
  } catch (e) {}
})();

/* Phase 2 — offers tracker. "Claimed" mark on offer cards, stored in
   Supabase offer_claims (offer_id = radarSlug of the offer title, the same
   key saves use for offers). Signed out + Claim tap = gentle toast + the
   claim applies after sign-in. The offers page filters All / To claim /
   Claimed; expiry alerts live in tickOffers (home) and renderSavedPage
   (My Saved). */
(function () {
  var d = document;
  try {
    if (!window.__radarAuth) return;
    var claims = {}; /* id -> {id} */
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    function toast(m) { try { if (window.__radarQuiz) window.__radarQuiz.toast(m); } catch (e) {} }
    function paintClaims() {
      Array.prototype.forEach.call(d.querySelectorAll(".x-claim[data-claim-id]"), function (b) {
        var on = !!claims[b.dataset.claimId];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = on ? "✓ Claimed" : "Claim";
        var card = b.closest ? b.closest(".x-offer") : null;
        if (card) card.dataset.claimed = on ? "1" : "0";
      });
      if (window.__radarOfferFilter) window.__radarOfferFilter();
      if (window.__radarSaves) window.__radarSaves.refresh();
      if (window.__radarTickOffers) window.__radarTickOffers();
    }
    function load(cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) { claims = {}; paintClaims(); if (cb) cb(); return; }
      c.from("offer_claims").select("offer_id").eq("user_id", u.id)
        .then(function (r) {
          claims = {};
          (r.data || []).forEach(function (row) { claims[row.offer_id] = { id: row.offer_id }; });
          paintClaims(); if (cb) cb();
        }, function () { paintClaims(); if (cb) cb(); });
    }
    function toggle(b) {
      var id = b.dataset.claimId, name = b.dataset.claimName || id;
      if (!id) return;
      var u = curUser(), c = client();
      if (!u || !c) {
        try { localStorage.setItem("air_pending_claim", JSON.stringify({ id: id, name: name })); } catch (e) {}
        toast("Sign in to mark this claimed — it will be marked after you sign in.");
        return;
      }
      var on = !!claims[id];
      if (on) delete claims[id]; else claims[id] = { id: id };
      paintClaims();
      var p = on
        ? c.from("offer_claims").delete().eq("user_id", u.id).eq("offer_id", id)
        : c.from("offer_claims").insert({ user_id: u.id, offer_id: id });
      p.then(function (r) {
        if (r.error) {
          if (on) claims[id] = { id: id }; else delete claims[id];
          paintClaims();
          toast("Couldn't mark it claimed — please try again.");
        } else if (!on) toast("Claimed ✓");
      }, function () {
        if (on) claims[id] = { id: id }; else delete claims[id];
        paintClaims();
        toast("Couldn't mark it claimed — please try again.");
      });
    }
    function flushPending() {
      var raw = null;
      try { raw = localStorage.getItem("air_pending_claim"); } catch (e) {}
      if (!raw) return;
      var it = null;
      try { it = JSON.parse(raw); } catch (e) {}
      if (!it || !it.id) return;
      try { localStorage.removeItem("air_pending_claim"); } catch (e) {}
      var c = client(), u = curUser();
      if (!c || !u) return;
      c.from("offer_claims").insert({ user_id: u.id, offer_id: it.id })
        .then(function (r) { if (!r.error) { claims[it.id] = { id: it.id }; paintClaims(); toast("Claimed: " + (it.name || it.id)); } });
    }
    function refresh() { paintClaims(); }
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".x-claim[data-claim-id]") : null;
      if (b) toggle(b);
    });
    if (window.__radarDataReady) setTimeout(refresh, 0);
    else d.addEventListener("airadar:dataready", function () { setTimeout(refresh, 0); });
    window.__radarAuth.onAuthChange(function (u) {
      if (u) load(function () { flushPending(); });
      else { claims = {}; paintClaims(); }
    });
    window.__radarClaims = { refresh: refresh, isClaimed: function (id) { return !!claims[id]; }, list: function () { return Object.keys(claims); } };
  } catch (e) {}
})();

/* Phase 3 — Follow + Updates feed. Follow a model or tool; the Updates feed
   on the Preferences page shows recent Sheet Log entries (last 14 days)
   mentioning anything followed — a new version, score or related launch.
   The feed is derived from the Sheet at render time, so every daily update
   lands in it with no extra content work. Signed out + Follow tap = gentle
   toast + the follow applies after sign-in. Unfollow is one tap. */
(function () {
  var d = document;
  try {
    if (!window.__radarAuth) return;
    var follows = {}; /* "type:id" -> {type, id, name} */
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    function toast(m) { try { if (window.__radarQuiz) window.__radarQuiz.toast(m); } catch (e) {} }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    /* same slug as the anonymous votes system, so a follow and a vote share
       one item identity (radarSlug differs: it has no "&"->" and " rule). */
    function fslug(s) {
      return String(s == null ? "" : s).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
        .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
    }
    function key(type, id) { return type + ":" + id; }
    /* The home sorts followed items first, so whenever the follows change
       the personalisation must re-run. applyPersonal's key includes the
       follows list, so this event only rebuilds when something changed. */
    function repersonalise() { try { d.dispatchEvent(new CustomEvent("airadar:prefs")); } catch (e) {} }
    function itemRow(type, id) {
      var arr = type === "model" ? (window.MODELS || []) : (window.TOOLS || []);
      for (var i = 0; i < arr.length; i++) if (fslug(arr[i][0]) === id) return arr[i];
      return null;
    }
    function itemName(type, id) { var r = itemRow(type, id); return r ? r[0] : null; }
    function itemCompany(type, id) { var r = itemRow(type, id); return r ? (r[type === "model" ? 1 : 6] || "") : ""; }
    function paintFollows() {
      Array.prototype.forEach.call(d.querySelectorAll(".x-follow[data-follow-id]"), function (b) {
        var on = !!follows[key(b.dataset.followType, b.dataset.followId)];
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.textContent = on ? "✓ Following" : "+ Follow";
      });
      renderUpdatesPage();
    }
    function load(cb) {
      var c = client(), u = curUser();
      if (!c || !u || !u.id) { follows = {}; paintFollows(); if (cb) cb(); return; }
      c.from("follows").select("item_type,item_id").eq("user_id", u.id)
        .then(function (r) {
          follows = {};
          (r.data || []).forEach(function (row) {
            var k = key(row.item_type, row.item_id);
            follows[k] = { type: row.item_type, id: row.item_id, name: itemName(row.item_type, row.item_id) || row.item_id };
          });
          paintFollows(); repersonalise(); if (cb) cb();
        }, function () { paintFollows(); if (cb) cb(); });
    }
    function toggle(b) {
      var type = b.dataset.followType, id = b.dataset.followId, name = b.dataset.followName || id;
      if (!type || !id) return;
      var u = curUser(), c = client();
      if (!u || !c) {
        try { localStorage.setItem("air_pending_follow", JSON.stringify({ type: type, id: id, name: name })); } catch (e) {}
        toast("Sign in to follow — it will follow automatically after you sign in.");
        return;
      }
      var k = key(type, id), on = !!follows[k];
      if (on) delete follows[k]; else follows[k] = { type: type, id: id, name: name };
      paintFollows(); repersonalise();
      var p = on
        ? c.from("follows").delete().eq("user_id", u.id).eq("item_type", type).eq("item_id", id)
        : c.from("follows").insert({ user_id: u.id, item_type: type, item_id: id });
      p.then(function (r) {
        if (r.error) {
          if (on) follows[k] = { type: type, id: id, name: name }; else delete follows[k];
          paintFollows(); repersonalise();
          toast("Couldn't follow — please try again.");
        } else if (!on) toast("Following ✓");
      }, function () {
        if (on) follows[k] = { type: type, id: id, name: name }; else delete follows[k];
        paintFollows(); repersonalise();
        toast("Couldn't follow — please try again.");
      });
    }
    function flushPending() {
      var raw = null;
      try { raw = localStorage.getItem("air_pending_follow"); } catch (e) {}
      if (!raw) return;
      var it = null;
      try { it = JSON.parse(raw); } catch (e) {}
      if (!it || !it.type || !it.id) return;
      try { localStorage.removeItem("air_pending_follow"); } catch (e) {}
      var c = client(), u = curUser();
      if (!c || !u) return;
      c.from("follows").insert({ user_id: u.id, item_type: it.type, item_id: it.id })
        .then(function (r) { if (!r.error) { follows[key(it.type, it.id)] = { type: it.type, id: it.id, name: it.name || it.id }; paintFollows(); repersonalise(); toast("Following: " + (it.name || it.id)); } });
    }
    function fmtDate(dt) {
      try { return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; }
    }
    function matchUpdates(items) {
      var log = window.LOG || [], now = Date.now(), out = [];
      var needles = items.map(function (it) {
        return { name: (it.name || it.id || "").toLowerCase(), company: (itemCompany(it.type, it.id) || "").toLowerCase() };
      });
      log.forEach(function (row) {
        var dt = row[0] instanceof Date ? row[0] : new Date(row[0]);
        if (isNaN(dt)) return;
        if (now - dt.getTime() > 14 * 86400000 || dt.getTime() > now + 86400000) return;
        var hay = ((row[1] || "") + " " + (row[2] || "") + " " + (row[3] || "")).toLowerCase();
        var hit = needles.some(function (n) {
          return (n.name && n.name.length > 2 && hay.indexOf(n.name) > -1) || (n.company && n.company.length > 2 && hay.indexOf(n.company) > -1);
        });
        if (hit) out.push({ date: fmtDate(dt), company: row[1] || "", title: row[2] || "", desc: row[3] || "" });
      });
      return out.slice(0, 20);
    }
    function renderUpdatesPage() {
      var sub = d.getElementById("updates-sub"), list = d.getElementById("updates-list"), empty = d.getElementById("updates-empty");
      if (!sub || !list) return;
      var u = curUser();
      var items = Object.keys(follows).map(function (k) { return follows[k]; });
      if (!u) { sub.textContent = "Sign in to see updates for items you follow."; list.innerHTML = ""; if (empty) empty.hidden = true; return; }
      if (!items.length) {
        sub.textContent = "Follow a model or tool to see its updates here.";
        list.innerHTML = "";
        if (empty) { empty.hidden = false; empty.textContent = "Nothing followed yet — tap + Follow on any model or tool card."; }
        return;
      }
      var entries = matchUpdates(items);
      sub.textContent = items.length + (items.length === 1 ? " item followed" : " items followed") + " · " + entries.length + (entries.length === 1 ? " update" : " updates") + " in the last 14 days";
      if (!entries.length) {
        list.innerHTML = "";
        if (empty) { empty.hidden = false; empty.textContent = "No updates for your followed items in the last 14 days."; }
        return;
      }
      if (empty) empty.hidden = true;
      list.innerHTML = entries.map(function (e) {
        return '<article class="x-card x-rv"><div class="x-top"><div><h3>' + esc(e.title) + '</h3><p class="x-co">' + esc(e.company) + (e.date ? " · " + esc(e.date) : "") + "</p></div></div>" + (e.desc ? "<p>" + esc(e.desc) + "</p>" : "") + "</article>";
      }).join("");
    }
    function refresh() { paintFollows(); }
    d.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".x-follow[data-follow-id]") : null;
      if (b) toggle(b);
    });
    if (window.__radarDataReady) setTimeout(refresh, 0);
    else d.addEventListener("airadar:dataready", function () { setTimeout(refresh, 0); });
    window.__radarAuth.onAuthChange(function (u) {
      if (u) load(function () { flushPending(); });
      else { follows = {}; paintFollows(); }
    });
    window.__radarFollows = { refresh: refresh, isFollowed: function (type, id) { return !!follows[key(type, id)]; }, list: function () { return Object.keys(follows).map(function (k) { return follows[k]; }); } };
  } catch (e) {}
})();

/* Push notifications (user, 2026-11-28): after login, when something new
   lands in the user's personalised feed, a notification goes out — ONLY for
   what they chose (follows + interests + country), never a generic blast.
   LIVE since 2026-11-29: push_subscriptions table + Vercel sender
   (api/send-push.js) are in place, so NOTIF_ON is true. While off, nothing
   showed and nothing subscribed.
   VAPID public key is public by design; the private key lives ONLY in the
   Vercel env var VAPID_PRIVATE_KEY. */
(function () {
  var d = document;
  /* Flip point (flipped 2026-11-29): true now that the push_subscriptions
     table and the Vercel sender are live. (Test hook: set
     window.__radarNotifOn before site.js runs.) */
  var NOTIF_ON = true;
  var VAPID_PUBLIC_KEY = "BMlltw3U5LvwHSktt_Vpy-iTklZmm_BThiKqthKW5MKFsfwRnJ_sC-j2bIomHCWrszZE_ZtPpLdbLqBL-WuxbWU";
  try {
    if (!window.__radarAuth) return;
    function client() { try { return window.__radarAuth.getClient(); } catch (e) { return null; } }
    function curUser() { try { return window.__radarAuth.getUser(); } catch (e) { return null; } }
    function toast(m) { try { if (window.__radarQuiz) window.__radarQuiz.toast(m); } catch (e) {} }
    function supported() { return ("serviceWorker" in navigator) && ("PushManager" in window) && ("Notification" in window); }
    function status() {
      if (!supported()) return "unsupported";
      return Notification.permission;
    }
    function b64ToU8(s) {
      var p = s.replace(/-/g, "+").replace(/_/g, "/");
      while (p.length % 4) p += "=";
      var raw = atob(p), out = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
      return out;
    }
    function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
    function paint() {
      var card = d.getElementById("notif-card");
      if (!card) return;
      if (!NOTIF_ON) { card.hidden = true; return; }
      card.hidden = false;
      var btn = d.getElementById("notif-toggle"), sub = d.getElementById("notif-sub");
      var on = ls("air_notif_on") === "1";
      if (btn) { btn.textContent = on ? "Turn off" : "Turn on"; btn.setAttribute("aria-pressed", on ? "true" : "false"); }
      if (sub) sub.textContent = !supported() ? "This browser doesn't support notifications." : Notification.permission === "denied" ? "Notifications are blocked in your browser settings." : on ? "On — we'll tell you when something new lands in your feed." : "Off — turn it on to hear about new items in your feed.";
    }
    function enable() {
      if (!NOTIF_ON) return;
      if (!supported()) { toast("This browser doesn't support notifications."); return; }
      var u = curUser();
      if (!u) { toast("Sign in to turn on notifications."); return; }
      Notification.requestPermission().then(function (perm) {
        ls("air_notif_asked", "1");
        if (perm !== "granted") { paint(); return; }
        return navigator.serviceWorker.ready.then(function (reg) {
          return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC_KEY) });
        }).then(function (sub) {
          var c = client();
          if (!c) throw new Error("no client");
          return c.from("push_subscriptions").upsert({ user_id: u.id, endpoint: sub.endpoint, subscription: sub.toJSON() }, { onConflict: "user_id,endpoint" }).then(function (res) {
            if (res && res.error) throw res.error;
            ls("air_notif_on", "1");
            paint();
            toast("Notifications on — we'll tell you when something new lands in your feed.");
          });
        });
      }).catch(function () { toast("Couldn't turn on notifications — please try again."); paint(); });
    }
    function disable() {
      if (!NOTIF_ON) return;
      var u = curUser();
      if (!u) return;
      var done = function () { ls("air_notif_on", null); paint(); toast("Notifications off."); };
      if (!supported()) { done(); return; }
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
        var p = sub ? sub.unsubscribe() : Promise.resolve();
        return p.then(function () {
          var c = client();
          if (!c || !sub) { done(); return; }
          return c.from("push_subscriptions").delete().eq("user_id", u.id).eq("endpoint", sub.endpoint).then(function () { done(); });
        });
      }).catch(function () { done(); });
    }
    function maybePrompt() {
      if (!NOTIF_ON || !supported()) return;
      if (!curUser()) return;
      if (Notification.permission !== "default") return;
      if (ls("air_notif_asked")) return;
      setTimeout(function () {
        if (!curUser() || Notification.permission !== "default" || ls("air_notif_asked")) return;
        ls("air_notif_asked", "1");
        var box = d.createElement("div");
        box.className = "x-notif-prompt";
        box.innerHTML = '<p><strong>Get notified?</strong><br>When something new lands in your personalised feed, we\u2019ll send you a notification.</p><div class="x-notif-prompt__btns"><button type="button" class="x-cbtn x-cbtn--main" id="notif-yes">Turn on</button><button type="button" class="x-cbtn" id="notif-no">Not now</button></div>';
        d.body.appendChild(box);
        box.querySelector("#notif-yes").addEventListener("click", function () { box.remove(); enable(); });
        box.querySelector("#notif-no").addEventListener("click", function () { box.remove(); });
      }, 3000);
    }
    var tg = d.getElementById("notif-toggle");
    if (tg) tg.addEventListener("click", function () { if (ls("air_notif_on") === "1") disable(); else enable(); });
    paint();
    window.__radarAuth.onAuthChange(function (u) { paint(); if (u) maybePrompt(); });
    window.__radarNotifs = { enable: enable, disable: disable, status: status, refresh: paint, isOn: function () { return NOTIF_ON; } };
  } catch (e) {}
})();

      function __radarInit() {
        "use strict";
        var d = document, $ = function (s) { return d.querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
        var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
        /* theme: system default, tap to toggle, remembered when storage is allowed */
        var root = d.documentElement, themeMq = matchMedia("(prefers-color-scheme: light)"), themeMeta = $('meta[name="theme-color"]'), themeTimer;
        function saved() { try { var s = localStorage.getItem("hark-theme"); return s === "light" || s === "dark" ? s : null; } catch (e) { return null; } }
        function setTheme(t, animate) {
          if (animate && !RM) { root.classList.add("x-theming"); clearTimeout(themeTimer); themeTimer = setTimeout(function () { root.classList.remove("x-theming"); }, 350); }
          root.setAttribute("data-theme", t);
          if (themeMeta) themeMeta.setAttribute("content", t === "light" ? "#f6f7fb" : "#07070d");
          var tb = $("#x-theme"); if (tb) tb.setAttribute("aria-pressed", t === "light");
        }
        setTheme(saved() || (themeMq.matches ? "light" : "dark"));
        if ($("#x-theme")) $("#x-theme").addEventListener("click", function () {
          var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
          setTheme(next, true);
          try { localStorage.setItem("hark-theme", next); } catch (e) {}
        });
        themeMq.addEventListener && themeMq.addEventListener("change", function (e) { if (!saved()) setTheme(e.matches ? "light" : "dark", true); });
        function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
        /* Phase 1 — save/bookmark button for a card */
        function saveBtn(type, name) { return '<button type="button" class="x-bookmark" data-save-type="' + type + '" data-save-id="' + esc(radarSlug(name)) + '" data-save-name="' + esc(name) + '" aria-pressed="false">☆ Save</button>'; }
        /* Phase 2 — per-user vote button. The id uses slug() (the anonymous
           votes key scheme, hoisted below), NOT radarSlug, so one item has
           one vote identity. */
        function uvoteBtn(type, id, name) { return '<button type="button" class="x-uvote" data-uvote-type="' + type + '" data-uvote-id="' + esc(id) + '" data-uvote-name="' + esc(name) + '" aria-pressed="false">▲ Upvote</button>'; }
        /* Phase 3 — Follow button. The id uses slug() (the anonymous votes
           id), so a follow and a vote share one item identity. */
        function followBtn(type, id, name) { return '<button type="button" class="x-follow" data-follow-type="' + type + '" data-follow-id="' + esc(id) + '" data-follow-name="' + esc(name) + '" aria-pressed="false">+ Follow</button>'; }
        /* Price units: LLMs are per 1M tokens, image models per image, video
           models per minute — the Sheet price already carries the unit
           ("$0.21 / image"); the old "Price / 1M" label was wrong for 14 models. */
        function priceUnit(m) { var t = String(m[6] || ""); return /\bimage\b/.test(t) ? "/ image" : /\bvideo\b/.test(t) ? "/ min" : "/ 1M"; }
        function priceVal(m) { var v = String(m[3] || ""), t = String(m[6] || ""); if (/\bimage\b/.test(t)) v = v.replace(/\s*\/\s*image\s*$/i, ""); else if (/\bvideo\b/.test(t)) v = v.replace(/\s*\/\s*min\s*$/i, ""); return v; }
        /* a grid with data-limit="N" (home-page previews) renders only its first N items */
        function lim(arr, sel) { var g = $(sel), n = g ? +g.dataset.limit || 0 : 0; return n ? arr.slice(0, n) : arr; }

        /* Full-home personalisation (user, 2026-11-28): after the quiz the
           WHOLE home arranges itself around the user's picks — every home
           section sorts its items by relevance to the prefs (followed items
           first, then use-case keywords, then interests). The order is fully
           deterministic: same prefs + same Sheet data = the same home on
           every load, so it only changes when the prefs change (or new Sheet
           data lands in its deterministic slot). Nothing is hidden — the
           full directory stays below the relevant items. Home page only
           (identified by #foryou); the standalone pages keep their own
           order. These helpers run before the renders, so the first render
           is already personalised when the prefs are known; applyPersonal
           re-renders the home grids when the prefs arrive late. */
        var _isHome = !!$("#foryou");
        var _persKey = null;
        var _UC_WORDS = { "Coding": ["coding", "code", "developer", "dev", "programming", "programmer"], "Images / Video": ["image", "video", "photo", "design", "art"], "Writing": ["writing", "writer", "blog", "content", "copy"], "Business": ["business", "meeting", "productivity", "sales", "marketing"], "Study": ["study", "student", "exam", "learning", "education", "school"], "Bas explore karna hai": [] };
        function persKey(p) { return JSON.stringify([p.country || "", (p.interests || []).slice().sort(), (p.use_case || []).slice().sort(), p.referral_source || ""]); }
        function persWords(p) {
          var w = [];
          (p.use_case || []).forEach(function (u) { (_UC_WORDS[u] || [String(u).toLowerCase()]).forEach(function (x) { if (w.indexOf(x) === -1) w.push(x); }); });
          (p.interests || []).forEach(function (it) { if (String(it).toLowerCase() === "free offers") w.push("free"); });
          return w;
        }
        function persHits(hay, words) { var h = String(hay || "").toLowerCase(), n = 0; words.forEach(function (wd) { if (wd && h.indexOf(wd) > -1) n++; }); return n; }
        function persFollows() { try { return (window.__radarFollows && window.__radarFollows.list()) || []; } catch (e) { return []; } }
        function persIsFollowed(type, name) { var id = slug(name), fl = persFollows(); for (var i = 0; i < fl.length; i++) if (fl[i].type === type && fl[i].id === id) return true; return false; }
        function persHayHasFollow(hay) {
          var h = String(hay || "").toLowerCase(), fl = persFollows();
          for (var i = 0; i < fl.length; i++) {
            var n = (fl[i].name || "").toLowerCase(), c = (fl[i].company || "").toLowerCase();
            if ((n.length > 2 && h.indexOf(n) > -1) || (c.length > 2 && h.indexOf(c) > -1)) return true;
          }
          return false;
        }
        function persHay(x, kind) {
          if (kind === "model") return x[2] + " " + x[5] + " " + x[6];
          if (kind === "tool") return x.slice(0, 7).join(" ");
          if (kind === "log") return x[1] + " " + x[2] + " " + x[3] + " " + x[4];
          if (kind === "pick") return x[0] + " " + x[1];
          return "";
        }
        function persScore(x, kind, p, words) {
          var s = persHits(persHay(x, kind), words) * 3;
          if (kind === "model" && persIsFollowed("model", x[0])) s += 10;
          if (kind === "tool" && persIsFollowed("tool", x[0])) s += 10;
          if (kind === "log" && persHayHasFollow(persHay(x, kind))) s += 10;
          if (kind === "tool" && (p.interests || []).indexOf("Free Alternatives") > -1) { var t3 = String(x[3] || "").toLowerCase(); if (t3 === "free" || t3 === "freemium") s += 2; }
          return s;
        }
        function persAa(m) { var s = (m[4] || []).filter(function (x) { return (x[1] || "").indexOf("AA Index") > -1; })[0]; return s ? parseFloat(s[0]) || 0 : 0; }
        function persList(arr, kind) {
          if (!_isHome) return arr;
          var p = window.__radarPrefs;
          if (!p) return arr;
          var words = persWords(p);
          return arr.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
            var sa = persScore(a.x, kind, p, words), sb = persScore(b.x, kind, p, words);
            if (sa !== sb) return sb - sa;
            if (kind === "model") { var aa = persAa(b.x) - persAa(a.x); if (aa) return aa; }
            return a.i - b.i;
          }).map(function (w) { return w.x; });
        }

        /* company monograms */
        function logo(co, txt, img) {
          var c = CO[co] || [co.slice(0, 2).toUpperCase(), "#8b5cf6", "#22d3ee"];
          var svg = (typeof LOGO_SVG !== "undefined" && LOGO_SVG[co]) ? LOGO_SVG[co] : "";
          var inner = img ? '<img src="' + esc(img) + '" alt="' + esc(co) + ' logo" width="24" height="24" loading="lazy" decoding="async">' : (svg || esc(txt || c[0]));
          return '<span class="x-logo" style="--a:' + c[1] + ";--b:" + c[2] + '" aria-hidden="true">' + inner + "</span>";
        }

        /* hero ticker */
        if ($("#ticker")) $("#ticker").innerHTML = tick.concat(tick).map(function (t, i) { return "<li" + (i >= tick.length ? ' aria-hidden="true"' : "") + ">" + esc(t) + "</li>"; }).join("");

        /* release log: date, lab, model, note, tag, price */
        /* Date helper (bug 12): "Nov 27" / "Dec 1" -> "11-27" / "12-01". The old
           code only converted "Nov ", so December dates rendered raw. */
        function rdm(s) { try { return (typeof radarDateMs === "function") ? radarDateMs(s) : Date.parse(s); } catch (e) { return NaN; } }
        function logTime(s) { var ms = rdm(s); if (isNaN(ms)) return esc(s); var dt = new Date(ms); return ("0" + (dt.getUTCMonth() + 1)).slice(-2) + "-" + ("0" + dt.getUTCDate()).slice(-2); }
        function renderLogList() { if ($("#log-list")) $("#log-list").innerHTML = persList(LOG.slice().sort(function (a, b) { var ma = rdm(a[0]), mb = rdm(b[0]); return (isNaN(mb) ? 0 : mb) - (isNaN(ma) ? 0 : ma); }), "log").map(function (r, i) {
          return '<li class="' + (i >= 10 ? "is-more" : "") + '"><time>' + logTime(r[0]) + "</time><div><span class=\"lab\">" + esc(r[1]) + "</span> <span class=\"mdl\">" + esc(r[2]) + "</span>" +
            (NEWD[r[0]] ? ' <span class="x-new">NEW</span>' : "") + (r[3] ? '<span class="note">' + esc(r[3]) + "</span>" : "") + '</div><div class="side"><span class="tag">#' + esc(r[4]) + "</span>" +
            (r[5] ? '<span class="price">' + esc(r[5]) + "</span>" : "") + "</div></li>";
        }).join(""); } renderLogList();
        if ($("#log-more")) $("#log-more").textContent = "Show all " + LOG.length;
        if ($("#log-more")) $("#log-more").addEventListener("click", function () {
          var open = $("#term").classList.toggle("is-open");
          this.textContent = open ? "Show latest 10" : "Show all " + LOG.length;
          this.setAttribute("aria-expanded", open);
        });

        /* models: name, company, one-liner, price, scores, best for, tags, new */
        /* compare button only renders on pages that carry the compare tray (Models page) */
        var _canCmp = !!$("#cmp-tray");
        function renderModels() { if ($("#model-grid")) $("#model-grid").innerHTML = lim(persList(MODELS, "model"), "#model-grid").map(function (m) {
          return '<article class="x-card x-rv" data-tags="' + m[6] + '" data-q="' + esc((m[0] + " " + m[1] + " " + m[2] + " " + m[5] + " " + m[6]).toLowerCase()) + '">' +
            '<div class="x-top">' + logo(m[1], null, m[8]) + "<div><h3>" + esc(m[0]) + '</h3><p class="x-co">' + esc(m[1]) + (/open/.test(m[6]) ? " · Open-weights" : "") + "</p></div>" + (m[7] ? '<span class="x-new">NEW</span>' : "") + "</div>" +
            "<p>" + esc(m[2]) + '</p><ul class="x-scores">' + m[4].map(function (s) { return "<li><b>" + esc(s[0]) + "</b>" + esc(s[1]) + "</li>"; }).join("") + "</ul>" +
            '<dl class="x-meta">' + (m[3] ? "<dt>Price " + priceUnit(m) + "</dt><dd>" + esc(priceVal(m)) + "</dd>" : "") + "<dt>Best for</dt><dd>" + esc(m[5]) + "</dd></dl>" +
            (_canCmp ? '<button type="button" class="x-cmp-btn" data-cmp="' + esc(m[0]) + '" aria-pressed="false">+ Compare</button>' : "") + uvoteBtn("model", slug(m[0]), m[0]) + saveBtn("model", m[0]) + followBtn("model", slug(m[0]), m[0]) + "</article>";
        }).join("") + '<p class="x-empty" hidden>No models match. Try another filter.</p>'; } renderModels();

        /* model compare: pick up to 3 models, side-by-side table, best score highlighted.
           Runs only on the Models page (the tray exists there). Selection is session-only. */
        if (_canCmp) (function () {
          var CMP_MAX = 3, cmpSel = [];
          var tray = $("#cmp-tray"), cmpList = $("#cmp-list"), cmpGo = $("#cmp-go"),
              cmpModal = $("#cmp-modal"), cmpTable = $("#cmp-table");
          function cmpSync() {
            $$("#model-grid .x-cmp-btn").forEach(function (b) {
              var on = cmpSel.indexOf(b.dataset.cmp) > -1;
              b.setAttribute("aria-pressed", on ? "true" : "false");
              b.textContent = on ? "✓ Added" : "+ Compare";
              b.disabled = !on && cmpSel.length >= CMP_MAX;
            });
            tray.hidden = cmpSel.length === 0;
            /* Bottom padding (site.css) keeps the fixed tray from covering
               the bottom row's Save/Follow buttons while it is visible. */
            document.body.classList.toggle("has-cmp-tray", cmpSel.length > 0);
            cmpList.innerHTML = cmpSel.map(function (n) {
              return '<span class="x-cmp-chip">' + esc(n) + '<button type="button" data-cmp-x="' + esc(n) + '" aria-label="Remove ' + esc(n) + '">×</button></span>';
            }).join("");
            cmpGo.disabled = cmpSel.length < 2;
            cmpGo.textContent = cmpSel.length < 2 ? "Pick " + (2 - cmpSel.length) + " more" : "Compare " + cmpSel.length + " models";
          }
          /* Prices arrive as "$8 / $40" (input/output per 1M) or "$0.21 / image":
             parse the FIRST number, so the price row can be compared at all
             (parseFloat("$8…") is NaN, so the old code never highlighted it). */
          function cmpNum(v) { var t = String(v).replace(/,/g, ""), m = t.match(/-?\d+(?:\.\d+)?/); if (!m) return null; var n = parseFloat(m[0]); return isNaN(n) ? null : n; }
          function cmpOpen() {
            var ms = cmpSel.map(function (n) { return MODELS.filter(function (m) { return m[0] === n; })[0]; }).filter(Boolean);
            if (ms.length < 2) return;
            var labels = [];
            ms.forEach(function (m) { m[4].forEach(function (s) { if (labels.indexOf(s[1]) === -1) labels.push(s[1]); }); });
            var head = "<tr><th></th>" + ms.map(function (m) {
              return '<th><div class="x-cmp-m">' + logo(m[1], null, m[8]) + "<div><b>" + esc(m[0]) + "</b><span>" + esc(m[1]) + "</span></div></div></th>";
            }).join("") + "</tr>";
            function row(label, get, minBest) {
              var vals = ms.map(function (m) { return get(m); });
              var nums = vals.map(function (v) { return v == null ? null : cmpNum(v); });
              /* highlight the best only when every present value is a plain number/% (never a rank like "#1"):
                 highest wins for benchmark scores, LOWEST wins for prices. */
              var allNum = vals.every(function (v, i) { return v == null || (nums[i] !== null && String(v).charAt(0) !== "#"); });
              var best = null;
              if (allNum) { var present = nums.filter(function (n) { return n !== null; }); if (present.length > 1) best = minBest ? Math.min.apply(null, present) : Math.max.apply(null, present); }
              return "<tr><th>" + esc(label) + "</th>" + vals.map(function (v, i) {
                return "<td" + ((best !== null && nums[i] === best) ? ' class="x-best"' : "") + ">" + (v == null ? "—" : esc(v)) + "</td>";
              }).join("") + "</tr>";
            }
            /* Price row: label follows the compared models' unit (all image -> "/ image",
               all video -> "/ min", all LLM -> "/ 1M"; mixed -> plain "Price" with the
               unit kept in each cell). Cheapest wins. */
            var _pu = ms.map(priceUnit), _sameUnit = _pu.every(function (u) { return u === _pu[0]; });
            var rows = row(_sameUnit ? "Price " + _pu[0] : "Price", function (m) { return _sameUnit ? priceVal(m) : (m[3] || null); }, true);
            rows += row("Best for", function (m) { return m[5] || null; });
            labels.forEach(function (lb) {
              rows += row(lb, function (m) {
                var s = m[4].filter(function (x) { return x[1] === lb; })[0];
                return s ? s[0] : null;
              });
            });
            cmpTable.innerHTML = head + rows;
            cmpModal.hidden = false; document.body.classList.add("x-noscroll");
            cmpModal.querySelector(".x-cmp-card").focus();
          }
          function cmpClose() { cmpModal.hidden = true; document.body.classList.remove("x-noscroll"); }
          $("#model-grid").addEventListener("click", function (e) {
            var b = e.target.closest(".x-cmp-btn"); if (!b || b.disabled) return;
            var n = b.dataset.cmp, at = cmpSel.indexOf(n);
            if (at > -1) cmpSel.splice(at, 1);
            else if (cmpSel.length < CMP_MAX) cmpSel.push(n);
            cmpSync();
          });
          cmpList.addEventListener("click", function (e) {
            var x = e.target.closest("[data-cmp-x]"); if (!x) return;
            cmpSel.splice(cmpSel.indexOf(x.dataset.cmpX), 1); cmpSync();
          });
          $("#cmp-clear").addEventListener("click", function () { cmpSel = []; cmpSync(); });
          cmpGo.addEventListener("click", cmpOpen);
          $("#cmp-close").addEventListener("click", cmpClose);
          cmpModal.addEventListener("click", function (e) { if (e.target === cmpModal) cmpClose(); });
          cmpModal.addEventListener("keydown", function (e) { if (e.key === "Escape") cmpClose(); });
          cmpSync();
        })();

        /* tools: name, url, label, category, tier, one-liner, tags, company */
        function renderToolsGrid() { if ($("#tool-grid")) $("#tool-grid").innerHTML = lim(persList(TOOLS, "tool"), "#tool-grid").map(function (t) {
          return '<article class="x-card x-rv" data-tags="' + t[5] + '" data-q="' + esc((t.slice(0, 7).join(" ")).toLowerCase()) + '"><div class="x-top">' + logo(t[0], t[0] === "Kimi" ? "K" : t[0].replace(/[^A-Z]/g, "").slice(0, 2) || t[0][0], t[7]) +
            "<div><h3>" + esc(t[0]) + '</h3><p class="x-co">' + esc(t[2]) + '</p></div><span class="x-badge x-badge--' + t[3].toLowerCase() + '">' + t[3] + "</span></div><p>" + esc(t[4]) +
            '</p><a class="x-open" href="https://' + t[1] + '" target="_blank" rel="noopener">Open ' + esc(t[1]) + " ↗</a>" + saveBtn("tool", t[0]) + followBtn("tool", slug(t[0]), t[0]) + "</article>";
        }).join("") + '<p class="x-empty" hidden>No tools match. Try another filter.</p>'; } renderToolsGrid();

        /* tools page: category chips built from the live Sheet data — a new
           tool, or a whole new category, shows up automatically. Best / Cheap /
           Free now live inside the Sort dropdown (the old Show row is gone);
           the Sort value is the single source of truth for both. */
        var tcur = "all";
        function toolMode() { var s = $("#tool-sort"); return s ? s.value : "default"; }
        function toolTier(card) { var b = card.querySelector(".x-badge"); return b ? b.textContent.trim() : ""; }
        function toolCat(card) { var s = card.querySelector(".x-co"); return s ? s.textContent.trim() : ""; }
        if ($("#tool-chips")) {
          var seen = {}, cats = [];
          TOOLS.forEach(function (t) { var c = String(t[2] || "").trim(); if (c && !seen[c]) { seen[c] = 1; cats.push(c); } });
          $("#tool-chips").innerHTML = ['<button type="button" data-f="all" aria-pressed="true">All</button>'].concat(cats.map(function (c) { return '<button type="button" data-f="' + esc(c) + '" aria-pressed="false">' + esc(c) + "</button>"; })).join("");
          $("#tool-chips").addEventListener("click", function (e) {
            var b = e.target.closest("button"); if (!b) return;
            tcur = b.dataset.f; $$("#tool-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); applyTools();
          });
        }
        function applyTools() {
          var grid = $("#tool-grid"); if (!grid) return;
          var q = $("#tool-q") ? $("#tool-q").value.trim().toLowerCase() : "", n = 0, cards = $$("#tool-grid .x-card"), m = toolMode();
          cards.forEach(function (c) {
            var tier = toolTier(c), cat = toolCat(c);
            var ok = (tcur === "all" || cat === tcur) &&
              (m === "free" ? /^free$/i.test(tier) : m === "cheap" ? /^(free|freemium)$/i.test(tier) : true) &&
              (!q || (c.dataset.q || "").indexOf(q) > -1);
            c.hidden = !ok; if (ok) { n++; c.classList.add("is-in"); }
          });
          var empty = grid.querySelector(".x-empty"); if (empty) empty.hidden = n > 0;
          var cnt = $("#tool-count"); if (cnt) cnt.textContent = n === cards.length ? cards.length + " tools" : n + " of " + cards.length + " tools match";
          /* Best / Most upvoted sort by votes, Cheap by price tier, Top rated by
             rating, Default restores the Sheet order; Free only filters. */
          if (m === "best" || m === "votes") sortGrid("#tool-grid", "votes");
          else if (m === "cheap") sortGrid("#tool-grid", "cheap");
          else if (m === "rating") sortGrid("#tool-grid", "rating");
          else if (m === "default") sortGrid("#tool-grid", "default");
        }

        /* new assistants, apps & websites: name, maker, day (Nov), date note, category, description, pricing, url */
        var NGROUP = { Assistant: "agents", Agent: "agents", App: "apps", Website: "apps", Browser: "browsers", Creative: "creative", Study: "study", Dev: "dev" };
        function appDate(d) { d = String(d); return /^\d+$/.test(d) ? "Nov " + d : d; } /* plain number = Nov day (legacy/fallback); otherwise a full date like "Oct 6" */
        /* NEW badge: rolling 14-day window from the launch date (the old
           code hardcoded the Nov 17–24 window, so the badge died on Nov 25). */
        function appIsNew(d) { var ms = rdm(d); if (isNaN(ms)) return false; var age = Date.now() - ms; return age >= 0 && age <= 14 * 864e5; }
        function tier(p) { return /^free$/i.test(p) ? "free" : /paid/i.test(p) ? "paid" : "freemium"; }
        function host(u) { var h = u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, ""); return h === "producthunt.com" ? "Product Hunt" : h; }
        if ($("#new-grid")) $("#new-grid").innerHTML = lim(APPS, "#new-grid").map(function (a) {
          var by = a[1] || "";
          return '<article class="x-card x-rv" data-g="' + NGROUP[a[4]] + '" data-q="' + esc((a.slice(0, 7).join(" ")).toLowerCase()) + '"><div class="x-top">' + logo(a[1] && CO[a[1]] ? a[1] : a[0], null, a[8]) +
            "<div><h3>" + esc(a[0]) + '</h3><p class="x-co">' + esc(by ? by + " · " : "") + esc(appDate(a[2])) + (a[3] ? " · " + esc(a[3]) : "") + "</p></div>" + (appIsNew(a[2]) ? '<span class="x-new">NEW</span>' : "") + "</div>" +
            '<div class="x-tags"><span class="x-cat">' + a[4] + "</span>" + (a[6] ? '<span class="x-badge x-badge--' + tier(a[6]) + '">' + esc(a[6]) + "</span>" : "") + "</div>" +
            "<p>" + esc(a[5]) + '</p><a class="x-open" href="' + a[7] + '" target="_blank" rel="noopener" aria-label="Open ' + esc(a[0]) + " on " + esc(host(a[7])) + '">Open ' + esc(host(a[7])) + " ↗</a></article>";
        }).join("") + '<p class="x-empty" hidden>Nothing new matches. Try another filter.</p>';
        var ncur = "all";
        if ($("#new-chips")) $("#new-chips").innerHTML = NF.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>"; }).join("");
        function applyNew() {
          var grid = $("#new-grid"); if (!grid) return;
          var q = $("#q") ? $("#q").value.trim().toLowerCase() : "", n = 0, cards = $$("#new-grid .x-card");
          cards.forEach(function (c) {
            var ok = (ncur === "all" || c.dataset.g === ncur) && (!q || c.dataset.q.indexOf(q) > -1);
            c.hidden = !ok; if (ok) { n++; c.classList.add("is-in"); }
          });
          var empty = grid.querySelector(".x-empty"); if (empty) empty.hidden = n > 0;
          var cnt = $("#new-count"); if (cnt) cnt.textContent = n === cards.length ? cards.length + " launches" : n + " of " + cards.length + " launches match";
          var hit = $("#new-hit");
          if (hit) {
            hit.hidden = !q;
            if (q) hit.innerHTML = n ? n + ' new app' + (n > 1 ? "s" : "") + ' also match. <a href="#new">See them \u2191</a>' : "No new apps match.";
          }
        }
        if ($("#new-chips")) $("#new-chips").addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          ncur = b.dataset.f; $$("#new-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); applyNew();
        });

        /* search + chips */
        var cur = "all";
        if ($("#chips")) $("#chips").innerHTML = FILTERS.map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === "all") + '">' + f[1] + "</button>"; }).join("");
        function apply() {
          var q = $("#q") ? $("#q").value.trim().toLowerCase() : "";
          [["#model-grid", "#model-count", "model"], ["#tool-grid", "#tool-count", "tool"]].forEach(function (g) {
            var grid = $(g[0]); if (!grid) return;
            var n = 0, cards = $$(g[0] + " .x-card");
            cards.forEach(function (c) {
              var ok = (cur === "all" || c.dataset.tags.split(" ").indexOf(cur) > -1) && (!q || c.dataset.q.indexOf(q) > -1);
              c.hidden = !ok; if (ok) { n++; c.classList.add("is-in"); }
            });
            var empty = grid.querySelector(".x-empty"); if (empty) empty.hidden = n > 0;
            var cnt = $(g[1]); if (cnt) cnt.textContent = n === cards.length ? cards.length + " " + g[2] + "s" : n + " of " + cards.length + " " + g[2] + "s match";
          });
          if ($("#new-grid")) applyNew();
        }
        if ($("#chips")) $("#chips").addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          cur = b.dataset.f; $$("#chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); apply();
        });
        if ($("#q")) $("#q").addEventListener("input", apply);
        apply();

        /* upvotes + star ratings: one localStorage key; keeps working in memory when storage is blocked */
        var VKEY = "ai-radar-votes", VS = { v: {}, r: {} };
        try { var vraw = JSON.parse(localStorage.getItem(VKEY) || "null"); if (vraw && typeof vraw === "object") VS = { v: vraw.v || {}, r: vraw.r || {} }; } catch (e) {}
        function vsave() { try { localStorage.setItem(VKEY, JSON.stringify(VS)); } catch (e) {} }
        var THUMB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H3V10zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.3 8a2 2 0 0 1-2 1.7H7"/></svg>';
        var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>';
        /* global totals from Supabase when configured; G stays null until they load, so local counts show meanwhile or on error */
        var SB_URL = String(CONFIG.SUPABASE_URL || "").replace(/\/+$/, ""), SB_KEY = CONFIG.SUPABASE_ANON_KEY || "", SB = !!(SB_URL && SB_KEY), G = null;
        function sbHeaders() { return { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json", Accept: "application/json" }; }
        function sbPost(path, body) { if (!SB) return; try { fetch(SB_URL + path, { method: "POST", headers: sbHeaders(), body: JSON.stringify(body) }).catch(function () {}); } catch (e) {} }
        function gs(id) { return (G && G[id]) || { u: 0, s: 0, c: 0 }; }
        function upCount(id) { return G ? Math.max(0, gs(id).u) : VS.v[id] ? 1 : 0; }
        function avgRating(id) { if (!G) return VS.r[id] || 0; var g = gs(id); return g.c > 0 ? g.s / g.c : 0; }
        function slug(s) { return String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item"; }
        function paintVote(box) {
          var id = box.dataset.vid, up = !!VS.v[id], r = VS.r[id] || 0, b = box.querySelector(".x-up"), n = upCount(id);
          b.setAttribute("aria-pressed", up); b.querySelector("span").textContent = n;
          b.setAttribute("aria-label", "Upvote " + box.dataset.vname + ", " + n + (n === 1 ? " vote" : " votes"));
          /* Stars show the community average (rounded) until the user rates;
             after that they show the user's own rating. Before this fix a
             "5.0 ★ (2)" card showed 5 empty stars. */
          var show = r || Math.round(avgRating(id));
          $$(".x-star", box).forEach(function (s, i) { s.classList.toggle("is-on", i < show); s.setAttribute("aria-pressed", r ? i + 1 === r : false); });
          var l = box.querySelector(".x-rated");
          if (G) { var g = gs(id); l.hidden = !g.c; l.textContent = g.c ? (g.s / g.c).toFixed(1) + " ★ (" + g.c + ")" : ""; l.title = r ? "Your rating: " + r + "/5" : ""; }
          else { l.hidden = !r; l.textContent = r ? "Your rating: " + r + "/5" : ""; }
        }
        function paintId(id) { $$(".x-vote").forEach(function (bx) { if (bx.dataset.vid === id) paintVote(bx); }); }
        function addVotes(sel, key, names) {
          $$(sel + " .x-card").forEach(function (c, i) {
            var id = slug(names[i]), old = key + ":" + names[i]; c.dataset.i = i; c.dataset.vid = id;
            /* carry over votes saved under the old local ids */
            if (VS.v[old]) { VS.v[id] = 1; delete VS.v[old]; vsave(); }
            if (VS.r[old]) { VS.r[id] = VS.r[old]; delete VS.r[old]; vsave(); }
            c.querySelector(".x-open").insertAdjacentHTML("beforebegin", '<div class="x-vote" data-vid="' + esc(id) + '" data-vname="' + esc(names[i]) + '"><button type="button" class="x-up" aria-pressed="false">' + THUMB + "<span>0</span></button>" +
              '<div class="x-stars" role="group" aria-label="Rate ' + esc(names[i]) + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="x-star" data-n="' + n + '" aria-pressed="false" aria-label="Rate ' + n + " out of 5 star" + (n > 1 ? "s" : "") + '">' + STAR + "</button>"; }).join("") +
              '</div><span class="x-rated" hidden></span></div>');
            /* No second vote button here: the .x-vote box above IS the upvote
               control (count + stars). The separate "▲ Upvote" button made
               every tool/app card show two upvote controls; it stays only on
               model cards, which have no .x-vote box. */
            paintVote(c.querySelector(".x-vote"));
          });
        }
        if ($("#tool-grid")) addVotes("#tool-grid", "tool", lim(TOOLS, "#tool-grid").map(function (t) { return t[0]; }));
        if ($("#tool-chips")) applyTools();
        if ($("#tool-q")) $("#tool-q").addEventListener("input", applyTools);

        /* free alternatives: each paid tool and its free options, from the Sheet Swaps tab.
           Own page (alternatives.html) — clean collapsed view: names first, details open on click. */
        var ALT_CAT = { "Claude Code": "Coding", "Cursor": "Coding", "GitHub Copilot": "Coding", "ElevenLabs": "Voice", "Speechify": "Voice", "Gamma": "Slides", "Granola": "Meeting notes", "Higgsfield": "Images / Video", "Midjourney": "Images / Video", "Skylight Calendar": "Calendar" };
        var ALT_CAT_ICON = { "Coding": "logos/gh-cline.webp", "Voice": "logos/gh-resemble-ai.webp", "Slides": "logos/gh-slidevjs.webp", "Meeting notes": "logos/gh-openwhispr.webp", "Images / Video": "logos/gh-comfy-org.webp", "Calendar": "logos/gh-magicmirrororg.webp" };
        var ALT_CATS = ["Coding", "Voice", "Slides", "Meeting notes", "Images / Video", "Calendar"];
        var swapCur = "all";
        function fmtStars(n) { var v = parseFloat(n); if (isNaN(v) || v <= 0) return ""; if (v >= 1000) { var k = v / 1000; return (k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, "")) + "k"; } return String(Math.round(v)); }
        function swapCard(a, i) {
          var body = a.tagline || a.description;
          var meta = "";
          if (a.bestFor) meta += "<dt>Best for</dt><dd>" + esc(a.bestFor) + "</dd>";
          if (a.runsOn) meta += "<dt>Runs on</dt><dd>" + esc(a.runsOn) + "</dd>";
          if (a.freeLimit) meta += "<dt>Free limit</dt><dd>" + esc(a.freeLimit) + "</dd>";
          if (a.license) meta += "<dt>License</dt><dd>" + esc(a.license) + "</dd>";
          if (a.stars) meta += "<dt>GitHub</dt><dd>" + esc(fmtStars(a.stars)) + " stars" + (a.lastRelease ? " · " + esc(a.lastRelease) : "") + "</dd>";
          else if (a.lastRelease) meta += "<dt>Last release</dt><dd>" + esc(a.lastRelease) + "</dd>";
          var links = "";
          if (a.site) links += '<a class="x-open" href="' + esc(a.site) + '" target="_blank" rel="noopener">Open site ↗</a>';
          if (a.repo) links += '<a class="x-open" href="' + esc(a.repo) + '" target="_blank" rel="noopener">Open repo ↗</a>';
          var install = "";
          if (a.install) install = '<div class="x-install"><pre id="sw' + i + '">' + esc(a.install) + '</pre><button class="x-copy" type="button" data-copy="sw' + i + '">Copy install</button></div>';
          var extra = "";
          if (a.tagline && a.description) extra += '<details><summary>Full write-up</summary><p>' + esc(a.description) + '</p></details>';
          if (a.skipIf) extra += '<p class="x-skip"><b>Skip it if:</b> ' + esc(a.skipIf) + '</p>';
          return '<details class="x-card x-alt" data-q="' + esc((a.name + " " + (a.tagline || "") + " " + (a.description || "") + " " + (a.category || "")).toLowerCase()) + '">' +
            '<summary class="x-alt-sum">' + logo(a.name, a.name.replace(/[^A-Z]/g, "").slice(0, 2) || a.name[0], a.logo) +
            "<div><h3>" + esc(a.name) + '</h3><p class="x-co">' + esc(a.category || "Free alternative") + "</p></div>" +
            '<span class="x-badge x-badge--free">' + (a.license ? "Open source" : "Free") + "</span></summary>" +
            '<div class="x-alt-body">' +
            (body ? "<p>" + esc(body) + "</p>" : "") +
            (meta ? '<dl class="x-meta">' + meta + "</dl>" : "") + install + extra + links + saveBtn("alt", a.name) + "</div></details>";
        }
        function swapGroup(g, gi) {
          var yr = (g.price.split("·")[1] || "").trim();
          var head = '<div class="x-swap-head"><div class="x-top">' + logo(g.paid, g.paid.replace(/[^A-Z]/g, "").slice(0, 2) || g.paid[0], g.logo) +
            "<div><h3>" + esc(g.paid) + '</h3><p class="x-co">' + esc([g.price, g.plan, g.checked ? "Price checked " + g.checked : ""].filter(function (x) { return x; }).join(" · ")) + "</p></div>" +
            (yr ? '<span class="x-save">You save ' + esc(yr) + "</span>" : "") + "</div>" +
            (g.shortAnswer ? '<p class="x-swap-short">' + esc(g.shortAnswer).replace(/\n/g, "<br>") + "</p>" : "") + "</div>";
          return '<section class="x-swap-group" data-paid="' + esc(g.paid) + '" data-cat="' + esc(ALT_CAT[g.paid] || "") + '" data-q="' + esc(g.paid.toLowerCase()) + '">' + head +
            '<div class="x-grid">' + g.alts.map(function (a, j) { return swapCard(a, gi * 100 + j); }).join("") + "</div></section>";
        }
        if ($("#alt-list")) {
          $("#alt-list").innerHTML = SWAPS.map(swapGroup).join("");
          var swapTotal = SWAPS.reduce(function (n, g) { return n + g.alts.length; }, 0);
          var hn = $("#alt-hn"); if (hn) hn.textContent = swapTotal;
          if ($("#alt-chips")) {
            $("#alt-chips").innerHTML = ['<button type="button" data-f="all" aria-pressed="true">All</button>'].concat(ALT_CATS.map(function (c) { return '<button type="button" data-f="' + esc(c) + '" aria-pressed="false">' + (ALT_CAT_ICON[c] ? '<img src="' + ALT_CAT_ICON[c] + '" alt="">' : "") + esc(c) + "</button>"; })).join("");
            $("#alt-chips").addEventListener("click", function (e) {
              var b = e.target.closest("button"); if (!b) return;
              swapCur = b.dataset.f; $$("#alt-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); applySwaps();
            });
          }
          function applySwaps() {
            var q = $("#alt-q") ? $("#alt-q").value.trim().toLowerCase() : "", n = 0;
            $$("#alt-list .x-swap-group").forEach(function (sec) {
              var groupOk = swapCur === "all" || sec.dataset.cat === swapCur, any = false;
              $$(".x-card", sec).forEach(function (c) {
                var ok = groupOk && (!q || sec.dataset.q.indexOf(q) > -1 || c.dataset.q.indexOf(q) > -1);
                c.hidden = !ok; if (ok) { n++; any = true; c.classList.add("is-in"); }
              });
              sec.hidden = !any;
            });
            var empty = $("#alt-empty"); if (empty) empty.hidden = n > 0;
            var cnt = $("#alt-count"); if (cnt) cnt.textContent = n === swapTotal ? swapTotal + " free alternatives" : n + " of " + swapTotal + " free alternatives match";
          }
          if ($("#alt-q")) $("#alt-q").addEventListener("input", applySwaps);
          applySwaps();
          /* copy install command — same pattern as the prompt vault copy */
          $("#alt-list").addEventListener("click", function (e) {
            var b = e.target.closest("[data-copy]"); if (!b) return;
            var txt = d.getElementById(b.dataset.copy).textContent;
            function done() { b.textContent = "Copied ✓"; b.classList.add("is-done"); setTimeout(function () { b.textContent = "Copy install"; b.classList.remove("is-done"); }, 1800); }
            function fallback() { var ta = d.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; d.body.appendChild(ta); ta.select(); try { d.execCommand("copy"); } catch (x) {} d.body.removeChild(ta); done(); }
            if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
          });
        }
        if ($("#new-grid")) addVotes("#new-grid", "new", lim(APPS, "#new-grid").map(function (a) { return a[0]; }));
        d.addEventListener("click", function (e) {
          var box = e.target.closest(".x-vote"); if (!box) return;
          var id = box.dataset.vid, st = e.target.closest(".x-star");
          if (e.target.closest(".x-up")) {
            var delta = VS.v[id] ? -1 : 1;
            if (delta < 0) delete VS.v[id]; else VS.v[id] = 1;
            if (G) { var gu = G[id] = gs(id); gu.u = Math.max(0, gu.u + delta); }
            sbPost("/rest/v1/rpc/upvote", { p_item: id, p_delta: delta });
          } else if (st) {
            var nw = +st.dataset.n, od = VS.r[id] || 0;
            if (nw === od) return;
            VS.r[id] = nw;
            if (G) { var gr = G[id] = gs(id); gr.s += nw - od; if (!od) gr.c += 1; }
            sbPost("/rest/v1/rpc/rate", { p_item: id, p_new: nw, p_old: od });
          } else return;
          vsave(); paintId(id);
        });
        /* Vote totals load async: a sort picked before they arrive ("Most
           upvoted") sorted on local-only counts and looked broken. Re-sort
           the moment totals land, and retry once if the fetch fails so a
           hiccup can't leave totals unloaded forever. */
        var _votesTries = 0;
        function loadVotes() {
          if (!SB) return;
          try {
            fetch(SB_URL + "/rest/v1/item_stats?select=item_id,upvotes,rating_sum,rating_count", { headers: sbHeaders() })
              .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
              .then(function (rows) {
                if (!Array.isArray(rows)) return;
                var m = {};
                rows.forEach(function (x) { if (x && x.item_id != null) m[x.item_id] = { u: +x.upvotes || 0, s: +x.rating_sum || 0, c: +x.rating_count || 0 }; });
                G = m;
                $$(".x-vote").forEach(paintVote);
                if ($("#tool-grid")) applyTools();
                var ns = $("#new-sort");
                if (ns && ns.value !== "default") sortGrid("#new-grid", ns.value);
              })
              .catch(function () { if (++_votesTries < 2) setTimeout(loadVotes, 4000); });
          } catch (e) {}
        }
        loadVotes();
        d.addEventListener("keydown", function (e) {
          var st = e.target.closest && e.target.closest(".x-star"); if (!st || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
          var nx = e.key === "ArrowRight" ? st.nextElementSibling : st.previousElementSibling;
          if (nx) { e.preventDefault(); nx.focus(); }
        });
        function tierRank(c) { var b = c.querySelector(".x-badge"); var t = b ? b.textContent.trim().toLowerCase() : ""; return t === "free" ? 0 : t === "freemium" ? 1 : 2; }
        function sortGrid(sel, mode) {
          var g = $(sel), empty = g.querySelector(".x-empty"), cards = $$(sel + " .x-card");
          cards.sort(function (a, b) {
            var va = upCount(a.dataset.vid), vb = upCount(b.dataset.vid), ra = avgRating(a.dataset.vid), rb = avgRating(b.dataset.vid);
            var k = mode === "votes" ? (vb - va) || (rb - ra) : mode === "rating" ? (rb - ra) || (vb - va) : mode === "cheap" ? (tierRank(a) - tierRank(b)) : 0;
            return k || a.dataset.i - b.dataset.i;
          });
          cards.forEach(function (c) { g.appendChild(c); }); g.appendChild(empty);
        }
        if ($("#tool-sort")) $("#tool-sort").addEventListener("change", function () { applyTools(); });
        if ($("#new-sort")) $("#new-sort").addEventListener("change", function () { sortGrid("#new-grid", this.value); });

        /* benchmarks: Chart.js, built when first seen */
        var built = {};
        if ($("#bench-tabs")) $("#bench-tabs").innerHTML = BENCH.map(function (b, i) { return '<button type="button" role="tab" id="t-' + b.id + '" aria-controls="p-' + b.id + '" aria-selected="' + (i === 0) + '">' + esc(b.label) + "</button>"; }).join("");
        if ($("#bench-panels")) $("#bench-panels").innerHTML = BENCH.map(function (b, i) {
          return '<div class="x-panel" role="tabpanel" id="p-' + b.id + '" aria-labelledby="t-' + b.id + '"' + (i ? " hidden" : "") + '><div class="x-panel__meta"><span>' + esc(b.meta) + "</span><span>Last updated: 26 Nov 2026</span></div>" +
            '<div class="' + (b.charts.length > 1 ? "x-mini" : "") + '">' + b.charts.map(function (c, j) {
              var top = c.rows[0];
              return '<figure class="chart"><figcaption class="chart__cap">' + esc(c.title) + "<small>" + (b.charts.length > 1 ? esc(c.unit ? "Score, %" : "Elo rating") : esc(b.label)) + '</small></figcaption><div class="chart__canvas' + (c.tall ? " chart__canvas--tall" : "") + '"><canvas id="c-' + b.id + j + '" role="img" aria-label="' + esc(c.title + ": " + top[0] + " " + top[1] + c.unit) + '"></canvas></div></figure>';
            }).join("") + "</div></div>";
        }).join("");
        function build(id) {
          if (built[id]) return; built[id] = 1;
          var b = BENCH.filter(function (x) { return x.id === id; })[0];
          b.charts.forEach(function (c, j) {
            new Chart(d.getElementById("c-" + id + j), {
              type: "bar",
              data: { labels: c.rows.map(function (r) { return r[0]; }), datasets: [{ label: c.title, data: c.rows.map(function (r) { return r[1]; }), backgroundColor: c.rows.map(function (r, i) { return i === 0 ? "var(--chart-ink)" : "var(--chart-muted)"; }) }] },
              options: {
                indexAxis: "y",
                scales: { x: Object.assign({ ticks: { callback: function (v) { return v + c.unit; } } }, c.min ? { min: c.min } : {}) },
                plugins: { legend: { display: false }, datalabels: Object.assign({}, Hark.labels.values, { formatter: function (v) { return v + c.unit; } }), tooltip: { callbacks: { label: function (x) { return " " + x.raw + c.unit; } } } }
              }
            });
          });
        }
        if ($("#bench-tabs")) $("#bench-tabs").addEventListener("click", function (e) {
          var t = e.target.closest("button"); if (!t) return;
          $$("#bench-tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === t); });
          $$("#bench-panels .x-panel").forEach(function (p) { p.hidden = p.id !== t.getAttribute("aria-controls"); });
          build(t.id.slice(2));
        });
        if ($("#bench-panels")) {
          if ("IntersectionObserver" in window) {
            var bo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { build(BENCH[0].id); bo.disconnect(); } }, { threshold: 0.2 });
            bo.observe($("#bench-panels"));
          } else build(BENCH[0].id);
        }

        function renderPicks() { if ($("#picks")) $("#picks").innerHTML = persList(PICKS, "pick").map(function (p) { return '<li class="x-rv"><span>' + esc(p[0]) + " →</span><b>" + esc(p[1]) + "</b></li>"; }).join(""); } renderPicks();

        /* offers: live, title, who, summary, steps.
           ENDED offers go last (LIVE first, Sheet order kept inside each group);
           data-o keeps the ORIGINAL index so countdowns (OFFER_TIME) still match. */
        /* countdowns, by offer index: deadline is the end of that day in IST (+05:30) */
        /* Phase 1 — offers render as a function so it can re-run when prefs
           arrive (country ordering); region badge on non-Global offers. */
        /* Phase 2 — claimCur lives here (before the first renderOfferGrid
           call) so the filter never sees it undefined. */
        var claimCur = "all";
        /* Effective live state: Sheet live AND not past its OFFER_TIME end
           (auto-END — the Sheet marks it 0 on the next daily run). */
        function offerLive(o, i) { var t = OFFER_TIME[i]; return !!o[0] && !(t && t.end && Date.parse(t.end) <= Date.now()); }
        function claimBtn(name, hidden) { return '<button type="button" class="x-claim" data-claim-id="' + esc(radarSlug(name)) + '" data-claim-name="' + esc(name) + '" aria-pressed="false"' + (hidden ? " hidden" : "") + '>Claim</button>'; }
        function renderOfferGrid() {
          var grid = $("#offer-grid"); if (!grid) return;
          var _off = OFFERS.map(function (o, i) { return { o: o, i: i }; });
          var _pc = (window.__radarPrefs && window.__radarPrefs.country) || "";
          var _pw = window.__radarPrefs ? persWords(window.__radarPrefs) : [];
          _off.sort(function (a, b) {
            var live = (offerLive(b.o, b.i) ? 1 : 0) - (offerLive(a.o, a.i) ? 1 : 0);
            if (live) return live;
            var rg = _pc ? ((((b.o[6] || "Global") === _pc) ? 1 : 0) - (((a.o[6] || "Global") === _pc) ? 1 : 0)) : 0;
            if (rg) return rg;
            var ra = persHits(a.o[1] + " " + a.o[2] + " " + a.o[3], _pw), rb = persHits(b.o[1] + " " + b.o[2] + " " + b.o[3], _pw);
            if (ra !== rb) return rb - ra;
            return a.i - b.i;
          });
          grid.innerHTML = lim(_off, "#offer-grid").map(function (x) {
            var o = x.o, i = x.i;
            var _ot = OFFER_TIME[i] || {};
            var _live = offerLive(o, i);
            /* No Claim on ended offers, and none before an offer opens
               (ChatGPT Academic showed "Opens in 10h" while claimable). */
            var _notOpen = !!(_ot.opens && Date.parse(_ot.opens) > Date.now());
            return '<article class="x-card x-offer x-rv' + (_live ? "" : " is-ended") + (_notOpen ? " is-not-open" : "") + '" data-o="' + i + '"><div class="x-top"><div><h3>' + esc(o[1]) + '</h3><p class="x-co">' + esc(o[2]) + '</p></div><span class="x-state' + (_live ? "" : " x-state--ended") + '"><span class="x-pulse"></span>' + (_live ? "LIVE" : "ENDED") + "</span>" + (o[6] && o[6] !== "Global" ? '<span class="x-badge">' + esc(o[6]) + " only</span>" : "") + "</div>" +
              (OFFER_TIME[i] ? '<p><span class="x-cd"></span></p>' : "") + "<p>" + esc(o[3]) + "</p>" +
              (o[4].length ? "<details><summary>How to claim</summary><ol>" + o[4].map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" + (o[5] ? '<a class="link" href="https://' + o[5] + '" target="_blank" rel="noopener">' + o[5] + "</a>" : "") + "</details>" : "") + saveBtn("offer", o[1]) + claimBtn(o[1], !_live || _notOpen) + "</article>";
          }).join("");
          applyOfferFilter();
        }
        renderOfferGrid();
        function left(ms) { var m = Math.floor(ms / 60000), dd = Math.floor(ms / 864e5); return ms < 864e5 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : dd + (dd === 1 ? " day" : " days"); }
        function tickOffers() {
          if (!$("#offer-grid")) return; /* pages without an offer grid (e.g. preferences) must not run this — __radarTickOffers is called from the claims IIFE on every page */
          var now = Date.now(), soon = null;
          Object.keys(OFFER_TIME).forEach(function (k) {
            var t = OFFER_TIME[k], card = $('#offer-grid [data-o="' + k + '"]'); if (!card) return;
            var b = card.querySelector(".x-cd"), cls = "", txt, ms;
            var cb = card.querySelector(".x-claim");
            if (t.opens) { ms = Date.parse(t.opens) - now; if (ms > 0) txt = "Opens in " + left(ms); else { txt = "Open now"; cls = "open"; } card.classList.toggle("is-not-open", ms > 0); if (cb) cb.hidden = ms > 0; }
            else {
              ms = Date.parse(t.end) - now; var ended = ms <= 0, st = card.querySelector(".x-state");
              card.classList.toggle("is-ended", ended); st.classList.toggle("x-state--ended", ended); st.lastChild.textContent = ended ? "ENDED" : "LIVE";
              if (cb) cb.hidden = ended;
              if (ended) { txt = "Ended"; cls = "ended"; }
              else { txt = left(ms) + " left"; cls = ms < 7 * 864e5 ? "urgent" : ms < 30 * 864e5 ? "amber" : ""; if (!soon || ms < soon.ms) soon = { ms: ms, name: OFFERS[k][1], cls: cls, txt: txt }; }
            }
            b.className = "x-cd" + (cls ? " x-cd--" + cls : ""); b.textContent = txt;
          });
          var s = $("#offer-soon"); s.hidden = !soon;
          if (soon) s.innerHTML = "<span>Ending soonest:</span> <b>" + esc(soon.name) + '</b> <span aria-hidden="true">·</span> <span class="x-cd' + (soon.cls ? " x-cd--" + soon.cls : "") + '">' + soon.txt + "</span>";
          /* Phase 2 — expiry alert (#offer-alert, home only): the soonest
             LIVE offer ending within 48h. Saved + unclaimed first, then
             unclaimed, then saved, then claimed. */
          var alertEl = $("#offer-alert");
          if (alertEl) {
            var best = null;
            OFFERS.forEach(function (o, i) {
              if (!o[0]) return;
              var t = OFFER_TIME[i]; if (!t || !t.end) return;
              /* Dedupe: #offer-soon already names the soonest-ending offer;
                 the alert names the next one instead of repeating it. */
              if (soon && o[1] === soon.name) return;
              var ms = Date.parse(t.end) - now; if (ms <= 0 || ms > 48 * 864e5) return;
              var oid = radarSlug(o[1]);
              var sv = !!(window.__radarSaves && window.__radarSaves.isSaved("offer", oid));
              var cl = !!(window.__radarClaims && window.__radarClaims.isClaimed(oid));
              var pri = sv && !cl ? 0 : !cl ? 1 : sv ? 2 : 3;
              if (!best || pri < best.pri || (pri === best.pri && ms < best.ms)) best = { ms: ms, name: o[1], pri: pri, sv: sv, cl: cl };
            });
            alertEl.hidden = !best;
            if (best) alertEl.innerHTML = "<span>Ending soon:</span> <b>" + esc(best.name) + '</b> <span aria-hidden="true">·</span> <span class="x-cd x-cd--urgent">' + left(best.ms) + " left</span>" + (best.sv ? " <span>· Saved</span>" : "") + (best.cl ? " <span>· Claimed ✓</span>" : "");
          }
        }
        if ($("#offer-grid")) { tickOffers(); setInterval(tickOffers, 60000); }
        window.__radarTickOffers = tickOffers;

        /* Phase 2 — offers tracker filter (offers page only): All / To claim /
           Claimed. Claimed state comes from the card's data-claimed, painted
           by __radarClaims; re-applied after every grid render and claim. */
        function applyOfferFilter() {
          var chips = $("#offer-chips"); if (!chips) return;
          var n = 0;
          $$("#offer-grid .x-offer").forEach(function (c) {
            var claimed = c.dataset.claimed === "1";
            /* Ended / not-yet-open offers are not claimable, so they never appear under "To claim". */
            var ended = c.classList.contains("is-ended") || c.classList.contains("is-not-open");
            var ok = claimCur === "all" || (claimCur === "claimed" ? claimed : (!claimed && !ended));
            c.hidden = !ok; if (ok) n++;
          });
          var empty = $("#offer-empty");
          if (empty) {
            var u = null;
            try { u = window.__radarAuth && window.__radarAuth.getUser ? window.__radarAuth.getUser() : null; } catch (e) {}
            empty.hidden = n > 0;
            empty.textContent = claimCur === "claimed" ? (!u ? "Sign in to see your claimed offers." : "No claimed offers yet — tap Claim on any offer you took.") : "Nothing left to claim.";
          }
        }
        window.__radarOfferFilter = applyOfferFilter;
        if ($("#offer-chips")) $("#offer-chips").addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          claimCur = b.dataset.f || "all";
          $$("#offer-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
          applyOfferFilter();
        });

        /* dynamic heading numbers — filled from the live data, never hardcoded.
           Spans are empty in the HTML on purpose (no dummy numbers); the counts
           below always match the Sheet data, so headings can never go stale. */
        (function () {
          function setN(id, n) { var el = $(id); if (el) el.textContent = n; }
          setN("#model-hn", MODELS.length);
          setN("#tool-hn", TOOLS.length);
          setN("#new-hn", APPS.length);
          setN("#log-hn", LOG.length);
          var live = OFFERS.filter(function (o) { return o[0]; }).length;
          setN("#offer-live-n", live);
          setN("#offer-ended-n", OFFERS.length - live);
          setN("#see-models-n", MODELS.length);
          setN("#see-tools-n", TOOLS.length);
          setN("#see-offers-n", OFFERS.length);
          /* hero stats — computed from the live data, never hardcoded.
             Runs before the count-up below, so the animation targets the true values. */
          var st = function (id, v) { var el = $(id); if (el) el.setAttribute("data-count", v); };
          st("#stat-releases", LOG.length);
          st("#stat-frontier", LOG.filter(function (l) { return (l[4] || "").indexOf("frontier") > -1; }).length);
          var top = 0;
          MODELS.forEach(function (m) {
            (m[4] || []).forEach(function (s) {
              if ((s[1] || "").indexOf("AA Index") > -1) { var v = parseFloat(s[0]); if (!isNaN(v) && v > top) top = v; }
            });
          });
          st("#stat-topindex", top);
        })();

        if ($("#tricks")) $("#tricks").innerHTML = TRICKS.map(function (t, i) { return '<div class="x-card x-rv"><div class="x-top"><span class="x-num">0' + (i + 1) + "</span><div><h3>" + esc(t[0]) + "</h3></div></div><p>" + esc(t[1]) + "</p></div>"; }).join("");

        /* prompt library: category, title, best tool, prompt */
        var pcur = "All", pOpen = false, PSHOW = 6;
        if ($("#prompt-chips")) $("#prompt-chips").innerHTML = PCATS.map(function (c) { return '<button type="button" data-f="' + c + '" aria-pressed="' + (c === "All") + '">' + c + "</button>"; }).join("");
        if ($("#prompt-grid")) $("#prompt-grid").innerHTML = PROMPTS.map(function (p, i) {
          return '<article class="x-card x-prompt x-rv" data-c="' + p[0] + '" data-q="' + esc(p.join(" ").toLowerCase()) + '"><div class="x-tags"><p class="x-tagline">' + p[0] + '</p><span class="x-badge">Best in ' + esc(p[2]) + "</span></div><h3>" + esc(p[1]) +
            "</h3><blockquote id=\"pr" + i + '">' + esc(p[3]) + '</blockquote><button class="x-copy" type="button" data-copy="pr' + i + '">Copy prompt</button></article>';
        }).join("") + '<p class="x-empty" hidden>No prompts match. Try another category.</p>';
        function applyPrompts() {
          var q = $("#pq").value.trim().toLowerCase(), m = 0, cards = $$("#prompt-grid .x-card");
          cards.forEach(function (c) {
            var ok = (pcur === "All" || c.dataset.c === pcur) && (!q || c.dataset.q.indexOf(q) > -1);
            if (ok) m++;
            c.hidden = !ok || (!pOpen && m > PSHOW);
            if (!c.hidden) c.classList.add("is-in");
          });
          $("#prompt-grid .x-empty").hidden = m > 0;
          $("#prompt-count").textContent = m === cards.length ? m + " prompts" : m + " of " + cards.length + " prompts match";
          var more = $("#prompt-more"); more.parentNode.hidden = m <= PSHOW;
          more.textContent = pOpen ? "Show fewer" : "Show more (" + (m - PSHOW) + ")"; more.setAttribute("aria-expanded", pOpen);
        }
        if ($("#prompt-chips")) $("#prompt-chips").addEventListener("click", function (e) {
          var b = e.target.closest("button"); if (!b) return;
          pcur = b.dataset.f; $$("#prompt-chips button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); applyPrompts();
        });
        if ($("#pq")) $("#pq").addEventListener("input", applyPrompts);
        if ($("#prompt-more")) $("#prompt-more").addEventListener("click", function () { pOpen = !pOpen; applyPrompts(); if (!pOpen) $("#prompts").scrollIntoView({ block: "start" }); });
        if ($("#prompt-grid")) applyPrompts();
        if ($("#prompt-grid")) $("#prompt-grid").addEventListener("click", function (e) {
          var b = e.target.closest("[data-copy]"); if (!b) return;
          var txt = d.getElementById(b.dataset.copy).textContent;
          function done() { b.textContent = "Copied ✓"; b.classList.add("is-done"); setTimeout(function () { b.textContent = "Copy prompt"; b.classList.remove("is-done"); }, 1800); }
          function fallback() { var ta = d.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; d.body.appendChild(ta); ta.select(); try { d.execCommand("copy"); } catch (x) {} d.body.removeChild(ta); done(); }
          if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
        });

        /* AdSense: on the home page the cookie-consent flow calls loadAds(); elsewhere load immediately */
        if (!$("#consent")) loadAds();

        /* suggest a tool */
        if ($("#suggest-form")) {
          var sf = $("#suggest-form"), why = $("#s-why"), msg = $("#s-msg"), sbtn = $("#s-submit");
          function count() { $("#s-why-hint").textContent = why.value.length + " / 300"; }
          why.addEventListener("input", count);
          function fieldErr(el, text) {
            d.getElementById(el.id + "-err").textContent = text;
            if (text) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
            return !text;
          }
          function normUrl(v) {
            v = v.trim(); if (v && !/^[a-z][a-z0-9+.-]*:/i.test(v)) v = "https://" + v;
            try { var u = new URL(v); return /^https?:$/.test(u.protocol) && u.hostname.indexOf(".") > 0 ? u.href : ""; } catch (e) { return ""; }
          }
          function validate() {
            var ok = true, nm = $("#s-name"), url = $("#s-url"), em = $("#s-email");
            ok = fieldErr(nm, nm.value.trim() ? "" : "Enter the tool's name.") && ok;
            ok = fieldErr(url, !url.value.trim() ? "Enter the website link." : normUrl(url.value) ? "" : "Enter a valid link, like https://example.com.") && ok;
            ok = fieldErr(why, !why.value.trim() ? "Tell us why it's good." : why.value.length > 300 ? "Keep it to 300 characters or fewer." : "") && ok;
            ok = fieldErr(em, em.value.trim() && !em.checkValidity() ? "Enter a valid email, or leave it empty." : "") && ok;
            return ok;
          }
          sf.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid") && d.getElementById(e.target.id + "-err")) fieldErr(e.target, ""); });
          function say(kind, text) { msg.className = "x-msg x-msg--" + kind; msg.textContent = text; }
          sf.addEventListener("submit", function (e) {
            e.preventDefault(); msg.className = ""; msg.textContent = "";
            if (!validate()) { var bad = sf.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
            var data = { name: $("#s-name").value.trim(), url: normUrl($("#s-url").value), category: $("#s-cat").value, why: why.value.trim(), email: $("#s-email").value.trim(), _subject: $("#s-subject").value, _gotcha: $("#s-gotcha").value };
            function thanks() { say("ok", "Thanks! We'll review it soon."); sf.reset(); count(); }
            if (data._gotcha) { thanks(); return; } /* honeypot filled: a bot, so send nothing */
            if (data.email) data._replyto = data.email;
            if (CONFIG.FORM_ENDPOINT) {
              sbtn.disabled = true; sbtn.textContent = "Sending…";
              fetch(CONFIG.FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
                .then(function (r) { if (!r.ok) throw new Error(r.status); thanks(); })
                .catch(function () { say("err", "Sorry, that didn't send. Please try again, or email " + CONFIG.SUGGEST_EMAIL + "."); })
                .then(function () { sbtn.disabled = false; sbtn.textContent = "Submit"; });
            } else {
              var body = "Tool name: " + data.name + "\nWebsite: " + data.url + "\nCategory: " + data.category + "\nWhy it's good: " + data.why + "\nEmail: " + (data.email || "not given");
              try { location.href = "mailto:" + CONFIG.SUGGEST_EMAIL + "?subject=" + encodeURIComponent("AI Radar tool suggestion: " + data.name) + "&body=" + encodeURIComponent(body); } catch (x) {}
              thanks();
            }
          });
        }

        /* SEO: absolute canonical, og:url and images from CONFIG.SITE_URL */
        if (CONFIG.SITE_URL) {
          var base = String(CONFIG.SITE_URL).replace(/\/+$/, ""), home = base + "/", img = base + "/hero-ai.webp";
          var setMeta = function (sel, v) { var m = d.querySelector(sel); if (m) m.setAttribute("content", v); };
          var here = base + (location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/");
          $("#x-canonical").setAttribute("href", here);
          setMeta('meta[property="og:url"]', here); setMeta('meta[property="og:image"]', img); setMeta('meta[name="twitter:image"]', img);
          try { var ld = $("#x-ld"), lj = JSON.parse(ld.textContent); lj.url = home; ld.textContent = JSON.stringify(lj); } catch (e) {}
        }

        /* linkable legal sections: open a targeted <details>, then scroll to it */
        function goHash(smooth) {
          var h = location.hash.slice(1); if (!h) return;
          var el = d.getElementById(decodeURIComponent(h)); if (!el) return;
          var det = el.tagName === "DETAILS" ? el : el.closest("details");
          if (det && !det.open) det.open = true;
          requestAnimationFrame(function () { el.scrollIntoView({ behavior: smooth && !RM ? "smooth" : "auto", block: "start" }); });
        }
        addEventListener("hashchange", function () { goHash(true); });
        d.addEventListener("click", function (e) {
          var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
          var h = a.getAttribute("href").slice(1), el = h && d.getElementById(h); if (!el) return;
          if (el.tagName === "DETAILS" || el.closest("details")) { e.preventDefault(); if (location.hash !== "#" + h) history.pushState(null, "", "#" + h); goHash(true); }
        });
        if (location.hash) { goHash(false); addEventListener("load", function () { goHash(false); }); }

        /* tap glow */
        d.addEventListener("pointerdown", function (e) {
          var c = e.target.closest(".x-card"); if (!c) return;
          var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
          c.classList.add("is-tap"); setTimeout(function () { c.classList.remove("is-tap"); }, 450);
        });

        /* scroll reveal */
        var rv = $$(".x-rv");
        if (RM || !("IntersectionObserver" in window)) rv.forEach(function (el) { el.classList.add("is-in"); });
        else {
          var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
          rv.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 60 + "ms"; io.observe(el); });
          /* E2E test 2026-11-28 found the real personalisation bug: cards added
             AFTER this block runs (For You picks, quiz CTA, My Saved rows,
             Updates feed) were never observed, so they sat at opacity 0
             forever — the section showed but the cards were invisible. Watch
             for new .x-rv nodes and observe them too. */
          if ("MutationObserver" in window) {
            var mo = new MutationObserver(function (muts) {
              muts.forEach(function (m) {
                Array.prototype.forEach.call(m.addedNodes || [], function (n) {
                  if (!n || n.nodeType !== 1) return;
                  var fresh = [];
                  if (n.classList && n.classList.contains("x-rv")) fresh.push(n);
                  if (n.querySelectorAll) Array.prototype.forEach.call(n.querySelectorAll(".x-rv"), function (el) { fresh.push(el); });
                  fresh.forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 60 + "ms"; io.observe(el); });
                });
              });
            });
            mo.observe(document.body, { childList: true, subtree: true });
          }
        }

        /* count-up */
        if (!RM) $$("[data-count]").forEach(function (el) {
          var to = +el.dataset.count, dec = +(el.dataset.dec || 0), t0 = null;
          el.textContent = (0).toFixed(dec);
          setTimeout(function () { requestAnimationFrame(function step(t) { t0 = t0 || t; var k = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); }); }, 500);
        });

        /* back to top button (nav highlight is static per page: the current page's link carries .is-on in the HTML) */
        var topBtn = $("#to-top");
        function onScroll() { if (topBtn) topBtn.classList.toggle("is-on", scrollY > innerHeight); }
        addEventListener("scroll", onScroll, { passive: true }); onScroll();

        /* "Last updated" stamps are automatic: the site refreshes from the Sheet
           every day, so stamp the render date (IST) over any hardcoded date.
           Placed before the particle field so a canvas failure can't skip it.
           The hardcoded strings stay as the no-JS fallback. */
        try {
          var _d = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
          var _m = new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", month: "short", year: "numeric" });
          var _re = /(Last updated:|Data as of) \d{1,2} [A-Z][a-z]{2} \d{4}/g;
          var _w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), _n, _nodes = [];
          while ((_n = _w.nextNode())) _nodes.push(_n);
          /* "Checked Nov 2026" has no day number, so it needs its own
             month-year stamp alongside the day stamps above. */
          _nodes.forEach(function (t) { var v = t.nodeValue.replace(_re, "$1 " + _d).replace(/Checked [A-Z][a-z]{2} \d{4}/g, "Checked " + _m); if (v !== t.nodeValue) t.nodeValue = v; });
        } catch (e) { /* keep the hardcoded fallback stamps */ }

        /* Phase 1 — personalisation: For You strip + home section order + offers
           re-render (country). Runs once at init and again whenever prefs publish
           (quiz finish / returning-user prefs load). */
        function applyPersonal() {
          var p = window.__radarPrefs;
          if (!p) return;
          /* Stability (user, 2026-11-28): the arrangement only changes when
             the prefs change. Same prefs = the same home on every load — no
             re-shuffling. When the key is unchanged, skip the rebuild and the
             grid re-renders; the offers countdowns and the save/vote/claim/
             follow paints still refresh below. */
          /* follows are part of the arrangement: a follow (or unfollow) is
             a preference change, so the home re-personalises when it changes. */
          var key = persKey(p) + "||" + persFollows().map(function (f) { return f.type + ":" + f.id; }).sort().join(",");
          var changed = key !== _persKey;
          _persKey = key;
          if (!changed) {
            if (typeof renderOfferGrid === "function" && $("#offer-grid")) { renderOfferGrid(); tickOffers(); }
            if (window.__radarSaves) window.__radarSaves.refresh();
            if (window.__radarVotes) window.__radarVotes.refresh();
            if (window.__radarClaims) window.__radarClaims.refresh();
            if (window.__radarFollows) window.__radarFollows.refresh();
            return;
          }
          /* Prefs changed (or first run with prefs): re-render the home grids
             from the relevance-sorted source, so the top-N previews show the
             user's items — not just the Sheet's first N. Tools get their vote
             boxes back via addVotes, then applyTools restores the filter state
             (default sort keeps the relevance order via dataset.i). */
          if (_isHome) {
            renderModels();
            renderToolsGrid();
            addVotes("#tool-grid", "tool", lim(persList(TOOLS, "tool"), "#tool-grid").map(function (t) { return t[0]; }));
            applyTools();
            renderLogList();
            renderPicks();
          }
          /* For You strip (home only) */
          var fy = $("#foryou"), fyg = $("#foryou-grid");
          if (fy && fyg) {
            var cards = [];
            /* v-next (2026-12-04): ranked, deduped For You feed.
               Every candidate gets a score from (1) which interest it serves,
               (2) keyword hits on the user's use case, (3) recency (new
               launches, new models, offers ending soon / just opened),
               (4) the user's own follows and votes, and (5) quality (AA Index).
               Slots are filled round-robin across the picked interests so one
               interest never crowds out the rest, and an item is shown once
               even when it fits two interests. Each card says why it is here. */
            function fyCard(c) {
              var ext = /^https?:/.test(c.link);
              return '<article class="x-card x-rv x-fy" data-fy-kind="' + esc(c.kind) + '"><div class="x-fy__meta"><span class="x-fy__kind">' + esc(c.kindLabel) + "</span>" +
                (c.badge ? '<span class="x-fy__badge">' + esc(c.badge) + "</span>" : "") + "</div>" +
                '<div class="x-top"><div><h3>' + esc(c.name) + '</h3><p class="x-co">' + esc(c.sub) + "</p></div></div>" + (c.desc ? "<p>" + esc(c.desc) + "</p>" : "") +
                (c.why ? '<p class="x-why"><span aria-hidden="true">✦</span> ' + esc(c.why) + "</p>" : "") +
                '<a class="x-open" href="' + esc(c.link) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + esc(c.linkText || "Open") + " ↗</a></article>";
            }
            function aaScore(m) { var s = (m[4] || []).filter(function (x) { return (x[1] || "").indexOf("AA Index") > -1; })[0]; return s ? parseFloat(s[0]) || 0 : 0; }
            function fyCut(t, n) { t = String(t || ""); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : t; }
            function fyIst(s) { var m = String(s || "").match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:\s+(\d{1,2}):(\d{2})\s*(AM|PM)?)?/i); if (!m) return NaN; var h = +(m[4] || 23), mi = +(m[5] || 59); if (m[6]) { h = h % 12 + (/pm/i.test(m[6]) ? 12 : 0); } return Date.UTC(+m[1], +m[2] - 1, +m[3], h, mi) - 330 * 60000; }
            var _now = Date.now(), _DAY = 864e5;
            var _ints = (p.interests || []).filter(function (x) { return ["Free Offers", "Best AI Models", "New Tools", "Free Alternatives", "Prompts & Tricks"].indexOf(x) > -1; });
            var _ucs = p.use_case || [], _ucLbl = _ucs.length ? _ucs[0] : "";
            var _ucAlt = { "Coding": ["code", "coding", "cursor", "copilot", "dev", "ide"], "Images / Video": ["image", "video", "midjourney", "design", "photo"], "Writing": ["writ", "chatgpt", "grammar", "content"], "Business": ["meeting", "notion", "business", "chatgpt", "slides"], "Study": ["study", "notebook", "chatgpt", "research"] };
            var _ucPrompt = { "Coding": ["Coding"], "Images / Video": ["Image", "Video"], "Writing": ["Content"], "Business": ["Business", "Career"], "Study": ["Study"] };
            var _ucModel = { "Coding": ["coding", "code", "agent", "swe"], "Images / Video": ["image", "video", "vision", "multimodal"], "Writing": ["writing", "chat", "creative"], "Business": ["chat", "reasoning", "agent", "long"], "Study": ["reasoning", "research", "math", "long"] };
            var _catMap = { "Coding": "dev", "Images / Video": "creative", "Writing": "apps", "Business": "apps", "Study": "study" };
            /* which use case a piece of text matches (first hit wins), for the reason line */
            function _ucMatch(hay, map) { var h = " " + String(hay || "").toLowerCase(); for (var i = 0; i < _ucs.length; i++) { var ws = map[_ucs[i]] || []; for (var j = 0; j < ws.length; j++) if (new RegExp("[^a-z0-9]" + String(ws[j]).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(h)) return _ucs[i]; } return ""; }
            function _voted(type, name) { try { return !!(window.__radarVotes && window.__radarVotes.hasVote(type, slug(name))); } catch (e) { return false; } }
            var pool = {}; _ints.forEach(function (it) { pool[it] = []; });
            function _add(it, c) { if (pool[it]) { c.key = c.kind + ":" + slug(c.name); c.nameKey = slug(c.name); pool[it].push(c); } }

            if (pool["Free Offers"]) OFFERS.forEach(function (o, i) {
              var t = (typeof OFFER_TIME !== "undefined" && OFFER_TIME[i]) || {}, end = fyIst(t.end), opens = fyIst(t.opens);
              if (!o[0] || (!isNaN(end) && end <= _now)) return;
              var s = 50, why = "Because you picked Free Offers", badge = "";
              var reg = o[6] || "Global";
              if (p.country && reg === p.country) { s += 18; why = "Free offer for " + p.country; }
              else if (p.country && reg !== "Global") s -= 25;
              if (!isNaN(end)) { var dl = (end - _now) / _DAY; if (dl <= 7) { s += 14 - dl; badge = dl < 1 ? "Ends today" : "Ends in " + Math.ceil(dl) + "d"; } }
              if (!isNaN(opens) && _now - opens < 10 * _DAY && opens <= _now) { s += 8; badge = badge || "Just opened"; }
              var u = _ucMatch(o[1] + " " + o[2] + " " + o[3], _ucAlt); if (u) { s += 8; why = "Free offer · fits " + u; }
              if (persHayHasFollow(o[1] + " " + o[2])) { s += 20; why = "From a lab you follow"; }
              s -= i * 0.05; /* Sheet order breaks ties */
              _add("Free Offers", { kind: "offer", kindLabel: "Free offer", badge: badge, name: o[1], sub: o[2], desc: fyCut(o[3], 150), link: o[5] ? "https://" + o[5] : "offers", linkText: o[5] ? "Claim" : "See offer", score: s, why: why });
            });
            if (pool["Best AI Models"]) MODELS.forEach(function (m, i) {
              var aa = aaScore(m), s = 40 + aa / 4, why = "Because you picked Best AI Models", badge = m[7] ? "New" : "";
              if (m[7]) s += 10;
              var u = _ucMatch(m[2] + " " + m[5] + " " + m[6], _ucModel); if (u) { s += 10; why = "Strong for " + u; }
              if (persIsFollowed("model", m[0])) { s += 25; why = "You follow " + m[0]; }
              else if (_voted("model", m[0])) { s += 6; why = "You upvoted this"; }
              s -= i * 0.01;
              _add("Best AI Models", { kind: "model", kindLabel: "Model", badge: badge, name: m[0], sub: m[1] + (aa ? " · AA Index " + aa : ""), desc: fyCut(m[2], 150), link: "models", linkText: "See model", score: s, why: why });
            });
            if (pool["New Tools"]) {
              var _want = _ucs.map(function (u) { return _catMap[u]; }).filter(Boolean);
              APPS.forEach(function (a, i) {
                var ms = rdm(a[2]), age = isNaN(ms) ? 60 : Math.max(0, (_now - ms) / _DAY);
                var s = 40 + 22 * Math.exp(-age / 14), why = "Because you picked New Tools", badge = age <= 7 ? "This week" : "";
                var grp = NGROUP[a[4]] || a[4];
                if (_want.length && _want.indexOf(grp) > -1) { s += 12; why = "New for " + _ucs[_want.indexOf(grp)]; }
                if (persHayHasFollow(a[0] + " " + a[1])) { s += 20; why = "From a lab you follow"; }
                s -= i * 0.01;
                _add("New Tools", { kind: "app", kindLabel: "New launch", badge: badge, name: a[0], sub: (a[1] ? a[1] + " · " : "") + appDate(a[2]), desc: fyCut(a[5], 150), link: "apps", linkText: "See launch", score: s, why: why });
              });
            }
            if (pool["Free Alternatives"]) (window.SWAPS || []).forEach(function (g, gi) {
              (g.alts || []).forEach(function (a, ai) {
                var hay = g.paid + " " + a.name + " " + (a.category || "") + " " + (a.tagline || "");
                var s = 40 - gi * 0.1 - ai * 0.5, why = "Free swap for " + g.paid;
                var u = _ucMatch(hay, _ucAlt); if (u) { s += 12; why = "Free " + u.toLowerCase() + " swap for " + g.paid; }
                if (persIsFollowed("tool", g.paid)) s += 10;
                var yr = (String(g.price || "").split("·")[1] || "").trim();
                _add("Free Alternatives", { kind: "alt", kindLabel: "Free alternative", badge: yr ? "Save " + yr : "", paid: g.paid, name: a.name, sub: "Instead of " + g.paid, desc: fyCut(a.tagline || a.description || "", 150), link: a.site || "alternatives", linkText: a.site ? "Open" : "See alternative", score: s, why: why });
              });
            });
            if (pool["Prompts & Tricks"]) {
              var _cats = []; _ucs.forEach(function (u) { _cats = _cats.concat(_ucPrompt[u] || []); });
              (window.PROMPTS || []).forEach(function (q, i) {
                var hit = _cats.indexOf(q[0]) > -1, s = 40 + (hit ? 14 : 0) - i * 0.05;
                _add("Prompts & Tricks", { kind: "prompt", kindLabel: "Prompt", badge: "", name: q[1], sub: (q[2] ? q[2] + " · " : "") + q[0], desc: fyCut(q[3], 140), link: "prompts", linkText: "Open prompt", score: s, why: hit ? "Prompt for " + (_ucs.filter(function (u) { return (_ucPrompt[u] || []).indexOf(q[0]) > -1; })[0] || q[0]) : "Because you picked Prompts & Tricks" });
              });
            }
            /* round-robin across interests, best first, one card per item and per paid tool */
            Object.keys(pool).forEach(function (k) { pool[k].sort(function (x, y) { return y.score - x.score; }); });
            var _max = 6, _picked = [], _seen = {}, _seenPaid = {}, _ptr = {};
            var _lanes = _ints.filter(function (k) { return pool[k].length; });
            for (var _round = 0; _picked.length < _max && _lanes.length && _round < 40; _round++) {
              var _any = false;
              for (var _li = 0; _li < _lanes.length && _picked.length < _max; _li++) {
                var lane = pool[_lanes[_li]], k0 = _ptr[_lanes[_li]] || 0;
                while (k0 < lane.length) {
                  var c = lane[k0++];
                  if (_seen[c.nameKey] || (c.paid && _seenPaid[c.paid])) continue;
                  _seen[c.nameKey] = 1; if (c.paid) _seenPaid[c.paid] = 1; _picked.push(c); _any = true; break;
                }
                _ptr[_lanes[_li]] = k0;
              }
              if (!_any) break;
            }
            _picked.forEach(function (c) { cards.push(fyCard(c)); });
            /* empty states: an interest with no live items still gets a door in */
            if (!_picked.length && _ints.length) {
              if (pool["Free Alternatives"]) cards.push(fyCard({ kind: "alt", kindLabel: "Free alternative", name: "Free alternatives", sub: "Free ways to do the same job", desc: "Paid tools you use daily — free ways to do the same job.", link: "alternatives", linkText: "Browse alternatives", why: "Because you picked Free Alternatives" }));
              if (pool["Prompts & Tricks"]) cards.push(fyCard({ kind: "prompt", kindLabel: "Prompt", name: "Prompt Vault", sub: "Copy-paste prompts that work", desc: "Ready prompts for ChatGPT, Gemini, Claude and more.", link: "prompts", linkText: "Browse prompts", why: "Because you picked Prompts & Tricks" }));
              if (pool["Free Offers"]) cards.push(fyCard({ kind: "offer", kindLabel: "Free offer", name: "Free offers", sub: "No live offer right now", desc: "New free AI offers land here first — check back soon.", link: "offers", linkText: "See all offers", why: "Because you picked Free Offers" }));
            }
            /* v49: "Just exploring" / no interests still gets a real feed: the top
               model, newest launch and a live offer, labelled as what's popular */
            if (!cards.length && (window.__radarAuth && window.__radarAuth.getUser())) {
              var _fb = [];
              MODELS.slice().sort(function (a, b) { return aaScore(b) - aaScore(a); }).slice(0, 2).forEach(function (m) { _fb.push({ kind: "model", kindLabel: "Model", badge: m[7] ? "New" : "", name: m[0], sub: m[1] + " · AA Index " + (aaScore(m) || "—"), desc: fyCut(m[2], 150), link: "models", linkText: "See model", why: "Top rated on AI Radar" }); });
              APPS.slice(0, 2).forEach(function (a) { _fb.push({ kind: "app", kindLabel: "New launch", name: a[0], sub: (a[1] ? a[1] + " · " : "") + appDate(a[2]), desc: fyCut(a[5], 150), link: "apps", linkText: "See launch", why: "Newest on AI Radar" }); });
              OFFERS.filter(function (o) { return o[0]; }).slice(0, 2).forEach(function (o) { _fb.push({ kind: "offer", kindLabel: "Free offer", name: o[1], sub: o[2], desc: fyCut(o[3], 150), link: o[5] ? "https://" + o[5] : "offers", linkText: o[5] ? "Claim" : "See offer", why: "Popular free offer" }); });
              /* interleave so the first row mixes kinds */
              [0, 2, 4, 1, 3, 5].forEach(function (ix) { if (_fb[ix]) cards.push(fyCard(_fb[ix])); });
              if (!_ints.length) cards.push('<article class="x-card x-rv x-fy x-fy--tune"><div class="x-top"><div><h3>Sharpen this feed</h3><p class="x-co">Takes 20 seconds</p></div></div><p>Pick a few interests and what you use AI for — this strip will rank models, launches and free offers around you.</p><button type="button" class="x-cbtn x-cbtn--main x-fy-tune">Pick interests</button></article>');
            }
            if (cards.length) {
              fyg.innerHTML = cards.slice(0, 7).join(""); fy.hidden = false;
              var _tb = fyg.querySelector(".x-fy-tune");
              if (_tb) _tb.addEventListener("click", function () { var q = window.__radarQuiz; if (q && q.openEdit) q.openEdit(); else location.href = "preferences"; });
            }
            else fy.hidden = true;
            /* Phase 1 fix — quiz CTA: signed-in users who skipped or never
               finished the quiz get a one-tap card to start it (the
               auto-popup only fires once, so this is the way back in). */
            var qz = window.__radarQuiz, needQ = !!(qz && qz.needsQuiz && qz.needsQuiz());
            var oldCta = d.getElementById("quiz-cta");
            if (needQ) {
              if (!oldCta) {
                var cta = d.createElement("article");
                cta.className = "x-card x-rv"; cta.id = "quiz-cta";
                cta.innerHTML = '<div class="x-top"><div><h3>Personalise your home</h3><p class="x-co">A 30-second quiz</p></div></div><p>Tell us your country and interests — your home page will arrange itself around you: your offers, models and tools first.</p><button type="button" class="x-cbtn x-cbtn--main" id="quiz-cta-btn" style="margin-top:12px">Start the quiz</button>';
                fyg.appendChild(cta);
                cta.querySelector("#quiz-cta-btn").addEventListener("click", function () { qz.openOnboard(); });
              }
              fy.hidden = false;
            } else if (oldCta) oldCta.remove();
          }
          /* home section order: the user's interests first */
          var main = $(".main");
          if (main && $("#foryou")) {
            /* v49: picked sections first (in pick order), then an "Everything else"
               divider, then the rest. New Tools now lifts the Tools grid (and the
               release log), not just the log. Nothing is removed. */
            var order = [];
            function _push(sel) { if (order.indexOf(sel) === -1) order.push(sel); }
            (p.interests || []).forEach(function (it) {
              if (it === "Best AI Models") { _push("#models"); _push("#picks-sec"); }
              else if (it === "Free Offers") _push("#free");
              else if (it === "New Tools") { _push("#tools"); _push("#log"); }
            });
            var picked = order.length;
            ["#log", "#models", "#picks-sec", "#tools", "#free"].forEach(_push);
            var div = d.getElementById("x-rest");
            if (!div) { div = d.createElement("div"); div.id = "x-rest"; div.className = "x-rest"; div.innerHTML = "<span>Everything else on AI Radar</span>"; }
            var ref = $("#foryou");
            order.forEach(function (sel, k) {
              if (k === picked && picked > 0) { ref.parentNode.insertBefore(div, ref.nextSibling); ref = div; }
              var el = $(sel); if (el && ref.parentNode === el.parentNode) { ref.parentNode.insertBefore(el, ref.nextSibling); ref = el; }
            });
            if (!picked && div.parentNode) div.remove();
          }
          /* offers re-render for the country order + badge, then repaint saves */
          if (typeof renderOfferGrid === "function" && $("#offer-grid")) { renderOfferGrid(); tickOffers(); }
          if (window.__radarSaves) window.__radarSaves.refresh();
          if (window.__radarVotes) window.__radarVotes.refresh();
          if (window.__radarClaims) window.__radarClaims.refresh();
          if (window.__radarFollows) window.__radarFollows.refresh();
        }

        /* particle field */
        var cv = $("#x-particles"), hero = $("#home");
        if (!RM && cv && cv.getContext) {
          var ctx = cv.getContext("2d"), P = [], W, H, dpr = Math.min(devicePixelRatio || 1, 2), vis = true;
          function size() { W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
          size(); addEventListener("resize", size);
          for (var i = 0, n = Math.min(70, Math.round(W * H / 9000)); i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.6 + 0.4, c: Math.random() < 0.5 ? "255,106,31" : "168,162,150" });
          new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(draw); }).observe(hero);
          function draw() {
            if (!vis) return;
            ctx.clearRect(0, 0, W, H);
            for (var a = 0; a < P.length; a++) {
              var p = P[a]; p.x += p.vx; p.y += p.vy;
              if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
              var lt = root.getAttribute("data-theme") === "light", pc = lt ? (p.c === "139,92,246" ? "196,181,253" : "165,243,252") : p.c;
              ctx.fillStyle = "rgba(" + pc + "," + (lt ? 0.95 : 0.8) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
              for (var b = a + 1; b < P.length; b++) {
                var q = P[b], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy;
                if (dd < 9000) { ctx.strokeStyle = "rgba(" + pc + "," + (0.18 * (1 - dd / 9000)) + ")"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
              }
            }
            requestAnimationFrame(draw);
          }
        }
        applyPersonal();
        document.addEventListener("airadar:prefs", applyPersonal);
      }
      /* render now if data is already ready, otherwise wait for the loader */
      if (window.__radarDataReady) __radarInit();
      else document.addEventListener("airadar:dataready", __radarInit, { once: true });

