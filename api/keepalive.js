// ASKLANDI keep-alive — pinged once a day by Vercel Cron (see vercel.json).
// Supabase pauses free projects after about 7 days without activity. A small,
// harmless read every day keeps the learner-accounts database awake.
// The publishable key below is the same public key the web page already uses.

const SB_URL = "https://xzzztssenizcbkguomps.supabase.co";
const SB_KEY = "sb_publishable_Dxrop1_IC3McaiFX5OyGLA_TigigNcn";

let lastRun = 0; // stops anyone from using this endpoint to hammer the database
const MIN_GAP_MS = 10 * 60 * 1000;

async function ping(path) {
  try {
    const r = await fetch(SB_URL + path, {
      headers: { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY },
    });
    return r.status;
  } catch (e) {
    return "unreachable";
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const now = Date.now();
  if (now - lastRun < MIN_GAP_MS) {
    return res.status(200).json({ ok: true, skipped: "recently_checked" });
  }
  lastRun = now;

  // A small read through the database API, plus the auth service health check.
  const db = await ping("/rest/v1/learner_items?select=id&limit=1");
  const auth = await ping("/auth/v1/health");
  const ok = db === 200 && auth === 200;
  return res.status(ok ? 200 : 502).json({ ok, db, auth, at: new Date(now).toISOString() });
}
