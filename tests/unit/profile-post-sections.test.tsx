// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ProfilePostSections } from '../../app/profile/ProfilePostSections'

afterEach(cleanup)

describe('ProfilePostSections', () => {
  it('links created, signed-up, and completed posts to their details', () => {
    render(
      <ProfilePostSections
        posts={{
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
        }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Signed up (1)' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Completed (1)' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Created (1)' })).toBeTruthy()
    expect(
      screen
        .getByRole('link', { name: /sort food donations/i })
        .getAttribute('href'),
    ).toBe('/posts/signed-up?from=profile')
    expect(
      screen
        .getByRole('link', { name: /restore a trail/i })
        .getAttribute('href'),
    ).toBe('/posts/completed?from=profile')
    expect(
      screen
        .getByRole('link', { name: /host a park cleanup/i })
        .getAttribute('href'),
    ).toBe('/posts/created?from=profile')
  })

  it('explains when a section has no posts', () => {
    render(
      <ProfilePostSections
        posts={{ created: [], signedUp: [], completed: [] }}
      />,
    )

    expect(
      screen.getByText('You have not signed up for any posts yet.'),
    ).toBeTruthy()
    expect(
      screen.getByText('You have not completed any posts yet.'),
    ).toBeTruthy()
    expect(screen.getByText('You have not created any posts yet.')).toBeTruthy()
  })
})
