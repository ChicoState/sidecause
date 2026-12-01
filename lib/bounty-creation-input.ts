import {
  bountySkills,
  calculateBountyXp,
  getBountyDifficulty,
} from './bounty-xp'

export const maxBountyImageBytes = 5 * 1024 * 1024

const imageTypes = {
  'image/jpeg': { extension: 'jpg', signature: [0xff, 0xd8, 0xff] },
  'image/png': {
    extension: 'png',
    signature: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  },
  'image/webp': { extension: 'webp', signature: [0x52, 0x49, 0x46, 0x46] },
} as const

type Requirement = { name: string; level: 'REQUIRED' | 'RECOMMENDED' }

export type BountyCreationInput = {
  title: string
  description: string
  location: string
  scheduledAt: Date
  expectedEndAt: Date
  latitude: number | null
  longitude: number | null
  maximumVolunteers: number
  payPerVolunteer: string
  xpReward: number
  difficulty: ReturnType<typeof getBountyDifficulty>
  skills: Requirement[]
  equipment: Requirement[]
}

export function parseBountyCreationInput(
  formData: FormData,
): BountyCreationInput | { error: string } {
  const title = getText(formData, 'title').trim()
  const description = getText(formData, 'description').trim()
  const location = getText(formData, 'location').trim()
  const scheduledAt = parseDate(getText(formData, 'scheduledAt'))
  const expectedEndAt = parseDate(getText(formData, 'expectedEndAt'))
  const latitudeValue = getText(formData, 'latitude').trim()
  const longitudeValue = getText(formData, 'longitude').trim()
  const latitude = latitudeValue ? Number(latitudeValue) : null
  const longitude = longitudeValue ? Number(longitudeValue) : null
  const maximumVolunteers = Number(getText(formData, 'maximumVolunteers'))
  const payPerVolunteer = getText(formData, 'payPerVolunteer')
  const parsedSkills = parseRequirements(formData, 'skill')
  const equipment = parseRequirements(formData, 'equipment')

  if (!title || title.length > 200) {
    return { error: 'Enter a title up to 200 characters.' }
  }
  if (!description || description.length > 10000) {
    return { error: 'Enter a description up to 10,000 characters.' }
  }
  if (!location || location.length > 500) {
    return { error: 'Enter a location up to 500 characters.' }
  }
  if (!scheduledAt || scheduledAt <= new Date()) {
    return { error: 'Choose a future start time.' }
  }
  if (!expectedEndAt || expectedEndAt <= scheduledAt) {
    return { error: 'Choose an expected end time later than the start.' }
  }
  if (
    (latitudeValue && !longitudeValue) ||
    (!latitudeValue && longitudeValue)
  ) {
    return { error: 'Coordinates must include both latitude and longitude.' }
  }
  if (
    latitude !== null &&
    (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
  ) {
    return { error: 'Enter a valid latitude.' }
  }
  if (
    longitude !== null &&
    (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)
  ) {
    return { error: 'Enter a valid longitude.' }
  }
  if (!Number.isSafeInteger(maximumVolunteers) || maximumVolunteers < 1) {
    return { error: 'Maximum volunteers must be a positive whole number.' }
  }
  if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(payPerVolunteer)) {
    return { error: 'Enter a non-negative pay amount with up to two decimals.' }
  }
  if ('error' in parsedSkills) return parsedSkills
  if ('error' in equipment) return equipment

  const allowedSkills = new Set<string>(bountySkills.map(({ name }) => name))
  if (parsedSkills.some(({ name }) => !allowedSkills.has(name))) {
    return { error: 'Select skills from the fixed skill list.' }
  }
  const skills =
    parsedSkills.length > 0
      ? parsedSkills
      : [{ name: 'Manual Labor', level: 'REQUIRED' as const }]
  const xpReward = calculateBountyXp(
    scheduledAt,
    expectedEndAt,
    skills.map(({ name }) => name),
  )

  return {
    title,
    description,
    location,
    scheduledAt,
    expectedEndAt,
    latitude,
    longitude,
    maximumVolunteers,
    payPerVolunteer,
    xpReward,
    difficulty: getBountyDifficulty(xpReward),
    skills,
    equipment,
  }
}

export async function validateBountyImage(
  file: File,
): Promise<{ extension: string; body: Uint8Array } | null> {
  if (file.size > maxBountyImageBytes) return null
  const type = imageTypes[file.type as keyof typeof imageTypes]
  if (!type) return null

  const body = new Uint8Array(await file.arrayBuffer())
  if (!type.signature.every((byte, index) => body[index] === byte)) return null
  if (
    file.type === 'image/webp' &&
    new TextDecoder().decode(body.slice(8, 12)) !== 'WEBP'
  ) {
    return null
  }

  return { extension: type.extension, body }
}

function parseRequirements(
  formData: FormData,
  prefix: 'skill' | 'equipment',
): Requirement[] | { error: string } {
  const names = formData.getAll(`${prefix}Name`)
  const levels = formData.getAll(`${prefix}Level`)
  if (names.length > 3 || levels.length > 3 || names.length !== levels.length) {
    return { error: `Add up to three ${prefix} items.` }
  }

  const results: Requirement[] = []
  const seen = new Set<string>()
  for (let index = 0; index < names.length; index += 1) {
    const rawName = names[index]
    const rawLevel = levels[index]
    if (typeof rawName !== 'string' || typeof rawLevel !== 'string') {
      return { error: `Enter valid ${prefix} requirements.` }
    }

    const name = rawName.trim()
    if (!name && !rawLevel) continue
    if (
      !name ||
      name.length > 100 ||
      (rawLevel !== 'REQUIRED' && rawLevel !== 'RECOMMENDED')
    ) {
      return { error: `Enter a name and level for each ${prefix}.` }
    }

    const normalizedName = name.toLocaleLowerCase('en-US')
    if (seen.has(normalizedName)) {
      return { error: `Each ${prefix} must have a unique name.` }
    }
    seen.add(normalizedName)
    results.push({ name, level: rawLevel })
  }

  return results
}

function getText(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value : ''
}

function parseDate(value: string): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}
