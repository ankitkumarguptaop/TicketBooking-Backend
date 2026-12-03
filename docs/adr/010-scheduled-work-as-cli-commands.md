# 010. Scheduled work as CLI commands, with one in-app sweep for holds

- **Status:** Accepted (supersedes 007)
- **Date:** 2026-12-03
- **Context:** identity-and-access-management, booking-management

## Context
ADR 007 ran identity housekeeping on an in-process timer. Booking now needs a
second recurring job, freeing seats of holds older than 10 minutes, and that
one is user-visible: a stuck hold blocks a seat for everyone. The planned
RabbitMQ delayed message per hold (REQUIREMENTS §6.1) is not built yet.

## Options
1. **More in-process timers.** Nothing new to deploy; every instance runs them.
2. **nest-commander CLI commands run by cron / a k8s CronJob.**
3. **RabbitMQ delayed messages now.**

## Decision
Option 2 for housekeeping (`npm run purge:expired-sessions -- --retention-days
30`) and for hold expiry (`npm run expire:booking-holds`). Because a stuck
hold is visible, the API also runs the same `ExpireBookingHoldsHandler` every
`BOOKING_HOLD_SWEEP_SECONDS` (default 60, `0` turns it off when cron is used).
Each hold expires in its own transaction; a booking confirmed in between makes
that save fail on its `version` column and the sweep moves on.

## Consequences
- Jobs are testable and runnable by hand; no timer state in the API.
- **Cost:** a seat can stay held up to one sweep interval past its 10 minutes.
- **Cost:** the CLI process has no Socket.IO server, so seat-map viewers only
  see CLI-expired seats on their next fetch; the in-app sweep pushes updates.
- Revisit in Phase 3: one delayed RabbitMQ message per hold replaces the sweep.
