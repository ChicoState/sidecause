import { describe, expect, it } from 'vitest'

import { parseBountyCreationInput } from '../../lib/bounty-creation-input'

function validForm(skills: { name: string; level: string }[] = []) {
  const form = new FormData()
  form.set('title', 'Park cleanup')
  form.set('description', 'Pick up litter in the park.')
  form.set('location', 'City park')
  form.set('scheduledAt', '2099-06-01T10:00:00.000Z')
  form.set('expectedEndAt', '2099-06-01T11:00:00.000Z')
  form.set('maximumVolunteers', '4')
  form.set('payPerVolunteer', '0')

  if (skills.length === 0) {
    form.append('skillName', '')
    form.append('skillLevel', '')
  } else {
    for (const skill of skills) {
      form.append('skillName', skill.name)
      form.append('skillLevel', skill.level)
    }
  }

  form.append('equipmentName', '')
  form.append('equipmentLevel', '')
  return form
}

describe('parseBountyCreationInput fixed skills', () => {
  it('adds Manual Labor when the poster selects no skills', () => {
    const result = parseBountyCreationInput(validForm())

    expect('error' in result).toBe(false)
    if (!('error' in result)) {
      expect(result.skills).toEqual([
        { name: 'Manual Labor', level: 'REQUIRED' },
      ])
      expect(result.xpReward).toBe(20)
      expect(result.difficulty).toBe('EASY')
    }
  })

  it('accepts up to three skills from the fixed list', () => {
    const result = parseBountyCreationInput(
      validForm([
        { name: 'Cooking and Food Service', level: 'REQUIRED' },
        { name: 'Electrical', level: 'RECOMMENDED' },
      ]),
    )

    expect('error' in result).toBe(false)
    if (!('error' in result)) {
      expect(result.skills).toEqual([
        { name: 'Cooking and Food Service', level: 'REQUIRED' },
        { name: 'Electrical', level: 'RECOMMENDED' },
      ])
      expect(result.xpReward).toBe(48)
      expect(result.difficulty).toBe('HARD')
    }
  })

  it('rejects skills that are not in the fixed list', () => {
    const result = parseBountyCreationInput(
      validForm([{ name: 'Helicopter Repair', level: 'REQUIRED' }]),
    )

    expect(result).toEqual({
      error: 'Select skills from the fixed skill list.',
    })
  })

  it('rejects an expected end time that is not after the start', () => {
    const form = validForm()
    form.set('expectedEndAt', '2099-06-01T10:00:00.000Z')

    expect(parseBountyCreationInput(form)).toEqual({
      error: 'Choose an expected end time later than the start.',
    })
  })
})
