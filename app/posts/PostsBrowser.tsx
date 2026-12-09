'use client'

import { useState } from 'react'

import { FilterPopover } from './FilterPopover'
import type { PostCardData } from './post-data'
import {
  defaultPostFilters,
  filterPosts,
  sortPosts,
  type PostSortOrder,
} from './post-filters'
import { PostsList } from './PostsList'
import styles from './posts.module.css'

type ActiveFilterKey = 'search' | 'location' | 'availability' | 'sortOrder'

type ActiveFilter = { label: string } & (
  | { key: ActiveFilterKey }
  | { key: 'difficulty'; difficulty: PostCardData['difficulty'] }
)

type PostsBrowserProps = {
  posts: PostCardData[]
}

export function PostsBrowser({ posts }: PostsBrowserProps) {
  const [filters, setFilters] = useState(defaultPostFilters)
  const visiblePosts = sortPosts(filterPosts(posts, filters), filters.sortOrder)
  const activeFilters: ActiveFilter[] = []

  if (filters.search.trim()) {
    activeFilters.push({
      key: 'search',
      label: `Search: ${filters.search.trim()}`,
    })
  }
  if (filters.location.trim()) {
    activeFilters.push({
      key: 'location',
      label: `Location: ${filters.location.trim()}`,
    })
  }
  if (filters.availability !== null) {
    activeFilters.push({
      key: 'availability',
      label: `At least ${filters.availability} spots`,
    })
  }
  for (const difficulty of filters.difficulty) {
    activeFilters.push({
      key: 'difficulty',
      difficulty,
      label: `Difficulty: ${formatDifficulty(difficulty)}`,
    })
  }
  if (filters.sortOrder !== defaultPostFilters.sortOrder) {
    activeFilters.push({
      key: 'sortOrder',
      label: `Sort: ${formatSortOrder(filters.sortOrder)}`,
    })
  }

  function removeFilter(filter: ActiveFilter) {
    setFilters((current) => {
      if (filter.key === 'search') return { ...current, search: '' }
      if (filter.key === 'difficulty') {
        return {
          ...current,
          difficulty: current.difficulty.filter(
            (difficulty) => difficulty !== filter.difficulty,
          ),
        }
      }
      if (filter.key === 'location') return { ...current, location: '' }
      if (filter.key === 'availability')
        return { ...current, availability: null }
      return { ...current, sortOrder: defaultPostFilters.sortOrder }
    })
  }

  return (
    <>
      <div className={styles.controls} aria-label="Post browsing controls">
        <div className={styles.searchControl}>
          <input
            aria-label="Search posts"
            className={styles.searchInput}
            onChange={(event) => {
              const search = event.currentTarget.value
              setFilters((current) => ({ ...current, search }))
            }}
            placeholder="Search posts"
            type="search"
            value={filters.search}
          />
          <span aria-hidden="true" className={styles.searchIcon} />
        </div>
        <FilterPopover filters={filters} onApplyFilters={setFilters} />
      </div>
      {activeFilters.length > 0 && (
        <div className={styles.activeFilters} aria-label="Active filters">
          {activeFilters.map((filter) => (
            <button
              aria-label={filter.label}
              className={styles.filterChip}
              key={`${filter.key}-${filter.label}`}
              onClick={() => removeFilter(filter)}
              type="button"
            >
              {filter.label} ×
            </button>
          ))}
          <button
            className={styles.clearFiltersButton}
            onClick={() => setFilters(defaultPostFilters)}
            type="button"
          >
            Clear filters
          </button>
        </div>
      )}
      <div className={styles.listViewport}>
        <PostsList posts={visiblePosts} sortOrder={filters.sortOrder} />
      </div>
    </>
  )
}

function formatDifficulty(difficulty: PostCardData['difficulty']) {
  return difficulty
    .toLowerCase()
    .replace('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

function formatSortOrder(sortOrder: PostSortOrder) {
  return {
    newest: 'Most recent',
    oldest: 'Oldest',
    'earliest-event': 'Earliest event',
    'latest-event': 'Latest event',
  }[sortOrder]
}
