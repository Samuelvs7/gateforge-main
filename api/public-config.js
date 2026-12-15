// Public, browser-safe settings for the Notepad's Supabase client.
// The publishable (anon) key is designed to be public: every table is protected by row-level security.
// Override with SUPABASE_URL / SUPABASE_ANON_KEY in Vercel's environment variables. Never put the service-role key here.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
  res.status(200).json({
    supabaseUrl: process.env.SUPABASE_URL || "https://vtgqdntvsittosumkded.supabase.co",
    supabaseKey: process.env.SUPABASE_ANON_KEY || "sb_publishable_0NqX-yK_IbYdT1ARhqY9yQ_Z2Jik8tU",
  });
}
