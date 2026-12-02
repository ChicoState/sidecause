import { describe, expect, it } from 'vitest'

import {
  filterProfileSkills,
  getProfileSkills,
  PROFILE_SKILLS,
} from '../../lib/profile-skills'

describe('profile skills', () => {
  it('provides the approved preset catalog', () => {
    expect(PROFILE_SKILLS).toHaveLength(42)
    expect(getProfileSkills(['lift-25-lbs'])[0].label).toBe('Can lift 25 lbs')
  })

  it('filters presets by label or category', () => {
    expect(filterProfileSkills('lift').map((skill) => skill.id)).toEqual([
      'lift-10-lbs',
      'lift-25-lbs',
      'lift-50-lbs',
    ])
    expect(filterProfileSkills('communication')).toHaveLength(4)
  })

  it('ignores unknown saved skill ids', () => {
    expect(
      getProfileSkills(['unknown', 'gardening']).map((skill) => skill.id),
    ).toEqual(['gardening'])
  })
})
