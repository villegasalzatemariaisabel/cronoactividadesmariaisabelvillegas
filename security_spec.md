# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Owner Isolation**: Every user profile (`/users/{userId}`), deliverable (`/deliverables/{deliverableId}`), reminder (`/reminders/{reminderId}`), class note (`/classNotes/{noteId}`), and media resource (`/mediaResources/{resourceId}`) belongs strictly to a single verified user (`ownerId == request.auth.uid`, or `userId == request.auth.uid`).
2. **Identity & Temporal Integrity**: `ownerId` and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
3. **Referential Consistency for Reminders**: Creating a reminder requires verifying that the referenced `deliverableId` exists in `/deliverables/{deliverableId}` and belongs to `request.auth.uid` (unless `deliverableId == 'general'`, wait: better to enforce valid existing deliverable or explicit `'general'`? Enforcing `exists(/databases/$(database)/documents/deliverables/$(incoming().deliverableId))` when creating a reminder guarantees no orphaned reminders!).
4. **Strict Field Allowlisting & Size Bounds**: Every string field has strict `.size()` bounds; `keyTakeaways` array is capped at `<= 8` items; `progress` is bounded `0..100`; document IDs match `^[a-zA-Z0-9_-]+$` and length `<= 128`.
5. **PII Isolation**: `/users/{userId}` contains email and profile data and is readable/writable strictly by `request.auth.uid == userId` with `email_verified == true`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read on `/deliverables/deliv_1`.
2. Unverified email user (`email_verified: false`) attempting `create` on `/deliverables/deliv_1`.
3. Spoofed `ownerId` (`ownerId: "victim_uid"`) during `create` on `/deliverables/deliv_1`.
4. Shadow/ghost field injection (`isAdmin: true`) during `create` on `/users/{uid}`.
5. Client-forged timestamp (`createdAt: "2020-01-01T00:00:00Z"`) instead of `request.time`.
6. Cross-user `list` query without `where('ownerId', '==', uid)`.
7. Path variable poisoning (`/deliverables/bad$id*with*chars` or >128 chars).
8. Oversized payload injection (`content` > 5000 chars on `/classNotes/{noteId}`).
9. Unbounded array injection (`keyTakeaways` with 9+ elements on `/classNotes/{noteId}`).
10. Immutable field mutation (`ownerId` or `createdAt` modified during `update`).
11. Unrelated field type poisoning (`progress: "100"` string instead of number, or `progress: 500` > 100).
12. Orphaned reminder creation pointing to non-existent or another user's `deliverableId`.
