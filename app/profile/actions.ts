'use server'

import { auth } from '../../auth'
import {
  validateDisplayName,
  validateProfileDescription,
} from '../../lib/auth/validation'
import { formatLocationLabel } from '../../lib/geomelon'
import { prisma } from '../../lib/prisma'
import { PROFILE_SKILLS } from '../../lib/profile-skills'
import type { DisplayNameFormState } from './form-state'
import type { ProfileDetailsFormState } from './profile-details-form-state'
import type { ProfileSkillsFormState } from './skills-form-state'

export async function updateDisplayNameAction(
  _previousState: DisplayNameFormState,
  formData: FormData,
): Promise<DisplayNameFormState> {
  const rawDisplayName = String(formData.get('displayName') ?? '')
  const values = { displayName: rawDisplayName.trim() }

  try {
    const session = await auth()
    if (!session?.user?.email) {
      return {
        error: 'Please sign in again before updating your display name.',
        success: '',
        values,
      }
    }

    const displayName = validateDisplayName(rawDisplayName)
    await prisma.user.update({
      where: { email: session.user.email },
      data: { displayName },
    })

    return {
      error: '',
      success: 'Display name saved.',
      values: { displayName },
    }
  } catch (error) {
    return {
      error:
        error instanceof Error && error.message.startsWith('Display name')
          ? error.message
          : 'We could not save your display name. Please try again.',
      success: '',
      values,
    }
  }
}

export async function updateProfileDetailsAction(
  _previousState: ProfileDetailsFormState,
  formData: FormData,
): Promise<ProfileDetailsFormState> {
  const rawLocation = String(formData.get('location') ?? '')
  const rawLocationId = String(formData.get('locationId') ?? '')
  const rawDescription = String(formData.get('description') ?? '')
  const values = {
    description: rawDescription.trim(),
    location: rawLocation.trim(),
  }

  try {
    const session = await auth()
    if (!session?.user?.email) {
      return {
        error: 'Please sign in again before updating your profile details.',
        success: '',
        values,
      }
    }

    const selectedLocation = rawLocationId
      ? await prisma.location.findUnique({ where: { id: rawLocationId } })
      : null
    if (rawLocationId && !selectedLocation) {
      return {
        error: 'Choose a location from the search results.',
        success: '',
        values,
      }
    }
    if (rawLocation.trim() && !selectedLocation) {
      return {
        error: 'Choose a location from the search results.',
        success: '',
        values,
      }
    }
    const description = validateProfileDescription(rawDescription)
    const location = selectedLocation
      ? formatLocationLabel(selectedLocation)
      : ''
    await prisma.user.update({
      where: { email: session.user.email },
      data: {
        description: description || null,
        location: location || null,
        locationId: selectedLocation?.id ?? null,
      },
    })

    return {
      error: '',
      success: 'Profile details saved.',
      values: { description: description || '', location },
    }
  } catch (error) {
    return {
      error:
        error instanceof Error &&
        (error.message.startsWith('Location') ||
          error.message.startsWith('Description'))
          ? error.message
          : 'We could not save your profile details. Please try again.',
      success: '',
      values,
    }
  }
}

export async function updateProfileSkillsAction(
  _previousState: ProfileSkillsFormState,
  formData: FormData,
): Promise<ProfileSkillsFormState> {
  const skills = [
    ...new Set(
      formData
        .getAll('skills')
        .filter((value): value is string => typeof value === 'string')
        .filter((value) => PROFILE_SKILLS.some((skill) => skill.id === value)),
    ),
  ]
  const values = { skills }

  try {
    const session = await auth()
    if (!session?.user?.email) {
      return {
        error: 'Please sign in again before updating your skills.',
        success: '',
        values,
      }
    }

    await prisma.user.update({
      where: { email: session.user.email },
      data: { skills },
    })

    return { error: '', success: 'Skills saved.', values }
  } catch {
    return {
      error: 'We could not save your skills. Please try again.',
      success: '',
      values,
    }
  }
}
