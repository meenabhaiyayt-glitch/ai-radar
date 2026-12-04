/* AI Radar site settings. Fill these in to switch features on; leave a value as "" to keep that feature off.
   The Supabase URL and anon key are injected at deploy time from Vercel secrets
   (build.js replaces the placeholders in this file). */
var CONFIG = {
        ADSENSE_CLIENT: "ca-pub-9079793434589095", // Google AdSense publisher id, e.g. "ca-pub-1234567890123456". Empty = all three ad slots stay hidden.
        ADSENSE_SLOT: "", // AdSense ad unit (slot) id for the responsive units, e.g. "1234567890".
        FORM_ENDPOINT: "", // URL that accepts a JSON POST for "Suggest an AI tool" (e.g. a Formspree endpoint). Empty = the form opens an email instead.
        SUGGEST_EMAIL: "dreampathai.in@gmail.com", // Where suggestions are emailed when FORM_ENDPOINT is empty.
        SITE_URL: "", // Canonical site URL, e.g. "https://airadar.vercel.app". Sets the canonical link, og:url and absolute og:image / twitter:image at load.
        GOOGLE_CLIENT_ID: "420366606528-mfvajpnvslm96c12flf7n1tuj85l0sp1.apps.googleusercontent.com", // Public OAuth client ID for Google One Tap. Empty = One Tap off; header sign-in still works.
        SUPABASE_URL: "__SUPABASE_URL__", // Supabase project URL, e.g. "https://abcd1234.supabase.co". With SUPABASE_ANON_KEY set, votes and ratings become global totals.
        SUPABASE_ANON_KEY: "__SUPABASE_ANON_KEY__" // Supabase public anon key (safe in the browser with row level security). Empty = votes stay on this device only.
      };
