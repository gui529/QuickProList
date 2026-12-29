import { normalizeCategory } from './categories'
import { isDatabaseConfigured, query } from './db'
import { isUuid } from './is-uuid'

export interface SearchEventCounts {
  last7Days: number
  last30Days: number
  allTime: number
}

const EMPTY_COUNTS: SearchEventCounts = { last7Days: 0, last30Days: 0, allTime: 0 }

export async function logSearchEvent(input: {
  location: string
  category: string
  businesses: { id: string }[]
}): Promise<void> {
  if (!isDatabaseConfigured()) return

  const location = input.location.trim()
  const category = normalizeCategory(input.category)
  if (!location || !category) return

  const businessIds = input.businesses.map((b) => b.id).filter((id) => isUuid(id))
  const resultCount = Math.min(input.businesses.length, 32767)

  try {
    await query(
      `INSERT INTO search_events (location, category, result_count, business_ids)
       VALUES ($1, $2, $3, $4)`,
      [location, category, resultCount, businessIds]
    )
  } catch (err) {
    console.error('logSearchEvent failed:', err)
  }
}

export async function getSearchEventCounts(): Promise<SearchEventCounts> {
  if (!isDatabaseConfigured()) return EMPTY_COUNTS

  const rows = await query<{
    last_7d: number
    last_30d: number
    all_time: number
  }>(
    `SELECT
       COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '7 days')::int AS last_7d,
       COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::int AS last_30d,
       COUNT(*)::int AS all_time
     FROM search_events`
  )

  const row = rows[0]
  if (!row) return EMPTY_COUNTS
  return {
    last7Days: row.last_7d ?? 0,
    last30Days: row.last_30d ?? 0,
    allTime: row.all_time ?? 0,
  }
}