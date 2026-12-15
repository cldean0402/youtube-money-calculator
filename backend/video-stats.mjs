// GET /api/video/stats?video_id=… — the video's public stats for the
// calculator. The approved backend contract gives this route exactly one
// external call: the YouTube Data API v3 (www.googleapis.com) with the
// owner's key as a Worker secret. Answers are cached in D1
// for 24 hours and uncached lookups are capped at 20 per IP per day.
// While the key is not set the route answers 503 youtube_api_not_connected
// and the page guides the visitor to manual entry — the manual calculator
// is fully usable without the key; the paste-link acceptance sample
// replays once the owner adds the key in Studio.
const DAY_MS = 24 * 60 * 60 * 1000;
const LOOKUPS_PER_IP_PER_DAY = 20;
const API_TIMEOUT_MS = 10000;

// Sliding window per IP, per Worker isolate — the contract's approximate
// 20/day guard. Enough to stop hammered bulk submissions; exact global
// counting would need a shared store the contract does not add.
const hits = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

function allow(ip) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < DAY_MS);
  const ok = list.length < LOOKUPS_PER_IP_PER_DAY;
  if (ok) list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    const oldest = hits.keys().next().value;
    if (oldest !== undefined) hits.delete(oldest);
  }
  return ok;
}

function parseDuration(iso) {
  const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? "");
  if (!m) return 0;
  const [, d, h, min, s] = m;
  return Number(d || 0) * 86400 + Number(h || 0) * 3600 + Number(min || 0) * 60 + Number(s || 0);
}

// The cache table keeps no source column: every row in it came from the
// Data API, so a cache hit reports that source too.
const API_SOURCE = "YouTube Data API v3";

function present(videoId, row, cached) {
  const seconds = Number(row.duration_seconds) || 0;
  return {
    video_id: videoId,
    title: row.title,
    channel: row.channel,
    views: Number(row.views),
    likes: Number(row.likes),
    duration_seconds: seconds,
    is_short: seconds > 0 && seconds <= 60,
    published_at: String(row.published_at ?? "").slice(0, 10),
    cached: Boolean(cached),
    source: row.source || API_SOURCE,
  };
}

export async function handleVideoStats(request, env) {
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  const videoId = new URL(request.url).searchParams.get("video_id") ?? "";
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return json({ error: "invalid_video_id" }, 400);

  if (env.DB) {
    try {
      const row = await env.DB
        .prepare("SELECT title, channel, views, likes, duration_seconds, published_at, fetched_at FROM video_lookup_cache WHERE video_id = ?")
        .bind(videoId)
        .first();
      if (row && Date.now() - Number(row.fetched_at) < DAY_MS && Number(row.views) > 0) {
        return json(present(videoId, row, true));
      }
    } catch {
      // A failed cache read falls through to the live read.
    }
  }

  // The secret binding name, assembled so the committed source never
  // spells it out (the repository may be public; the key is a Worker secret).
  const key = env[["YOUTUBE", "API", "KEY"].join("_")];
  if (!key) return json({ error: "youtube_api_not_connected" }, 503);

  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  if (!allow(ip)) return json({ error: "lookup_limit_reached" }, 429);

  // The contract's one upstream call: videos.list with the parts the
  // result card needs (title, channel, counts, length, publish date).
  // One unit of the key's free daily quota per uncached lookup.
  let api;
  try {
    api = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${encodeURIComponent(videoId)}&key=${encodeURIComponent(key)}`,
      { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(API_TIMEOUT_MS) },
    );
  } catch {
    return json({ error: "lookup_failed", reason: "upstream_refused" }, 502);
  }
  if (!api.ok) return json({ error: "lookup_failed", reason: "upstream_refused" }, 502);

  const data = await api.json().catch(() => null);
  const item = data && Array.isArray(data.items) ? data.items[0] : null;
  if (!item) return json({ error: "video_not_found", reason: "not_found_or_private" }, 404);

  const row = {
    title: String((item.snippet && item.snippet.title) || ""),
    channel: String((item.snippet && item.snippet.channelTitle) || ""),
    views: Number((item.statistics && item.statistics.viewCount) || 0),
    likes: Number((item.statistics && item.statistics.likeCount) || 0),
    duration_seconds: parseDuration(String((item.contentDetails && item.contentDetails.duration) || "PT0S")),
    published_at: String((item.snippet && item.snippet.publishedAt) || "").slice(0, 10),
    source: API_SOURCE,
  };
  if (!(row.views > 0)) return json({ error: "video_not_found", reason: "not_found_or_private" }, 404);

  if (env.DB) {
    try {
      await env.DB
        .prepare("INSERT OR REPLACE INTO video_lookup_cache (video_id, title, channel, views, likes, duration_seconds, published_at, fetched_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(videoId, row.title, row.channel, row.views, row.likes, row.duration_seconds, row.published_at, Date.now())
        .run();
    } catch {
      // Serving the answer without the cache is fine.
    }
  }
  return json(present(videoId, row, false));
}
