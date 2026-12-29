-- Timestamped homeowner search events (one row per merged search), distinct
-- from per-business search_impressions counters on curated_businesses.
CREATE TABLE IF NOT EXISTS search_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  location TEXT NOT NULL,
  category TEXT NOT NULL,
  result_count SMALLINT NOT NULL,
  business_ids UUID[] NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_search_events_created_at ON search_events (created_at DESC);

ALTER TABLE search_events ENABLE ROW LEVEL SECURITY;