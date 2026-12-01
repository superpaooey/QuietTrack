# QuietTrack

QuietTrack is a noise-monitoring dashboard backed by Supabase. It includes a Next.js API route for retrieving noise events and a small command-line utility for viewing them.

## Requirements

- Node.js 18.18 or later
- npm
- A Supabase project with a `noise_logs` table

The table is expected to provide `id`, `created_at`, `level_db`, and `is_noisy` columns.

## Setup

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the project root and configure your Supabase project:

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

The API also accepts `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as alternatives. Use a publishable/anon key with appropriate Supabase Row Level Security policies; do not use a service-role key.

## Run the app

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000/noise-dashboard.html](http://localhost:3000/noise-dashboard.html) to view the dashboard. The dashboard requests noisy events from `GET /api/noise/noise?days=30`. The `days` parameter defaults to 30 and is limited to 1–365.

For a production build:

```bash
npm run build
npm start
```

## Command-line utility

Run `showdb.js` with Node.js to print event counts and noise-level statistics:

```bash
node showdb.js
node showdb.js 7
node showdb.js 7 --all
node showdb.js 1 --watch
```

It shows noisy events by default, accepts a day range from 1 to 365, and prints up to 50 rows. `--all` includes non-noisy events, and `--watch` refreshes the output every five seconds. The utility has its own Supabase URL and publishable key configured near the top of `showdb.js`.
