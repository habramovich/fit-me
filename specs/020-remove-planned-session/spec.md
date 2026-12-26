# Feature Specification: Remove a planned session

**Feature Branch**: `020-remove-planned-session`

**Created**: 2026-12-26

**Status**: Approved

**Input**: Owner request: "how can I decline session planned a while ago and plan new one?" and then
"Just add remove button on planned session".

## User Story - Remove the planned session from Today (Priority: P1)

The "Your planned session" card on Today holds a session the owner no longer wants to do. They tap
**Remove**, confirm, and the card goes. The next time they plan that kind of session, they get a new
one.

**Acceptance Scenarios**:

1. **Given** the planned-session card, **Then** it has a Remove button next to Start and Review.
2. **Given** the person taps Remove, **Then** the app asks them to confirm. Cancelling changes
   nothing.
3. **Given** they confirm, **Then** that session leaves the card, also after reopening the app and on
   their other devices.
4. **Given** another planned session they haven't done, **Then** the card shows that one next, and it
   can be removed too.
5. **Given** a removed session, **When** they plan the same type, length, focus and position,
   **Then** a new plan is made with their current settings.
6. **Given** no connection, **Then** Remove works and is saved when the connection returns.

## Requirements

- **FR-001**: The planned-session card MUST offer Remove, with a confirmation.
- **FR-002**: A removed plan MUST NOT be offered again. Session history, progress and saved sets MUST
  NOT change.

## Out of scope

- Changing how exercises that no longer fit the profile are replaced in a kept plan.
- A Remove button on the plan screen.

## Notes

A removed plan is kept and marked as used, without a session. It is not deleted: the next plan then
counts as a new one, so it differs from the removed one even on the same day. No change to the
security rules or to stored fields.

This is a small change, so there is no separate plan or task list.
