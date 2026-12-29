import { NextRequest, NextResponse } from 'next/server'
import type { SearchLocation } from '@/lib/business'
import { getMergedResults } from '@/lib/search'
import { NOT_OPEN_MESSAGE, formatTown, resolveOpenTown } from '@/lib/open-towns'
import { checkRateLimit, getClientIp, rateLimitResponse, searchRateLimitMax } from '@/lib/rate-limit'
import { toPublicBusiness } from '@/lib/public-business'
import { logSearchEvent } from '@/lib/search-events'

export async function GET(req: NextRequest) {
  const ip = getClientIp(req)
  // Avoid one shared bucket for every client when a proxy omits IP headers.
  if (ip !== 'unknown' && !checkRateLimit(`search:${ip}`, searchRateLimitMax())) {
    return rateLimitResponse()
  }
  const sp = req.nextUrl.searchParams
  const location = sp.get('location')?.trim()
  const lat = sp.get('lat')
  const lng = sp.get('lng')
  const category = sp.get('category')?.trim()
  const highlight = sp.get('highlight')?.trim() || undefined

  if (!category) {
    return NextResponse.json({ error: 'category is required' }, { status: 400 })
  }

  if (!location && !(lat && lng)) {
    return NextResponse.json({ error: 'location is required' }, { status: 400 })
  }

  // Coordinates cannot be tied to an opened town, so only town names are accepted.
  const town = location ? resolveOpenTown(location) : null
  if (!town) {
    return NextResponse.json({ error: NOT_OPEN_MESSAGE, code: 'outside_open_area' }, { status: 400 })
  }
  const where: SearchLocation = { location: formatTown(town) }

  try {
    const businesses = await getMergedResults(where, category, { highlightId: highlight })
    void logSearchEvent({ location: town.slug, category, businesses })
    return NextResponse.json({ businesses: businesses.map(toPublicBusiness) })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch results' }, { status: 502 })
  }
}
