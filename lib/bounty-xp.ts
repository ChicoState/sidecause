export const bountySkills = [
  { name: 'Manual Labor', multiplier: 1 },
  { name: 'Cooking and Food Service', multiplier: 1.2 },
  { name: 'Administrative Work', multiplier: 1.3 },
  { name: 'Caregiving', multiplier: 1.3 },
  { name: 'Construction', multiplier: 1.4 },
  { name: 'Mechanical Repair', multiplier: 1.5 },
  { name: 'Computer and IT', multiplier: 1.5 },
  { name: 'Plumbing', multiplier: 1.8 },
  { name: 'Electrical', multiplier: 2 },
] as const

export type BountySkillName = (typeof bountySkills)[number]['name']

export type BountyDifficulty =
  'EASY' | 'MEDIUM' | 'NORMAL' | 'HARD' | 'EXTRA_HARD'

const multipliers = new Map<string, number>(
  bountySkills.map(({ name, multiplier }) => [name, multiplier] as const),
)

export function calculateBountyXp(
  start: Date,
  expectedEnd: Date,
  selectedSkills: readonly string[],
): number {
  const durationMs = expectedEnd.getTime() - start.getTime()
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(expectedEnd.getTime()) ||
    durationMs <= 0
  ) {
    throw new Error('Expected end time must be later than the start time.')
  }

  const skills = selectedSkills.length > 0 ? selectedSkills : ['Manual Labor']
  if (new Set(skills).size !== skills.length) {
    throw new Error('A skill can only be selected once.')
  }

  const skillMultiplier = skills.reduce((product, skill) => {
    const multiplier = multipliers.get(skill)
    if (multiplier === undefined) {
      throw new Error('Select skills from the fixed skill list.')
    }
    return product * multiplier
  }, 1)

  const durationHours = durationMs / 3_600_000
  const xp = Math.ceil(20 * durationHours * skillMultiplier)
  if (!Number.isSafeInteger(xp) || xp <= 0) {
    throw new Error('The calculated XP amount is outside the supported range.')
  }

  return xp
}

export function getBountyDifficulty(xp: number): BountyDifficulty {
  if (!Number.isSafeInteger(xp) || xp < 0) {
    throw new Error('XP must be a non-negative safe integer.')
  }

  if (xp <= 25) return 'EASY'
  if (xp <= 35) return 'MEDIUM'
  if (xp <= 45) return 'NORMAL'
  if (xp <= 60) return 'HARD'
  return 'EXTRA_HARD'
}
