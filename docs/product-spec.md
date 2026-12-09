# Sidecause v1 Product Specification

## Objective

Sidecause is a community-service bounty board. Anyone can browse open
opportunities. Signed-in members can post an opportunity, join one, and manage
the resulting volunteer work. Full and finished opportunities are visible to
their poster and active attendees.

The first release is deliberately small: a bounty is an unpaid, scheduled
opportunity for a bounded group of volunteers. It must make it easy to
discover a project, join it while places remain, and show that it was
finished.

## Users and access

| User             | Can do                                                                                                                                             |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Visitor          | Browse `OPEN` bounties.                                                                                                                            |
| Signed-in member | All visitor actions plus create, join, and withdraw from bounties. A member with active attendance can view that bounty when `FULL` or `FINISHED`. |
| Bounty poster    | All member actions plus cancel and optionally verify their bounties. A poster can view their own bounty when `FULL` or `FINISHED`.                 |

Authentication uses an email address, password, and public display name. Email
verification, password recovery, social sign-in, and moderation are out of
scope for v1. A user who loses their password cannot recover the account in
v1.

## Bounty lifecycle

```text
OPEN --join until full--> FULL
 ^                       |
 |-------withdraw--------|

OPEN or FULL --cancel--> CANCELLED
OPEN or FULL --expected end time elapses--> FINISHED
```

- A member may join an `OPEN` bounty before its scheduled start time while its
  attendance count is below `maxVolunteers`; the join changes it to `FULL`
  when the count reaches that limit. Sign-ups close when the bounty starts.
- A joined member may withdraw. Withdrawing from a `FULL` bounty returns it to
  `OPEN`.
- A member may sign up for a bounty only once. After withdrawing, they cannot
  sign up for that bounty again.
- The bounty detail page provides a sign-up action for eligible volunteers.
  A visitor who selects it is sent to the sign-in page, where they can sign in
  or create an account. After authentication, they return to the same bounty
  detail page. Returning does not join them automatically; they select the
  bounty's sign-up action again to join.
- After joining, the bounty action changes to `Unenroll`. After withdrawing,
  it changes to disabled `Unenrolled`; that member cannot join the same bounty
  again.
- A successful sign-up creates a volunteer-attendance record linking the
  authenticated user and bounty. The relationship can be queried from either
  the bounty or user record.
- A bounty becomes `FINISHED` automatically when its expected end time elapses.
- A poster may optionally verify a finished bounty. Verification is separate
  from its status and does not affect XP awards.
- A poster may cancel an `OPEN` or `FULL` bounty, optionally supplying a
  cancellation reason.
- Published bounties cannot otherwise be edited.
- Public listings expose `OPEN` bounties. `FULL` and `FINISHED` detail pages
  are visible only to the poster and members with active attendance on that
  bounty. `CANCELLED` bounties are never visible. An `OPEN` or `FULL` bounty
  cannot be joined after its scheduled start time.

## Bounty data

Each bounty has:

- A required title and description.
- A required human-readable location label, such as a neighbourhood or a
  specific address.
- An optional picture reference. Store the image file in object storage and
  keep its storage key or URL on the bounty. A post may be created without an
  image. Accept JPEG, PNG, or WebP files up to 5 MB.
- Optional precise latitude and longitude, supplied together when the location
  is specific enough for a map point.
- A required scheduled start date and time and a required expected end date and
  time later than the start. The duration in hours between these timestamps is
  used to calculate task XP. Sign-ups close at the scheduled start time; the
  expected end time automatically completes the bounty.
- A required positive maximum volunteer count.
- A non-negative monetary amount paid per volunteer, stored with two decimal
  places.
- A difficulty derived from the bounty's calculated XP and shown read-only to
  the poster: `EASY`, `MEDIUM`, `NORMAL`, `HARD`, or `EXTRA_HARD`.
- Up to three skill requirements selected from the fixed catalog below and up
  to three named equipment
  requirements, each marked `REQUIRED` or `RECOMMENDED`.
- The poster, zero or more attending volunteers, status, creation time, finish
  time, optional verification time, and optional cancellation reason.

The fixed skill catalog and XP multipliers are:

| Skill                    | XP multiplier |
| ------------------------ | ------------: |
| Manual Labor             |          1.0× |
| Cooking and Food Service |          1.2× |
| Administrative Work      |          1.3× |
| Caregiving               |          1.3× |
| Construction             |          1.4× |
| Mechanical Repair        |          1.5× |
| Computer and IT          |          1.5× |
| Plumbing                 |          1.8× |
| Electrical               |          2.0× |

The post form displays the fixed skill catalog and multipliers. If no skill is
specified, the server applies Manual Labor as the XP skill automatically; the
poster is not required to select it. When multiple skills are specified, all
their multipliers are multiplied together.

Volunteer sign-ups are stored in the relational `BountyVolunteer` table, with
foreign keys to both `User` and `Bounty`. The composite key prevents duplicate
sign-ups, and each model exposes the relation so joined bounties can be queried
from either side. The authenticated user ID comes from the server session; it
is never accepted from the sign-up form or request body.

Display names are public where a poster or attendee is shown. The poster's
account email is available only to the poster and authenticated volunteers
with active attendance on that bounty; withdrawing immediately revokes access.
Email addresses, password hashes, and
authentication/session data are never included in public responses.

## Experience progression

Members have a lifetime `xp` total stored on their account. Level is derived
server-side from XP: level 1 starts at 0 XP, and each additional 100 XP adds
one level. For a bounty, calculate XP as `ceil(20 × T × S1 × S2 × …)`, where
`T` is its duration in hours and each `S` is a selected skill's multiplier. If
no skill is specified, use the Manual Labor multiplier. Difficulty is derived
from the resulting whole XP amount:

| Difficulty   | Calculated XP |
| ------------ | ------------: |
| `EASY`       |    25 or less |
| `MEDIUM`     |         26–35 |
| `NORMAL`     |         36–45 |
| `HARD`       |         46–60 |
| `EXTRA_HARD` |    61 or more |

When the expected end time elapses, a server-side scheduled process marks the
bounty `FINISHED` and awards its XP once to each volunteer still enrolled at
that time. A canceled or deleted bounty receives no XP. Clients cannot choose
a user or directly submit an XP award. The signed-in profile displays the
member's current level and total XP.

## Application boundary and API contract

Use the Next.js App Router only; `pages/` remains unused. Public reads remain
available without a session. Every mutation requires an authenticated session
and performs authorization on the server.

All API errors use this response shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "An expected end time is required.",
    "details": {}
  }
}
```

Validation failures return `422`; unauthenticated requests `401`; unauthorized
requests `403`; missing or non-public resources `404`; and lifecycle conflicts
(such as simultaneous attempts to take the final place) `409`. Internal errors never reveal
implementation details.

| Operation                                | Contract                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/bounties`                      | Public, paginated list of `OPEN` bounties. Supports `page`, `pageSize`, and location filtering defined during implementation. Returns `{ data, pagination }`.                                                                                                                                                                                                                                                           |
| `POST /api/bounties`                     | Authenticated multipart creation. Accepts title, description, location, optional coordinates, scheduled start and expected end times, maximum capacity, per-volunteer pay, up to three fixed-catalog skills and three equipment requirements, and an optional image file. Difficulty and XP are calculated server-side. Poster identity and contact email come from the session. Returns the created bounty with `201`. |
| `GET /api/bounties/:id`                  | Public for `OPEN`; for `FULL` or `FINISHED`, poster and active attendees only. Hidden or unauthorized resources return `404`. Public responses never contain poster contact information.                                                                                                                                                                                                                                |
| `GET /api/bounties/:id/poster-contact`   | Poster or authenticated active attendee only. Returns the poster's permitted contact information.                                                                                                                                                                                                                                                                                                                       |
| `POST /api/bounties/:id/volunteers`      | Authenticated. Atomically joins an open bounty before its start time when capacity remains.                                                                                                                                                                                                                                                                                                                             |
| `DELETE /api/bounties/:id/volunteers/me` | Joined volunteer only. Withdraws and returns a full bounty to `OPEN`.                                                                                                                                                                                                                                                                                                                                                   |
| `POST /api/bounties/:id/verification`    | Poster only. Marks a finished bounty verified.                                                                                                                                                                                                                                                                                                                                                                          |
| `POST /api/bounties/:id/cancellation`    | Poster only. Cancels an open or full bounty; body may include `reason`.                                                                                                                                                                                                                                                                                                                                                 |

Inputs are validated at route-handler boundaries. Internal services receive
trusted, typed inputs. State-changing operations must be transactional so
concurrent joins cannot exceed `maxVolunteers` or duplicate XP awards. The
scheduled completion process must be safe to retry and award each volunteer at
most once per bounty.

## Commands

```sh
npm ci
npm run docker:up
npm run dev
npm run verify
npm run test:smoke
```

Once application tests exist, use `npm run test:integration` and `npm run
test:e2e` for relevant changes. Do not add placeholder tests merely to make
those commands pass.

## Project structure

```text
app/                 App Router pages, layouts, and route handlers
prisma/              Prisma schema and reviewed migrations
tests/unit/          Pure domain and validation tests
tests/integration/   PostgreSQL-backed route and persistence tests
tests/e2e/           Browser tests for public browsing and member workflows
docs/                Product specification, decisions, and implementation plans
```

## Boundaries

- Always: validate external input at API boundaries, enforce authorization on
  the server, run relevant tests, and keep user data account-scoped.
- Ask first: add dependencies, create or modify Prisma migrations, change
  authentication providers, alter API contracts, or enable payments, uploads,
  moderation, email verification, or recovery.
- Never: expose private user data, trust client-supplied ownership, status,
  difficulty, XP, or completion, commit credentials, or make cancelled
  bounties public.

## Success criteria

- A visitor can view a paginated list and detail pages for open bounties.
- A poster or active attendee can view a full or finished bounty's detail page.
- A member can register, sign in, create a bounty, and join one open bounty
  while capacity remains.
- A joined volunteer can withdraw; concurrent joins never exceed a bounty's
  maximum volunteer count.
- A bounty completes automatically at its expected end time; the poster may
  cancel an open or full bounty and optionally verify a finished one.
- Bounty XP and difficulty are calculated from duration and fixed skill
  multipliers, and eligible volunteers receive XP once at completion.
- All invalid or unauthorized requests follow the documented error contract.

## Explicitly deferred

- Payments.
- Bounty editing, proof uploads, comments, reporting, and moderation.
- Email verification, password recovery, social sign-in, and organization
  accounts.
