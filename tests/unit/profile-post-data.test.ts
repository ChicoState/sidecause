import { describe, expect, it } from 'vitest'

import {
  getProfilePosts,
  type ProfilePostSource,
} from '../../app/profile/profile-post-data'

describe('getProfilePosts', () => {
  it("separates a member's created, active, and completed posts", async () => {
    const source: ProfilePostSource = {
      async listProfilePosts() {
        return [
          {
            id: 'created',
            title: 'Host a park cleanup',
            status: 'OPEN',
            expectedEndAt: new Date('2026-12-12T12:00:00.000Z'),
            scheduledAt: new Date('2026-12-12T10:00:00.000Z'),
            relationship: 'CREATED',
          },
          {
            id: 'signed-up',
            title: 'Sort food donations',
            status: 'FULL',
            expectedEndAt: new Date('2026-12-08T12:00:00.000Z'),
            scheduledAt: new Date('2026-12-08T10:00:00.000Z'),
            relationship: 'ATTENDING',
          },
          {
            id: 'completed',
            title: 'Restore a trail',
            status: 'FINISHED',
            expectedEndAt: new Date('2026-11-20T12:00:00.000Z'),
            scheduledAt: new Date('2026-11-20T10:00:00.000Z'),
            relationship: 'ATTENDING',
          },
        ]
      },
    }

    await expect(
      getProfilePosts('member-1', source, new Date('2026-12-08T11:00:00.000Z')),
    ).resolves.toEqual({
      created: [
        {
          id: 'created',
          title: 'Host a park cleanup',
          status: 'OPEN',
          scheduledAt: '2026-12-12T10:00:00.000Z',
        },
      ],
      signedUp: [
        {
          id: 'signed-up',
          title: 'Sort food donations',
          status: 'FULL',
          scheduledAt: '2026-12-08T10:00:00.000Z',
        },
      ],
      completed: [
        {
          id: 'completed',
          title: 'Restore a trail',
          status: 'FINISHED',
          scheduledAt: '2026-11-20T10:00:00.000Z',
        },
      ],
    })
  })

  it.each([new Date('2026-02-01T00:00:00.000Z'), null])(
    'omits active posts with an elapsed or missing expected end time (%s)',
    async (expectedEndAt) => {
      const source: ProfilePostSource = {
        async listProfilePosts() {
          return [
            {
              id: 'expired',
              title: 'Past park cleanup',
              status: 'OPEN',
              expectedEndAt,
              scheduledAt: new Date('2026-01-31T10:00:00.000Z'),
              relationship: 'CREATED',
            },
          ]
        },
      }

      await expect(
        getProfilePosts(
          'member-1',
          source,
          new Date('2026-02-01T00:00:00.000Z'),
        ),
      ).resolves.toEqual({ created: [], signedUp: [], completed: [] })
    },
  )
})
