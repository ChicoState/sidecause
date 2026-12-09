import { randomUUID } from 'node:crypto'

import { afterAll, describe, expect, it } from 'vitest'

import { prisma } from '../../lib/prisma'
import { completeDueBounties } from '../../lib/bounties/complete-due'

const suffix = randomUUID()
const userIds = [
  `completion-poster-${suffix}`,
  `completion-joined-${suffix}`,
  `completion-withdrawn-${suffix}`,
]
const bountyIds = [
  `completion-open-${suffix}`,
  `completion-cancelled-${suffix}`,
]

afterAll(async () => {
  await prisma.bounty.deleteMany({ where: { id: { in: bountyIds } } })
  await prisma.user.deleteMany({ where: { id: { in: userIds } } })
  await prisma.$disconnect()
})

describe('automatic bounty completion', () => {
  it('finishes due work and awards only joined volunteers once', async () => {
    const now = new Date()
    const scheduledAt = new Date(now.getTime() - 2 * 60 * 60 * 1000)
    const expectedEndAt = new Date(now.getTime() - 60 * 60 * 1000)

    for (const id of userIds) {
      await prisma.user.create({
        data: {
          id,
          email: `${id}@example.test`,
          displayName: 'Completion Test',
          passwordHash: 'not-a-real-password-hash',
        },
      })
    }

    await prisma.bounty.create({
      data: {
        id: bountyIds[0],
        title: 'Due test bounty',
        description: 'Integration test record',
        locationLabel: 'Test location',
        scheduledAt,
        expectedEndAt,
        xpReward: 40,
        maxVolunteers: 2,
        payPerVolunteer: 0,
        difficulty: 'NORMAL',
        posterId: userIds[0],
        volunteerAttendances: {
          create: [
            { volunteerId: userIds[1] },
            {
              volunteerId: userIds[2],
              status: 'WITHDRAWN',
              withdrawnAt: scheduledAt,
            },
          ],
        },
      },
    })
    await prisma.bounty.create({
      data: {
        id: bountyIds[1],
        title: 'Cancelled test bounty',
        description: 'Integration test record',
        locationLabel: 'Test location',
        scheduledAt,
        expectedEndAt,
        xpReward: 40,
        maxVolunteers: 1,
        payPerVolunteer: 0,
        difficulty: 'NORMAL',
        status: 'CANCELLED',
        posterId: userIds[0],
        volunteerAttendances: { create: [{ volunteerId: userIds[1] }] },
      },
    })

    expect(await completeDueBounties(now)).toBe(1)
    expect(await completeDueBounties(now)).toBe(0)

    const completed = await prisma.bounty.findUniqueOrThrow({
      where: { id: bountyIds[0] },
      select: { status: true, finishedAt: true, volunteerAttendances: true },
    })
    expect(completed.status).toBe('FINISHED')
    expect(completed.finishedAt).toEqual(expectedEndAt)
    expect(
      completed.volunteerAttendances.find(
        (attendance) => attendance.volunteerId === userIds[1],
      ),
    ).toMatchObject({ xpAward: 40, xpAwardedAt: now })
    expect(
      completed.volunteerAttendances.find(
        (attendance) => attendance.volunteerId === userIds[2],
      ),
    ).toMatchObject({ xpAward: null, xpAwardedAt: null })

    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, xp: true },
    })
    expect(users.find((user) => user.id === userIds[1])?.xp).toBe(40)
    expect(users.find((user) => user.id === userIds[2])?.xp).toBe(0)

    const cancelled = await prisma.bounty.findUniqueOrThrow({
      where: { id: bountyIds[1] },
      select: { status: true, volunteerAttendances: true },
    })
    expect(cancelled.status).toBe('CANCELLED')
    expect(cancelled.volunteerAttendances[0]).toMatchObject({
      xpAward: null,
      xpAwardedAt: null,
    })
  })
})
