import { describe, expect, it } from 'vitest'

import { getPostBackLink } from '../../app/posts/[id]/back-link'

describe('getPostBackLink', () => {
  it('returns to the profile only for profile-originated post links', () => {
    expect(getPostBackLink('profile')).toEqual({
      href: '/profile',
      label: 'Back to profile',
    })
  })

  it('uses the posts list as its safe fallback', () => {
    expect(getPostBackLink('https://example.com')).toEqual({
      href: '/posts',
      label: 'Back to posts',
    })
  })
})
