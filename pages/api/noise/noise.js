// Next.js Pages Router API route -> GET /api/noise/noise?days=30
// Returns { events: [{ id, created_at, level_db }], days, message, serverTime }

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return res.status(500).json({ error: "Missing SUPABASE_URL / SUPABASE_ANON_KEY in .env.local" });
  }

  const raw = parseInt(req.query.days || "30", 10);
  const days = Math.min(Math.max(Number.isNaN(raw) ? 30 : raw, 1), 365);
  const since = encodeURIComponent(new Date(Date.now() - days * 864e5).toISOString());

  const events = [];
  const PAGE = 1000; // Supabase returns at most 1000 rows per request

  try {
    for (let offset = 0; offset < 10000; offset += PAGE) {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/noise_logs?select=id,created_at,level_db&is_noisy=eq.true&created_at=gte.${since}&order=created_at.desc`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Range-Unit": "items",
            Range: `${offset}-${offset + PAGE - 1}`,
          },
        }
      );

      if (!response.ok) {
        return res.status(502).json({ error: await response.text() });
      }

      const rows = await response.json();
      events.push(...rows);
      if (rows.length < PAGE) break;
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }

  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    events,
    days,
    message: "Please keep quiet!",
    serverTime: new Date().toISOString(),
  });
}