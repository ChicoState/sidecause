import { describe, expect, it } from 'vitest'

import { canViewBounty } from '../../lib/bounty-visibility'

const now = new Date('2026-11-30T12:00:00.000Z')
const futureStart = new Date('2026-11-30T13:00:00.000Z')
const futureEnd = new Date('2026-11-30T15:00:00.000Z')

const base = {
  status: 'OPEN' as const,
  scheduledAt: futureStart,
  expectedEndAt: futureEnd,
  posterId: 'poster-1',
  viewerId: null as string | null,
  viewerAttendance: null as 'JOINED' | 'WITHDRAWN' | null,
  currentVolunteers: 2,
  maximumVolunteers: 4,
  now,
}

describe('canViewBounty', () => {
  it('allows public access to an open bounty before its start', () => {
    expect(canViewBounty(base)).toBe(true)
  })

  it('restricts an open bounty to its poster and joined volunteers after start', () => {
    expect(
      canViewBounty({
        ...base,
        scheduledAt: new Date('2026-11-30T11:00:00.000Z'),
      }),
    ).toBe(false)
    expect(
      canViewBounty({
        ...base,
        scheduledAt: new Date('2026-11-30T11:00:00.000Z'),
        viewerId: 'volunteer-1',
        viewerAttendance: 'JOINED',
      }),
    ).toBe(true)
  })

  it('hides legacy bounties without an expected end time', () => {
    expect(canViewBounty({ ...base, expectedEndAt: null })).toBe(false)
  })

  it('keeps full and finished bounties restricted to posters and joined volunteers', () => {
    expect(canViewBounty({ ...base, status: 'FULL' })).toBe(false)
    expect(
      canViewBounty({
        ...base,
        status: 'FINISHED',
        viewerId: 'poster-1',
      }),
    ).toBe(true)
    expect(canViewBounty({ ...base, status: 'CANCELLED' })).toBe(false)
  })
})
