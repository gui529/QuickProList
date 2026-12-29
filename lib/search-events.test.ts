import { beforeEach, describe, expect, it, vi } from 'vitest'

const { queryMock, isDatabaseConfiguredMock } = vi.hoisted(() => ({
  queryMock: vi.fn(),
  isDatabaseConfiguredMock: vi.fn(() => true),
}))

vi.mock('./db', () => ({
  isDatabaseConfigured: isDatabaseConfiguredMock,
  query: queryMock,
}))

import { getSearchEventCounts, logSearchEvent } from './search-events'

describe('logSearchEvent', () => {
  beforeEach(() => {
    queryMock.mockReset().mockResolvedValue([])
    isDatabaseConfiguredMock.mockReturnValue(true)
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('inserts a row with normalized category and uuid business ids', async () => {
    await logSearchEvent({
      location: 'marietta',
      category: ' HomeCleaning ',
      businesses: [
        { id: '00000000-0000-4000-8000-000000000001' },
        { id: 'not-a-uuid' },
      ],
    })

    expect(queryMock).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO search_events'),
      ['marietta', 'homecleaning', 2, ['00000000-0000-4000-8000-000000000001']]
    )
  })

  it('no-ops when the database is not configured', async () => {
    isDatabaseConfiguredMock.mockReturnValue(false)

    await logSearchEvent({
      location: 'marietta',
      category: 'plumbing',
      businesses: [],
    })

    expect(queryMock).not.toHaveBeenCalled()
  })
})

describe('getSearchEventCounts', () => {
  beforeEach(() => {
    queryMock.mockReset()
    isDatabaseConfiguredMock.mockReturnValue(true)
  })

  it('returns aggregate counts from search_events', async () => {
    queryMock.mockResolvedValue([{ last_7d: 12, last_30d: 45, all_time: 100 }])

    await expect(getSearchEventCounts()).resolves.toEqual({
      last7Days: 12,
      last30Days: 45,
      allTime: 100,
    })
  })

  it('returns zeros when the database is not configured', async () => {
    isDatabaseConfiguredMock.mockReturnValue(false)

    await expect(getSearchEventCounts()).resolves.toEqual({
      last7Days: 0,
      last30Days: 0,
      allTime: 0,
    })
    expect(queryMock).not.toHaveBeenCalled()
  })
})