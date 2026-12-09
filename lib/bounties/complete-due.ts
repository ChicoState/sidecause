import { prisma } from '../prisma'

const completionBatchSize = 50

/** Completes due bounties and awards each still-enrolled volunteer exactly once. */
export async function completeDueBounties(now = new Date()): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const dueBounties = await tx.$queryRaw<
      Array<{ id: string; expectedEndAt: Date }>
    >`
      SELECT "id", "expectedEndAt"
      FROM "Bounty"
      WHERE "status" IN ('OPEN', 'FULL')
        AND "expectedEndAt" IS NOT NULL
        AND "expectedEndAt" <= ${now}
        AND "xpReward" IS NOT NULL
      ORDER BY "expectedEndAt", "id"
      LIMIT ${completionBatchSize}
      FOR UPDATE SKIP LOCKED
    `

    for (const bounty of dueBounties) {
      const record = await tx.bounty.findUniqueOrThrow({
        where: { id: bounty.id },
        select: { xpReward: true },
      })
      const volunteers = await tx.bountyVolunteer.findMany({
        where: {
          bountyId: bounty.id,
          status: 'JOINED',
          xpAward: null,
        },
        select: { volunteerId: true },
      })

      for (const volunteer of volunteers) {
        const award = await tx.bountyVolunteer.updateMany({
          where: {
            bountyId: bounty.id,
            volunteerId: volunteer.volunteerId,
            status: 'JOINED',
            xpAward: null,
          },
          data: { xpAward: record.xpReward, xpAwardedAt: now },
        })
        if (award.count === 1) {
          await tx.user.update({
            where: { id: volunteer.volunteerId },
            data: { xp: { increment: record.xpReward! } },
          })
        }
      }

      await tx.bounty.update({
        where: { id: bounty.id },
        data: { status: 'FINISHED', finishedAt: bounty.expectedEndAt },
      })
    }

    return dueBounties.length
  })
}
