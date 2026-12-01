ALTER TABLE "Bounty"
    ADD COLUMN "expectedEndAt" TIMESTAMP(3),
    ADD COLUMN "xpReward" INTEGER;

ALTER TABLE "BountyVolunteer"
    ADD COLUMN "xpAward" INTEGER,
    ADD COLUMN "xpAwardedAt" TIMESTAMP(3);

ALTER TABLE "Bounty"
    ADD CONSTRAINT "Bounty_expected_end_after_start"
        CHECK ("expectedEndAt" IS NULL OR "expectedEndAt" > "scheduledAt"),
    ADD CONSTRAINT "Bounty_xp_reward_positive"
        CHECK ("xpReward" IS NULL OR "xpReward" > 0);

ALTER TABLE "BountyVolunteer"
    ADD CONSTRAINT "BountyVolunteer_xp_award_fields"
        CHECK (
            ("xpAward" IS NULL AND "xpAwardedAt" IS NULL)
            OR ("xpAward" > 0 AND "xpAwardedAt" IS NOT NULL)
        );

DROP INDEX "Bounty_status_deadline_idx";

ALTER TABLE "Bounty"
    DROP COLUMN "deadline";

CREATE INDEX "Bounty_status_expectedEndAt_idx"
    ON "Bounty"("status", "expectedEndAt");
