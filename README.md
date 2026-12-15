# GATEForge 2027

GATE CS 2027 prep portal: past papers as timed exams, Subjects, Concepts, Formulae and a Time Table.

- `index.html`: the whole app (static page).
- `api/motivation.js`: Daily Motivation photo from Unsplash, one per IST day, CDN-cached until 12:00 AM IST (needs `UNSPLASH_ACCESS_KEY` in Vercel env; the Secret Key is not used).
- `api/ai.js`: Vercel function for Claude calls (needs `ANTHROPIC_API_KEY` in Vercel env).
- Paper JSON files are served from Supabase storage through the rewrite in `vercel.json`.
