// Paste a Google Maps key between the quotes to show the real Google map in "Browse a store".
// With no key, the app shows its own simple pin map instead.
// A map key is visible to anyone who opens the site, so restrict it to your site in Google's console first.
const GOOGLE_MAPS_KEY='';


// Paste your Supabase project address and "publishable" key here to turn on real friends. Steps are in server/SETUP.md.
// The publishable key is safe to show: the rules in server/schema.sql protect the data. NEVER put a "secret" or "service_role" key here.
// Real friends only run on the real website. Everywhere else, such as a copy on your computer, shows the preview with made-up people.
const REAL_SITE=location.hostname.endsWith('.github.io');
const SUPABASE_URL=REAL_SITE?'https://btvjneyxgahvanhqqysi.supabase.co':'';
const SUPABASE_KEY=REAL_SITE?'sb_publishable_-yG6GAjR50Q99T7QsjF7yA_0nyhw965':'';
