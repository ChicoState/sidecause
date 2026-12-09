import { describe, expect, it } from 'vitest'

import {
  calculateBountyXp,
  getBountyDifficulty,
  bountySkills,
} from '../../lib/bounty-xp'

describe('bounty skill catalog', () => {
  it('exposes the fixed skill names and XP multipliers', () => {
    expect(bountySkills).toEqual([
      { name: 'Manual Labor', multiplier: 1 },
      { name: 'Cooking and Food Service', multiplier: 1.2 },
      { name: 'Administrative Work', multiplier: 1.3 },
      { name: 'Caregiving', multiplier: 1.3 },
      { name: 'Construction', multiplier: 1.4 },
      { name: 'Mechanical Repair', multiplier: 1.5 },
      { name: 'Computer and IT', multiplier: 1.5 },
      { name: 'Plumbing', multiplier: 1.8 },
      { name: 'Electrical', multiplier: 2 },
    ])
  })
})

describe('calculateBountyXp', () => {
  const start = new Date('2026-11-30T10:00:00.000Z')

  it('uses Manual Labor when no skill is selected', () => {
    expect(
      calculateBountyXp(start, new Date('2026-11-30T11:00:00.000Z'), []),
    ).toBe(20)
  })

  it('multiplies the duration by every selected skill multiplier', () => {
    expect(
      calculateBountyXp(start, new Date('2026-11-30T12:00:00.000Z'), [
        'Cooking and Food Service',
        'Electrical',
      ]),
    ).toBe(96)
  })

  it('rounds fractional XP up to the next whole point', () => {
    expect(
      calculateBountyXp(start, new Date('2026-11-30T10:30:00.000Z'), [
        'Cooking and Food Service',
      ]),
    ).toBe(12)
  })

  it('rejects a non-positive duration and unknown skills', () => {
    expect(() => calculateBountyXp(start, start, [])).toThrow()
    expect(() =>
      calculateBountyXp(start, new Date('2026-11-30T11:00:00Z'), ['Other']),
    ).toThrow()
  })
})

describe('getBountyDifficulty', () => {
  it.each([
    [0, 'EASY'],
    [25, 'EASY'],
    [26, 'MEDIUM'],
    [35, 'MEDIUM'],
    [36, 'NORMAL'],
    [45, 'NORMAL'],
    [46, 'HARD'],
    [60, 'HARD'],
    [61, 'EXTRA_HARD'],
  ] as const)('maps %i XP to %s', (xp, difficulty) => {
    expect(getBountyDifficulty(xp)).toBe(difficulty)
  })
})
