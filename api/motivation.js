// GATEForge: Daily Motivation photo from Unsplash (official API, https://unsplash.com/documentation).
// Needs UNSPLASH_ACCESS_KEY in the Vercel project's environment variables. The Secret Key is not used.
// One photo per IST day: the choice is derived from the IST date, so every visitor gets the same photo,
// and the response is cached on Vercel's CDN until the next 12:00 AM IST, so Unsplash is called about once a day.

const APP = "gateforge"; // utm_source for Unsplash attribution links
const KEYWORDS = ["success", "discipline", "hard work", "focus", "achievement", "studying", "mountain summit", "sunrise motivation", "determination", "library study"];
const QUOTES = [
  ["Discipline today, IIT / PSU tomorrow.", ""],
  ["Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"],
  ["It always seems impossible until it's done.", "Nelson Mandela"],
  ["The secret of getting ahead is getting started.", "Mark Twain"],
  ["Don't watch the clock; do what it does. Keep going.", "Sam Levenson"],
  ["Hard work beats talent when talent doesn't work hard.", "Tim Notke"],
  ["A little progress every day adds up to big results.", ""],
  ["Focus on the step in front of you, not the whole staircase.", ""],
  ["Dream is not what you see in sleep; it is the thing that doesn't let you sleep.", "A. P. J. Abdul Kalam"],
  ["You don't have to be great to start, but you have to start to be great.", "Zig Ziglar"],
  ["The expert in anything was once a beginner.", "Helen Hayes"],
  ["Small daily improvements are the key to staggering long-term results.", ""],
  ["Believe you can and you're halfway there.", "Theodore Roosevelt"],
  ["Push yourself, because no one else is going to do it for you.", ""],
  ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
  ["Excellence is not an act, but a habit.", "Will Durant"],
  ["One more question solved is one step closer to your rank.", ""],
  ["Consistency is what transforms average into excellence.", ""],
  ["Great things never come from comfort zones.", ""],
  ["The pain of discipline is far less than the pain of regret.", ""],
  ["Stay patient and trust your journey.", ""],
];

const IST_MS = 5.5 * 3600e3;
const istDate = (t = Date.now()) => new Date(t + IST_MS).toISOString().slice(0, 10);
const secsToIstMidnight = (t = Date.now()) => { const d = 86400e3; return Math.max(60, Math.ceil((d - ((t + IST_MS) % d)) / 1000)); };
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const ref = u => u + (u.includes("?") ? "&" : "?") + `utm_source=${APP}&utm_medium=referral`;

let memo = null; // per-instance cache: { date, body }

async function pickPhoto(date, key) {
  const seed = hash(date);
  const query = KEYWORDS[seed % KEYWORDS.length];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high&per_page=30&page=1`;
  const r = await fetch(url, { headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" } });
  if (!r.ok) throw new Error("Unsplash " + r.status);
  const list = ((await r.json()).results || []).filter(p => p && p.urls && p.user);
  if (!list.length) throw new Error("no photos");
  const p = list[Math.floor(seed / KEYWORDS.length) % list.length];
  // Unsplash guideline: register the use of the photo through its download endpoint.
  if (p.links && p.links.download_location) await fetch(p.links.download_location, { headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" } }).catch(() => {});
  return {
    id: p.id,
    src: p.urls.raw + "&w=1600&h=640&fit=crop&crop=entropy&auto=format&q=80",
    srcSmall: p.urls.raw + "&w=800&h=600&fit=crop&crop=entropy&auto=format&q=75",
    color: p.color || "#2f2350",
    alt: p.alt_description || "Motivational photo",
    by: p.user.name,
    byUrl: ref(p.user.links.html),
    photoUrl: ref(p.links.html),
    unsplashUrl: ref("https://unsplash.com/"),
  };
}

export default async function handler(req, res) {
  const date = istDate();
  const [text, author] = QUOTES[hash("q" + date) % QUOTES.length];
  const ttl = secsToIstMidnight();
  if (!memo || memo.date !== date || !memo.body.photo) {
    let photo = null;
    const key = process.env.UNSPLASH_ACCESS_KEY;
    if (key) { try { photo = await pickPhoto(date, key); } catch (e) { photo = null; } }
    memo = { date, body: { date, quote: { text, author }, photo } };
    if (!photo) { // do not cache a failure for the whole day
      res.setHeader("Cache-Control", "public, max-age=300, s-maxage=600");
      return res.status(200).json(memo.body);
    }
  }
  res.setHeader("Cache-Control", `public, max-age=${ttl}, s-maxage=${ttl}`);
  return res.status(200).json(memo.body);
}
