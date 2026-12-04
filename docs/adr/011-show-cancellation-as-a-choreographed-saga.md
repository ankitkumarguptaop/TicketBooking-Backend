# 011. Cancel a show with a choreographed saga that fans out per booking

- **Status:** Proposed
- **Date:** 2026-12-04
- **Context:** catalog-management, booking-management (payment and notification later)

## Context
An admin can cancel a scheduled show. Catalog owns the show; booking owns
the seats, holds and bookings, and later payment owns the money. A
cancellation has to stop all further sales at once, release unpaid holds,
and refund every paid booking in full, without one transaction spanning
modules (ADR 001) and without a crash or a redelivered message losing or
duplicating a refund. A popular show can have hundreds of bookings.

Booking also needs to know which shows exist and can still be sold. Until
now it asked catalog through the `ShowCatalog` port on every seat-map read
and hold, and copied seats in on first read.

## Options
1. **Synchronous calls.** Catalog's cancel handler calls booking to cancel
   every booking. One request does everything. But the two modules share a
   transaction they can't share, a failure halfway leaves some bookings
   refunded and others not, and it cannot survive the Phase 5 split.
2. **Orchestrator.** A saga state machine (in catalog or a new module)
   sends a command per step and tracks replies. Explicit and observable,
   but this saga only moves forward (a cancelled show never comes back),
   so there are no compensations to orchestrate. It would be a lot of code
   for a sequence of retries.
3. **Choreography with a fan-out (chosen).** Every module reacts to events
   through the outbox and inbox (ADR 009):
   - catalog: `Show.cancel()` → `ShowCancelled`
   - booking, one transaction (`StopShowSalesProcessor`): mark its copy of
     the show cancelled, withdraw every free seat, read the bookings to
     settle *after* that, write one `CancelBookingForShow` command per
     booking to its own outbox
   - booking, one transaction per booking (`CancelBookingForShowProcessor`):
     `Booking.cancelForShow()` → `BookingCancelled` (full refund),
     `BookingHoldReleased` (unpaid hold) or `BookingRefundIncreased`
     (top-up of an earlier partial refund)
   - payment / notification consume those events (Phase 4)

## Decision
Option 3. Booking keeps its own copy of each show (`bookable_show`), built
from `ShowScheduled` (which now carries the seat and price snapshot) and
`ShowCancelled`. Sales decisions read that copy, not catalog. Progress is
visible at `GET /shows/{show_uuid}/cancellation`, counted live.

## Consequences
- A crash at any point resumes where it stopped: every step is a local
  transaction with its messages in the same commit; every consumer is
  idempotent (inbox, plus `cancelled` being terminal and
  `cancelForShow()` doing nothing the second time).
- One failing booking is retried on its own; it can't roll back the other 299.
- The hold race is closed in the database: free seats are withdrawn before
  the bookings are read, so a concurrent hold either committed first (and is
  found) or fails its `WHERE status = available` update.
- Messages may arrive out of order: `ShowCancelled` before `ShowScheduled`
  records the show as cancelled, and the late `ShowScheduled` puts nothing
  on sale.
- Booking no longer depends on catalog to sell seats of a known show.
- **Cost:** eventual consistency. For a moment after the admin's 202, a
  user can still open the seat map or start a hold; the hold is released by
  the saga. A payment in that window is refused (`ShowNotBookable`).
- **Cost:** more moving parts: three processors, a command type, two
  tables changed. `dispatch-messages` and `handle-messages` must run
  continuously or the saga stalls.
- **Cost:** the workers can't push Socket.IO updates (the gateway lives in
  the HTTP process); clients learn of the cancellation on their next request.
  A Redis emitter would fix that.
- Revisit if the saga gains a step that can fail permanently and needs
  undoing (e.g. "offer a replacement show"): that calls for an orchestrator.
