// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { PostsBrowser } from '../../app/posts/PostsBrowser'

afterEach(cleanup)

describe('PostsBrowser', () => {
  it('shows creation dates with the post sort options', () => {
    render(
      <PostsBrowser
        posts={[
          {
            id: 'newer',
            title: 'Newer task',
            location: 'Chico',
            imageUrl: null,
            createdAt: '2026-01-02T00:00:00.000Z',
            scheduledAt: '2026-02-02T10:00:00.000Z',
            maximumVolunteers: 5,
            currentVolunteers: 2,
            difficulty: 'EASY',
          },
          {
            id: 'older',
            title: 'Older task',
            location: 'Chico',
            imageUrl: null,
            createdAt: '2026-01-01T00:00:00.000Z',
            scheduledAt: '2026-02-01T10:00:00.000Z',
            maximumVolunteers: 5,
            currentVolunteers: 2,
            difficulty: 'HARD',
          },
        ]}
      />,
    )

    const newerDate = screen.getByText('Created: 01/02/2026')
    expect(newerDate.nextElementSibling).toBe(
      screen.getByRole('link', { name: 'More details about Newer task' }),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.change(screen.getByLabelText('Sort posts by'), {
      target: { value: 'oldest' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    const titles = screen.getAllByRole('heading', { level: 2 })
    expect(titles.map((title) => title.textContent)).toEqual([
      'Older task',
      'Newer task',
    ])
    expect(screen.getByText('Created: 01/01/2026')).toBeTruthy()
    expect(screen.getByText('Created: 01/02/2026')).toBeTruthy()
  })

  it('reorders visible posts by latest event when selected', () => {
    render(
      <PostsBrowser
        posts={[
          {
            id: 'early-event',
            title: 'Early event',
            location: 'Chico',
            imageUrl: null,
            createdAt: '2026-01-03T00:00:00.000Z',
            scheduledAt: '2026-02-01T10:00:00.000Z',
            maximumVolunteers: 5,
            currentVolunteers: 2,
            difficulty: 'EASY',
          },
          {
            id: 'late-event',
            title: 'Late event',
            location: 'Chico',
            imageUrl: null,
            createdAt: '2026-01-01T00:00:00.000Z',
            scheduledAt: '2026-02-03T10:00:00.000Z',
            maximumVolunteers: 5,
            currentVolunteers: 2,
            difficulty: 'HARD',
          },
        ]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.change(screen.getByLabelText('Sort posts by'), {
      target: { value: 'latest-event' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    const titles = screen.getAllByRole('heading', { level: 2 })
    expect(titles.map((title) => title.textContent)).toEqual([
      'Late event',
      'Early event',
    ])
    expect(screen.getByText('Happens: 02/01/2026')).toBeTruthy()
    expect(screen.getByText('Happens: 02/03/2026')).toBeTruthy()
    expect(screen.queryByText(/^Created:/)).toBeNull()
  })

  it('removes only the selected difficulty filter', () => {
    const post = {
      location: 'Chico',
      imageUrl: null,
      createdAt: '2026-01-02T00:00:00.000Z',
      scheduledAt: '2026-02-02T10:00:00.000Z',
      maximumVolunteers: 5,
      currentVolunteers: 2,
    }
    render(
      <PostsBrowser
        posts={[
          { ...post, id: 'easy', title: 'Easy task', difficulty: 'EASY' },
          { ...post, id: 'normal', title: 'Normal task', difficulty: 'NORMAL' },
        ]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Easy' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Normal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    fireEvent.click(screen.getByRole('button', { name: 'Difficulty: Easy' }))

    expect(
      screen.queryByRole('button', { name: 'Difficulty: Easy' }),
    ).toBeNull()
    expect(
      screen.getByRole('button', { name: 'Difficulty: Normal' }),
    ).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Easy task' })).toBeNull()
    expect(screen.getByRole('heading', { name: 'Normal task' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Difficulty: Normal' }))

    expect(screen.getByRole('heading', { name: 'Easy task' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Normal task' })).toBeTruthy()
  })

  it('clears applied filters and draft fields without closing the pop-up', () => {
    render(<PostsBrowser posts={[]} />)

    const filtersButton = screen.getByRole('button', { name: 'Filters' })
    const search = screen.getByRole('searchbox', { name: 'Search posts' })
    fireEvent.change(search, {
      target: { value: 'cleanup' },
    })
    fireEvent.click(filtersButton)
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'Chico' },
    })
    fireEvent.change(screen.getByLabelText('Availability'), {
      target: { value: '2' },
    })
    fireEvent.change(screen.getByLabelText('Sort posts by'), {
      target: { value: 'oldest' },
    })
    fireEvent.click(screen.getByRole('checkbox', { name: 'Easy' }))
    fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    fireEvent.click(filtersButton)
    fireEvent.click(screen.getByRole('checkbox', { name: 'Normal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    const dialog = screen.getByRole('dialog') as HTMLFormElement
    expect(Object.fromEntries(new FormData(dialog))).toEqual({
      location: '',
      availability: '',
      sortOrder: 'newest',
    })
    expect(search).toHaveProperty('value', '')
    expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()

    fireEvent.click(screen.getByRole('checkbox', { name: 'Normal' }))
    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(new FormData(dialog).getAll('difficulty')).toEqual([])
  })

  it('shows active filters and clears them together', () => {
    render(
      <PostsBrowser
        posts={[
          {
            id: 'task',
            title: 'Park cleanup',
            description: 'Help neighbors restore a community park.',
            location: 'Bidwell Park',
            imageUrl: null,
            createdAt: '2026-01-02T00:00:00.000Z',
            scheduledAt: '2026-02-02T10:00:00.000Z',
            maximumVolunteers: 5,
            currentVolunteers: 1,
            difficulty: 'EASY',
          },
        ]}
      />,
    )

    const search = screen.getByRole('searchbox', { name: 'Search posts' })
    fireEvent.change(search, { target: { value: 'unmatched' } })
    expect(screen.queryByRole('heading', { name: 'Park cleanup' })).toBeNull()
    fireEvent.change(search, { target: { value: 'neighbors' } })
    expect(screen.getByRole('heading', { name: 'Park cleanup' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Filters' }))
    expect(
      within(screen.getByRole('dialog')).queryByRole('searchbox'),
    ).toBeNull()
    fireEvent.change(screen.getByLabelText('Location'), {
      target: { value: 'park' },
    })
    fireEvent.change(screen.getByLabelText('Availability'), {
      target: { value: '4' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Apply filters' }))

    expect(screen.getByRole('button', { name: 'Location: park' })).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'At least 4 spots' }),
    ).toBeTruthy()
    expect(
      screen.getByRole('button', { name: 'Search: neighbors' }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))

    expect(screen.queryByRole('button', { name: 'Location: park' })).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'At least 4 spots' }),
    ).toBeNull()
    expect(
      screen.queryByRole('button', { name: 'Search: neighbors' }),
    ).toBeNull()
    expect(search).toHaveProperty('value', '')
    expect(screen.getByRole('heading', { name: 'Park cleanup' })).toBeTruthy()
  })
})
