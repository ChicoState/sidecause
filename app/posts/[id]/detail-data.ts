import { canViewBounty } from '../../../lib/bounty-visibility'

export type PostRequirement = {
  name: string
  level: 'REQUIRED' | 'RECOMMENDED'
}

export type PostDifficulty =
  'EASY' | 'MEDIUM' | 'NORMAL' | 'HARD' | 'EXTRA_HARD'

export type PostDetailData = {
  id: string
  title: string
  description: string
  location: string
  imageUrl: string | null
  status: 'OPEN' | 'FULL' | 'FINISHED'
  scheduledAt: Date
  expectedEndAt: Date | null
  payPerVolunteer: number
  xpReward: number | null
  difficulty: PostDifficulty
  maximumVolunteers: number
  currentVolunteers: number
  posterName: string
  posterEmail: string | null
  viewerAttendance: 'JOINED' | 'WITHDRAWN' | null
  canSignUp: boolean
  skills: PostRequirement[]
  equipment: PostRequirement[]
}

export interface PostDetailSource {
  findAccessiblePost(
    id: string,
    viewerId: string | null,
  ): Promise<PostDetailData | null>
}

const databaseSource: PostDetailSource = {
  async findAccessiblePost(id, viewerId) {
    const { prisma } = await import('../../../lib/prisma')
    const now = new Date()
    const bounty = await prisma.bounty.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        expectedEndAt: true,
        xpReward: true,
        posterId: true,
        title: true,
        description: true,
        locationLabel: true,
        imageUrl: true,
        scheduledAt: true,
        payPerVolunteer: true,
        difficulty: true,
        maxVolunteers: true,
        poster: { select: { displayName: true } },
        volunteerAttendances: {
          where: { volunteerId: viewerId ?? '' },
          select: { status: true },
          take: 1,
        },
        skillRequirements: { select: { name: true, level: true } },
        equipmentRequirements: { select: { name: true, level: true } },
        _count: {
          select: {
            volunteerAttendances: {
              where: { status: 'JOINED' },
            },
          },
        },
      },
    })

    if (!bounty) {
      return null
    }
    if (
      bounty.status !== 'OPEN' &&
      bounty.status !== 'FULL' &&
      bounty.status !== 'FINISHED'
    ) {
      return null
    }

    const viewerAttendance = bounty.volunteerAttendances[0]?.status ?? null
    const currentVolunteers = bounty._count.volunteerAttendances
    if (
      !canViewBounty({
        status: bounty.status,
        scheduledAt: bounty.scheduledAt,
        expectedEndAt: bounty.expectedEndAt,
        posterId: bounty.posterId,
        viewerId,
        viewerAttendance,
        currentVolunteers,
        maximumVolunteers: bounty.maxVolunteers,
        now,
      })
    ) {
      return null
    }

    const viewerIsPoster = viewerId !== null && bounty.posterId === viewerId
    const viewerIsActiveAttendee = viewerAttendance === 'JOINED'
    const posterEmail =
      viewerIsPoster || viewerIsActiveAttendee
        ? ((
            await prisma.user.findUnique({
              where: { id: bounty.posterId },
              select: { email: true },
            })
          )?.email ?? null)
        : null

    return {
      id: bounty.id,
      title: bounty.title,
      description: bounty.description,
      location: bounty.locationLabel,
      imageUrl: getSafeImageUrl(bounty.imageUrl),
      status: bounty.status,
      scheduledAt: bounty.scheduledAt,
      expectedEndAt: bounty.expectedEndAt,
      payPerVolunteer: Number(bounty.payPerVolunteer),
      xpReward: bounty.xpReward,
      difficulty: bounty.difficulty,
      maximumVolunteers: bounty.maxVolunteers,
      currentVolunteers,
      posterName: bounty.poster.displayName,
      posterEmail,
      viewerAttendance,
      canSignUp:
        bounty.status === 'OPEN' &&
        bounty.expectedEndAt !== null &&
        bounty.scheduledAt > now &&
        currentVolunteers < bounty.maxVolunteers,
      skills: bounty.skillRequirements,
      equipment: bounty.equipmentRequirements,
    }
  },
}

export async function getAccessiblePostDetail(
  id: string,
  viewerId: string | null,
  source: PostDetailSource = databaseSource,
): Promise<PostDetailData | null> {
  return source.findAccessiblePost(id, viewerId)
}

function getSafeImageUrl(imageUrl: string | null): string | null {
  if (!imageUrl) return null
  if (imageUrl.startsWith('/') && !imageUrl.startsWith('//')) return imageUrl

  try {
    const parsedImageUrl = new URL(imageUrl)
    return parsedImageUrl.protocol === 'https:' ? imageUrl : null
  } catch {
    return null
  }
}
