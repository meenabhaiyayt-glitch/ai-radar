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
              use_fedcm_for_prompt: true,
              itp_support: true
            });
            google.accounts.id.prompt(function (notification) {
              try {
                if (notification && (notification.isDisplayed() ||
                    notification.isSkippedMoment() ||
                    notification.isDismissedMoment())) markShown();
              } catch (e) {}
            });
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
