---
name: Deal status flow
description: How the pending/approved/rejected deal approval flow works
---

## Rules

- Deals submitted by **authenticated users** (non-admin) get `status='pending'` and are hidden from the public feed.
- Deals submitted by **admins** (or unauthenticated — legacy) get `status='approved'` immediately.
- The public `/api/deals` feed filters `WHERE status='approved' AND is_expired=false`.
- Admins use `PATCH /api/admin/deals/:id/status` to approve, reject, or re-queue deals.
- The `status` column defaults to `'approved'` in the DB schema for backward compatibility with seeded/legacy deals.

**Why:** Prevents spam — real users need admin review. Admins trust themselves.

**How to apply:** Whenever the `POST /deals` route is modified, preserve the `isAdmin ? 'approved' : 'pending'` status assignment.
