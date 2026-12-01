// showdb.js
// Run:  node showdb.js
// Optional: node showdb.js 7   (last 7 days)  |  node showdb.js 7 --all  |  node showdb.js 1 --watch

const SUPABASE_URL = "https://zqvzhlbnlodogdgxsiqj.supabase.co";
const SUPABASE_KEY = "sb_publishable_6fJOSZUJlgysQ9r_RyfjUA_NANTIzZV";

const args = process.argv.slice(2);
const days = Math.min(
  Math.max(parseInt(args.find((a) => /^\d+$/.test(a)) || "30", 10), 1),
  365,
);
const showAll = args.includes("--all");
const watch = args.includes("--watch");
const PAGE = 1000;

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    hour12: false,
  });
}

async function fetchEvents() {
  const since = encodeURIComponent(
    new Date(Date.now() - days * 864e5).toISOString(),
  );
  const filter = showAll ? "" : "&is_noisy=eq.true";
  const events = [];

  for (let offset = 0; offset < 10000; offset += PAGE) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/noise_logs?select=id,created_at,level_db,is_noisy&created_at=gte.${since}${filter}&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Range-Unit": "items",
          Range: `${offset}-${offset + PAGE - 1}`,
        },
      },
    );
    if (!res.ok) throw new Error(await res.text());
    const rows = await res.json();
    events.push(...rows);
    if (rows.length < PAGE) break;
  }
  return events;
}

async function show() {
  const events = await fetchEvents();
  if (watch) console.clear();

  console.log(
    `\nnoise_logs | last ${days} day(s) | ${showAll ? "all rows" : "noisy only"}`,
  );

  if (!events.length) {
    console.log("No events found.\n");
    return;
  }

  const levels = events.map((e) => Number(e.level_db));
  const avg = levels.reduce((a, b) => a + b, 0) / levels.length;

  console.log(
    `Total: ${events.length} | Average: ${avg.toFixed(1)} dB | Loudest: ${Math.max(...levels).toFixed(1)} dB\n`,
  );

  console.table(
    events.slice(0, 50).map((e) => ({
      ID: e.id,
      "Date & Time": formatDate(e.created_at),
      "Level (dB)": Number(e.level_db).toFixed(1),
      Noisy: e.is_noisy ? "yes" : "no",
    })),
  );

  if (events.length > 50)
    console.log(`Showing latest 50 of ${events.length}.\n`);
}

async function main() {
  try {
    await show();
  } catch (err) {
    console.error("Error:", err.message);
    if (!watch) process.exit(1);
  }
  if (watch) setTimeout(main, 5000);
}

main();