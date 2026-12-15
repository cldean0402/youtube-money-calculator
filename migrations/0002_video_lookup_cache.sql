-- Public video stats cached for the calculator's paste-a-link path.
-- Entries older than 24 hours are treated as stale and re-fetched; the
-- index keeps the stale-entry sweep cheap.
CREATE TABLE IF NOT EXISTS video_lookup_cache (
    video_id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    channel TEXT NOT NULL,
    views INTEGER NOT NULL,
    likes INTEGER NOT NULL,
    duration_seconds INTEGER NOT NULL,
    published_at TEXT NOT NULL,
    fetched_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_video_lookup_cache_fetched_at ON video_lookup_cache (fetched_at);
