# Sidecause v1 Implementation Plan

## Overview

Implement Sidecause in small, testable vertical slices. The product contract in
[`product-spec.md`](product-spec.md) is the source of truth. Each schema and
API task must preserve the documented public/hidden status boundary, capacity
limit, per-volunteer pay, attendee-contact privacy boundary, and calculated XP
and difficulty rules.

## Architecture decisions

- Use the Next.js App Router; do not create parallel Pages Router features.
- Use Auth.js with email-and-password credentials and Prisma/PostgreSQL-backed
  user records. Passwords are stored only as secure hashes.
- Expose REST-style route handlers with a single structured error shape.
- Use transactions or an equivalent guarded conditional update for joins so
  concurrent requests cannot exceed a bounty's maximum volunteer capacity.

## Task list

### Phase 1: Application and account foundation

#### Task 1: Create the App Router shell

**Acceptance criteria:**

- [ ] The app has a root layout, public landing page, and global styles.
- [ ] `npm run dev`, linting, formatting, and type checking work.
- [ ] `pages/` has no application implementation.

**Verify:** `npm run verify`; manually load the landing page.

**Dependencies:** None.

**Likely files:** `app/layout.tsx`, `app/page.tsx`, `app/globals.css`.

#### Task 2: Add registration and session authentication

**Acceptance criteria:**

- [ ] A member can register with display name, unique email, and password.
- [ ] Passwords are securely hashed and never returned by application APIs.
- [ ] A member can sign in and sign out; visitors cannot perform mutations.

**Verify:** Unit tests for credential validation and hashing; browser test for
registration and sign-in.

**Dependencies:** Task 1; approval of the authentication dependency and first
Prisma migration.

**Likely files:** `auth.ts`, `app/api/auth/[...nextauth]/route.ts`,
`proxy.ts`, `prisma/schema.prisma`, authentication pages and tests.

### Checkpoint: accounts

- [ ] A public page is accessible without a session.
- [ ] Protected mutation attempts return the documented `401` error.
- [ ] The migration is reviewed and no secrets are committed.

### Phase 2: Publish and browse bounties

#### Task 3: Define and migrate the scheduled, capacity-based bounty domain

**Acceptance criteria:**

- [ ] The schema represents locations, scheduled start and expected end times,
      maximum capacity, per-volunteer pay, lifecycle status, poster,
      automatic completion, verification, and cancellation reason.
- [ ] Difficulty is stored as a server-derived value from `EASY`, `MEDIUM`,
      `NORMAL`, `HARD`, or `EXTRA_HARD`; posters cannot set or edit it.
- [ ] A volunteer-attendance relation makes one attendance record per member
      and bounty unambiguous, and supports an attendee list.
- [ ] Skill requirements reference the fixed skill catalog; equipment
      requirements retain a `REQUIRED` or `RECOMMENDED` designation.
- [ ] XP awards can be recorded once per bounty and volunteer so retries
      cannot duplicate profile XP.
- [ ] A migration is reviewed and applies to local PostgreSQL.

**Verify:** `npm run prisma:validate`; run the reviewed development migration;
integration tests for persistence constraints.

**Dependencies:** Task 2 and explicit approval for the migration.

**Likely files:** `prisma/schema.prisma`, `prisma/migrations/*`, domain types,
integration tests.

#### Task 4: Create and list public scheduled bounties

**Acceptance criteria:**

- [ ] An authenticated member can create a valid open bounty with scheduled
      start and expected end times, maximum capacity, per-volunteer pay, and
      skill/equipment requirements.
- [ ] The posts page shows the create button to signed-in members.
- [ ] A fixed server-owned skill catalog contains Manual Labor (1.0×), Cooking
      and Food Service (1.2×), Administrative Work (1.3×), Caregiving (1.3×),
      Construction (1.4×), Mechanical Repair (1.5×), Computer and IT (1.5×),
      Plumbing (1.8×), and Electrical (2.0×). Posters cannot add custom
      skills.
- [ ] The create form displays each fixed skill and its multiplier and
      supports up to three skill and three equipment requirements, each marked
      `REQUIRED` or `RECOMMENDED`, plus an optional image upload. If no skill
      is selected, the server applies Manual Labor automatically; the poster
      does not have to select it.
- [ ] The form accepts an expected end time later than the scheduled start
      time and does not ask for a signup deadline or difficulty selection.
- [ ] The server calculates XP as `ceil(20 × durationHours × product of the
selected skill multipliers)` and derives a read-only difficulty from the
      rounded XP amount.
- [ ] The create form shows calculated XP and difficulty before publishing;
      the poster cannot edit difficulty.
- [ ] A successful create returns the member to `/posts` in the same tab, and
      the new open bounty appears in the listing.
- [ ] The post detail page displays calculated XP and derived difficulty on a
      five-step scale between volunteer count and pay.
- [ ] Visitors can browse a paginated list of `OPEN` bounties.
- [ ] A poster or active attendee can view a `FULL` or `FINISHED` bounty's
      detail page; other viewers cannot.
- [ ] Cancelled bounties never appear in list or detail responses.
- [ ] Public responses never include the poster's email; it is included only
      for the poster and authenticated volunteers with active attendance.
      Withdrawal immediately revokes access.

**Verify:** Unit tests for input schemas, XP calculation, rounding, and
difficulty boundaries; integration tests for API contracts; browser test for
browse and create flows.

**Dependencies:** Task 3.

**Likely files:** bounty validation/domain service, route handlers, list/detail
pages and components, unit/integration/e2e tests.

### Checkpoint: publishing and discovery

- [ ] Public read paths work while signed out.
- [ ] Validation and authorization errors use the specified shape.
- [ ] `npm run verify` and relevant integration/browser tests pass.

### Phase 3: Volunteer attendance and completion lifecycle

#### Task 5: Join and withdraw safely

**Acceptance criteria:**

- [x] The bounty detail page offers eligible volunteers a sign-up action. A
      signed-out visitor is sent to the sign-in page, can sign in or create an
      account, and returns to the same bounty detail page. Returning does not
      join them automatically; they must select `Sign up` again.
- [x] A member can join an open bounty before its scheduled start time while
      capacity remains.
- [x] The sign-up operation takes the volunteer ID from the authenticated
      server session, creates one `BountyVolunteer` record linking that user
      and bounty, queryable through both the bounty's and user's attendance
      relations.
- [x] A duplicate, post-start, or over-capacity join returns `409` and does
      not exceed `maxVolunteers`.
- [x] After joining, the bounty action changes to `Unenroll`; selecting it
      withdraws the member. After withdrawal, the action is disabled and reads
      `Unenrolled`, because the member cannot rejoin that bounty.
- [x] A joined volunteer can withdraw; withdrawing from a full bounty returns
      it to `OPEN` and revokes access to the poster's contact information.

**Verify:** Concurrent integration test for last-slot join attempts; browser
test for join and withdrawal.

**Dependencies:** Task 4.

**Likely files:** attendance service, volunteer route handlers, bounty detail
UI, tests.

#### Task 6: Complete automatically, verify, and cancel

**Acceptance criteria:**

- [ ] A reliable server-side scheduled process marks an open or full bounty
      `FINISHED` when its expected end time elapses; the poster cannot mark it
      finished manually.
- [ ] Only the poster can optionally verify a finished bounty.
- [ ] Only the poster can cancel an open or full bounty with an optional
      reason.
- [ ] A canceled or deleted bounty is never completed or rewarded by the
      scheduled process.

**Verify:** Integration tests for due-bounty completion, cancellation/deletion
exclusion, safe scheduler retries, and verification authorization; browser test
for the poster/volunteer workflow.

**Dependencies:** Task 5.

**Likely files:** lifecycle service, route handlers, detail UI, tests.

### Checkpoint: v1 completion

- [ ] Each success criterion in the product spec passes via automated test or
      documented manual check.
- [ ] `npm run verify`, `npm run test:smoke`, and relevant application tests
      pass.
- [ ] Review the API contract, migration, and private-data exposure before
      release planning.

### Phase 4: Member progression

#### Task 7: Award task XP and show member progression

**Acceptance criteria:**

- [x] User accounts store a lifetime XP total defaulting to zero.
- [x] The signed-in profile displays total XP and the derived level.
- [ ] At expected end time, each volunteer still enrolled receives the
      bounty's calculated XP once; canceled or deleted bounties award no XP.
- [ ] The XP award and bounty completion are safe to retry and cannot create
      duplicate awards.
- [ ] XP calculation is `ceil(20 × durationHours × product of all selected
skill multipliers)`, with Manual Labor (1.0×) applied when no skill is
      selected.
- [ ] Difficulty is derived from rounded XP: Easy ≤25, Medium 26–35, Normal
      36–45, Hard 46–60, Extra Hard ≥61. The poster cannot submit or change
      difficulty or XP.

**Verify:** Unit tests for formula, ceil rounding, difficulty boundaries, and
level boundaries; integration tests for volunteer eligibility and exactly-once
awards; Prisma schema validation and the normal verification suite.

**Dependencies:** Tasks 2, 4, and 6; explicit approval for the account and
bounty migrations.

## Risks and mitigations

| Risk                                     | Impact                 | Mitigation                                                                                                             |
| ---------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Concurrent joins exceed capacity         | High                   | Use a transaction/conditional status update and test simultaneous last-slot joins.                                     |
| Poster contact information leaks         | High                   | Project public, poster, active-attendee, and withdrawn-attendee response shapes separately; test each access boundary. |
| Unverified email plus no recovery        | High user-support cost | Make the limitation explicit in registration UI; revisit verification/recovery before public launch.                   |
| Inappropriate or unsafe public posts     | High                   | Moderation is intentionally deferred; do not launch broadly until a reporting/moderation decision is made.             |
| End-time rewards run late or twice       | High                   | Use a reliable server-side scheduler, UTC timestamps, and an idempotent award record keyed by bounty and volunteer.    |
| Start/end times produce invalid duration | Medium                 | Validate expected end is later than start and calculate duration from stored UTC timestamps.                           |

## Approval gates

Before Task 2: approve the Auth.js credential implementation and its dependency
changes. Before Task 3: approve the User, Bounty, and XP-award Prisma migration.
Before release, select a hosting-compatible scheduler for automatic completion
and XP awards. Before a public launch: choose account recovery/verification
and moderation policies.
