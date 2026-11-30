export type ProfilePostStatus = 'OPEN' | 'FULL' | 'FINISHED'

export type ProfilePostRecord = {
  id: string
  title: string
  status: ProfilePostStatus
  deadline: Date
  scheduledAt: Date
  relationship: 'CREATED' | 'ATTENDING'
}

export type ProfilePost = Omit<
  ProfilePostRecord,
  'relationship' | 'deadline' | 'scheduledAt'
> & {
  scheduledAt: string
}

export type ProfilePosts = {
  created: ProfilePost[]
  signedUp: ProfilePost[]
  completed: ProfilePost[]
}

export interface ProfilePostSource {
  listProfilePosts(userId: string): Promise<ProfilePostRecord[]>
}

const databaseSource: ProfilePostSource = {
  async listProfilePosts(userId) {
    const { prisma } = await import('../../lib/prisma')
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        postedBounties: {
          where: {
            OR: [
              { status: 'FINISHED' },
              {
                status: { in: ['OPEN', 'FULL'] },
                deadline: { gt: new Date() },
              },
            ],
          },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            title: true,
            status: true,
            deadline: true,
            scheduledAt: true,
          },
        },
        volunteerAttendances: {
          where: {
            status: 'JOINED',
            bounty: {
              OR: [
                { status: 'FINISHED' },
                {
                  status: { in: ['OPEN', 'FULL'] },
                  deadline: { gt: new Date() },
                },
              ],
            },
          },
          orderBy: { bounty: { scheduledAt: 'desc' } },
          select: {
            bounty: {
              select: {
                id: true,
                title: true,
                status: true,
                deadline: true,
                scheduledAt: true,
              },
            },
          },
        },
      },
    })

    if (!user) return []

    return [
      ...user.postedBounties.map((bounty) => ({
        ...bounty,
        status: bounty.status as ProfilePostStatus,
        relationship: 'CREATED' as const,
      })),
      ...user.volunteerAttendances.map(({ bounty }) => ({
        ...bounty,
        status: bounty.status as ProfilePostStatus,
        relationship: 'ATTENDING' as const,
      })),
    ]
  },
}

export async function getProfilePosts(
  userId: string,
  source: ProfilePostSource = databaseSource,
  now = new Date(),
): Promise<ProfilePosts> {
  const records = await source.listProfilePosts(userId)
  const posts: ProfilePosts = { created: [], signedUp: [], completed: [] }

  for (const record of records) {
    if (record.status !== 'FINISHED' && record.deadline <= now) continue

    const post: ProfilePost = {
      id: record.id,
      title: record.title,
      status: record.status,
      scheduledAt: record.scheduledAt.toISOString(),
    }

    if (record.relationship === 'CREATED') posts.created.push(post)
    else if (record.status === 'FINISHED') posts.completed.push(post)
    else posts.signedUp.push(post)
  }

  return posts
}
