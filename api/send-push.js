/* Push sender for AI Radar (user, 2026-11-28; wired live 2026-11-29).
   Vercel serverless function at /api/send-push — triggered by the
   twice-daily Muse cron with the CRON_SECRET. Env vars (Vercel,
   production): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY,
   VAPID_PRIVATE_KEY, CRON_SECRET. The private key and the service-role
   key NEVER go in a file or in chat. Draft source of truth:
   ~/workspace/goals/ai-radar-website/hidden_files/send-push-draft.js

   Flow:
   1. Auth: Authorization: Bearer <CRON_SECRET>, else 401.
   2. Read the Sheet (gviz, headers=1): Log tab + Offers tab.
      - New Log entries = rows dated within the last 24h (Log dates are
        real date values; gviz returns them as Date(...) literals).
      - New offers = rows beyond last_offer_count (Offers has no date
        column, so the count is the watermark).
   3. Read push_state (key/value) for the watermarks; update them at the
      end of a successful run (last_log_run = now, last_offer_count = rows).
   4. For each subscriber (push_subscriptions + user_preferences + follows,
      read with the service_role key — RLS bypassed server-side):
      - Log match: a followed item's name/company appears in the entry
        (title/desc/company), OR the entry text hits a use-case keyword
        from the user's prefs.
      - Offer match: region matches the user's country (Global = all),
        AND the user has the "Free Offers" interest (or no interests set).
      - One notification per user per run: the best match; body names the
        count when there are more ("+2 more in your feed").
   5. Send with web-push (VAPID keys from env). Dead endpoints (410/404)
      are deleted from push_subscriptions so the table stays clean.
   6. Returns { sent, failed, pruned, newLog, newOffers } as JSON.

   Env vars (Vercel, production): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, CRON_SECRET.
   The private key and the service-role key NEVER go in a file or in chat.
*/

/* NOTE (2026-11-29): web-push 4.x is ESM-only — require() crashes the
   Vercel function runtime (ERR_REQUIRE_ESM, found in the v41 runtime
   logs). Both libraries are imported dynamically inside the handler
   below; the web-push namespace carries the named exports directly. */

const SHEET_ID = "14YFZJzb_SViiZBUaJe8O7ARCLxtgoi7-8voKMQRaq1A";
const UC_WORDS = {
  Coding: ["coding", "code", "developer", "dev", "programming"],
  "Images / Video": ["image", "video", "photo", "design", "art"],
  Writing: ["writing", "writer", "blog", "content", "copy"],
  Business: ["business", "meeting", "productivity", "sales", "marketing"],
  Study: ["study", "student", "exam", "learning", "education", "school"],
};

function gvizUrl(tab) {
  return (
    "https://docs.google.com/spreadsheets/d/" + SHEET_ID +
    "/gviz/tq?tqx=out:json&headers=1&sheet=" + encodeURIComponent(tab)
  );
}
async function fetchTab(tab) {
  const r = await fetch(gvizUrl(tab));
  if (!r.ok) throw new Error("sheet fetch failed: " + tab + " " + r.status);
  const t = await r.text();
  const j = JSON.parse(t.substring(t.indexOf("{"), t.lastIndexOf("}") + 1));
  const rows = (j.table && j.table.rows) || [];
  return rows.map((row) =>
    (row.c || []).map((c) => {
      if (!c) return "";
      if (c.f !== undefined && c.f !== null && c.f !== "") return c.f;
      return c.v === undefined || c.v === null ? "" : c.v;
    })
  );
}
function parseGvizDate(v) {
  if (v instanceof Date) return v;
  if (typeof v === "string") {
    const m = v.match(/Date\((\d+),(\d+),(\d+)/);
    if (m) return new Date(+m[1], +m[2], +m[3]);
    const d = new Date(v);
    if (!isNaN(d)) return d;
  }
  return null;
}
function hits(hay, words) {
  const h = String(hay || "").toLowerCase();
  return words.some((w) => w && h.indexOf(w) > -1);
}
function userWords(prefs) {
  const w = [];
  (prefs.use_case || []).forEach((u) =>
    (UC_WORDS[u] || [String(u).toLowerCase()]).forEach((x) => {
      if (w.indexOf(x) === -1) w.push(x);
    })
  );
  return w;
}

module.exports = async (req, res) => {
  try {
    if (req.headers.authorization !== "Bearer " + process.env.CRON_SECRET) {
      return res.status(401).json({ error: "unauthorized" });
    }
    const webpush = await import("web-push");
    const { createClient } = await import("@supabase/supabase-js");
    webpush.setVapidDetails(
      "mailto:dreampathai.in@gmail.com",
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );
    const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

    // Watermarks.
    const { data: stateRows } = await sb.from("push_state").select("key,value");
    const state = {};
    (stateRows || []).forEach((r) => { state[r.key] = r.value; });
    const lastLogRun = state.last_log_run ? new Date(state.last_log_run) : new Date(0);
    const lastOfferCount = parseInt(state.last_offer_count || "0", 10);

    // New content.
    const logRows = await fetchTab("Log");
    const offerRows = await fetchTab("Offers");
    const now = new Date();
    const newLog = logRows.filter((r) => {
      const d = parseGvizDate(r[0]);
      return d && d > lastLogRun && d <= now && now - d < 36 * 3600 * 1000;
    });
    const newOffers = offerRows.slice(lastOfferCount).filter((o) => String(o[0]) === "1");
    if (!newLog.length && !newOffers.length) {
      return res.status(200).json({ sent: 0, newLog: 0, newOffers: 0, note: "nothing new" });
    }

    // Subscribers + prefs + follows.
    const { data: subs } = await sb.from("push_subscriptions").select("user_id,endpoint,subscription");
    const { data: prefsRows } = await sb.from("user_preferences").select("user_id,country,interests,use_case");
    const { data: followRows } = await sb.from("follows").select("user_id,item_type,item_id");
    const prefsByUser = {};
    (prefsRows || []).forEach((p) => { prefsByUser[p.user_id] = p; });
    const followsByUser = {};
    (followRows || []).forEach((f) => {
      (followsByUser[f.user_id] = followsByUser[f.user_id] || []).push(f);
    });
    // Item names/companies for follow matching come from the Sheet itself.
    const modelRows = await fetchTab("Models");
    const toolRows = await fetchTab("Tools");
    const followNames = {};
    const followCompanies = {};
    const slug = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
    modelRows.forEach((m) => { followNames["model:" + slug(m[0])] = m[0]; followCompanies["model:" + slug(m[0])] = m[1]; });
    toolRows.forEach((t) => { followNames["tool:" + slug(t[0])] = t[0]; followCompanies["tool:" + slug(t[0])] = t[6]; });

    let sent = 0, failed = 0, pruned = 0;
    for (const sub of subs || []) {
      const prefs = prefsByUser[sub.user_id] || {};
      const words = userWords(prefs);
      const follows = followsByUser[sub.user_id] || [];
      const matches = [];
      newLog.forEach((r) => {
        const hay = ((r[1] || "") + " " + (r[2] || "") + " " + (r[3] || "")).toLowerCase();
        const folHit = follows.some((f) => {
          const n = (followNames[f.item_type + ":" + f.item_id] || "").toLowerCase();
          const c = (followCompanies[f.item_type + ":" + f.item_id] || "").toLowerCase();
          return (n.length > 2 && hay.indexOf(n) > -1) || (c.length > 2 && hay.indexOf(c) > -1);
        });
        if (folHit || hits(hay, words)) {
          matches.push({ title: r[2] || "New in your feed", body: (r[1] || "") + (r[3] ? " — " + r[3] : ""), url: "/#log", score: folHit ? 2 : 1 });
        }
      });
      newOffers.forEach((o) => {
        const region = o[6] || "Global";
        const countryOk = region === "Global" || region === prefs.country;
        const interestOk = !prefs.interests || !prefs.interests.length || prefs.interests.indexOf("Free Offers") > -1;
        if (countryOk && interestOk) {
          matches.push({ title: o[1], body: o[2] || "New free offer", url: "/offers", score: 1 });
        }
      });
      if (!matches.length) continue;
      matches.sort((a, b) => b.score - a.score);
      const top = matches[0];
      const payload = JSON.stringify({
        title: top.title,
        body: matches.length > 1 ? top.body + " (+" + (matches.length - 1) + " more in your feed)" : top.body,
        url: top.url,
      });
      try {
        await webpush.sendNotification(sub.subscription, payload);
        sent++;
      } catch (e) {
        if (e && (e.statusCode === 410 || e.statusCode === 404)) {
          await sb.from("push_subscriptions").delete().eq("user_id", sub.user_id).eq("endpoint", sub.endpoint);
          pruned++;
        } else {
          failed++;
        }
      }
    }

    // Advance the watermarks.
    await sb.from("push_state").upsert({ key: "last_log_run", value: now.toISOString() }, { onConflict: "key" });
    await sb.from("push_state").upsert({ key: "last_offer_count", value: String(offerRows.length) }, { onConflict: "key" });
    return res.status(200).json({ sent, failed, pruned, newLog: newLog.length, newOffers: newOffers.length });
  } catch (e) {
    return res.status(500).json({ error: String((e && e.message) || e) });
  }
};
