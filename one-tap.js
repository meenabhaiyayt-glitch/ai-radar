/* Google One Tap (home page): signed-out visitors get Google's One Tap
   prompt once per browser session. The ID token is exchanged for the same
   Supabase session as the header Google sign-in, so quiz, saves, votes and
   preferences all work unchanged. Any failure is silent and leaves the
   normal header sign-in available. */
(function () {
  var d = document;
  try {
    if (typeof CONFIG === "undefined" || !CONFIG.GOOGLE_CLIENT_ID) return;
    try {
      if (sessionStorage.getItem("air_google_one_tap_shown") === "1") return;
    } catch (e) {}

    var client = null, busy = false, attempts = 0, seenUser = false;

    function markShown() {
      try { sessionStorage.setItem("air_google_one_tap_shown", "1"); } catch (e) {}
    }

    /* If the visitor signs out during this session, do not immediately
       prompt them again on the next home-page load. */
    if (window.__radarAuth && window.__radarAuth.onAuthChange) {
      window.__radarAuth.onAuthChange(function (u) {
        if (u) seenUser = true;
        else if (seenUser) markShown();
      });
    }

    function makeNonce(cb) {
      try {
        if (!window.crypto || !crypto.getRandomValues || !crypto.subtle || !window.TextEncoder) return;
        var bytes = new Uint8Array(32);
        crypto.getRandomValues(bytes);
        var raw = Array.prototype.map.call(bytes, function (b) {
          return ("0" + b.toString(16)).slice(-2);
        }).join("");
        crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)).then(function (buf) {
          var hashed = Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return ("0" + b.toString(16)).slice(-2);
          }).join("");
          cb(raw, hashed);
        }).catch(function () {});
      } catch (e) {}
    }

    function handleCredential(response, rawNonce) {
      if (!client || busy || !response || !response.credential) return;
      busy = true;
      markShown();
      client.auth.signInWithIdToken({
        provider: "google",
        token: response.credential,
        nonce: rawNonce
      }).then(function () {
        busy = false;
      }).catch(function () {
        busy = false;
      });
    }


    /* If Google suppresses the automatic prompt (cooldown, browser
       settings, origin still propagating), show Google's personalized
       button in a small card so one-tap sign-in is still available. */
    function showFallbackButton() {
      try {
        if (d.getElementById("air-one-tap-card")) return;
        if (window.__radarAuth && window.__radarAuth.getUser()) return;
        var card = d.createElement("div");
        card.id = "air-one-tap-card";
        card.setAttribute("style", "position:fixed;right:16px;bottom:16px;z-index:9999;background:#fff;color:#111;border:1px solid #ddd;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:16px;max-width:320px;font-family:system-ui,sans-serif");
        card.innerHTML = '<button type="button" aria-label="Close" style="position:absolute;top:6px;right:10px;border:0;background:none;font-size:18px;cursor:pointer;color:#555">&times;</button>' +
          '<div style="font-weight:600;margin:0 24px 4px 0">Sign in to AI Radar</div>' +
          '<div style="font-size:13px;color:#555;margin-bottom:12px">Save tools, track offers and personalize your home.</div>' +
          '<div id="air-one-tap-btn"></div>';
        card.style.position = "fixed";
        d.body.appendChild(card);
        card.querySelector("button").addEventListener("click", function () {
          markShown();
          card.remove();
        });
        google.accounts.id.renderButton(d.getElementById("air-one-tap-btn"), {
          type: "standard", theme: "outline", size: "large",
          text: "continue_with", shape: "pill", logo_alignment: "left",
          width: 280
        });
        markShown();
      } catch (e) {}
    }

    function start() {
      makeNonce(function (rawNonce, hashedNonce) {
        function init() {
          try {
            if (!window.google || !google.accounts || !google.accounts.id) return;
            if (window.__radarAuth && window.__radarAuth.getUser()) return;
            google.accounts.id.initialize({
              client_id: CONFIG.GOOGLE_CLIENT_ID,
              callback: function (response) { handleCredential(response, rawNonce); },
              auto_select: false,
              cancel_on_tap_outside: true,
              context: "signin",
              nonce: hashedNonce,
              use_fedcm_for_prompt: false,
              itp_support: true
            });
            var promptHandled = false;
            google.accounts.id.prompt(function (notification) {
              try {
                if (!notification) return;
                if (notification.isDisplayed() ||
                    notification.isSkippedMoment() ||
                    notification.isDismissedMoment()) { promptHandled = true; markShown(); return; }
                if (notification.isNotDisplayed()) { promptHandled = true; showFallbackButton(); }
              } catch (e) {}
            });
            /* Google sometimes never calls back (no Google session,
               suppressed prompt): fall back to the button card anyway. */
            setTimeout(function () { if (!promptHandled) showFallbackButton(); }, 4000);
          } catch (e) {}
        }
        if (window.google && google.accounts && google.accounts.id) return init();
        var s = d.createElement("script");
        s.src = "https://accounts.google.com/gsi/client";
        s.async = true;
        s.defer = true;
        s.onload = init;
        d.head.appendChild(s);
      });
    }

    function ready() {
      var auth = window.__radarAuth;
      client = auth && auth.getClient ? auth.getClient() : null;
      if (!client) {
        if (++attempts < 50) setTimeout(ready, 200);
        return;
      }
      client.auth.getSession().then(function (r) {
        var user = r && r.data && r.data.session && r.data.session.user;
        if (user) return;
        setTimeout(start, 1200);
      }).catch(function () {});
    }

    ready();
  } catch (e) {}
})();
