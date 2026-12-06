# Firestore Security Specification

## Data Invariants
1. **Student Workspace Isolation (`/students/{userId}`)**: A student workspace document belongs strictly to one authenticated, email-verified user (`uid == request.auth.uid == userId`). No user may read, list, create, update, or delete another student's PII (`email`) or workspace data.
2. **Immutable Ownership & Server Timestamps**: `uid` and `createdAt` cannot be modified after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
3. **Bounded Payloads**: All strings (`uid`, `email`, `displayName`) and arrays/maps (`planner.exams`, `planner.tasks`, `planner.att`, `gpa.saved`, `scheduleNotes`) enforce strict size limits and field allowlists (`hasAll`/`hasOnly`).
4. **Admin-Only Shared Hub, Allowlist & Role Management (`/admins/{userId}`, `/allowed_emails/{email}`, `/hub_public/{docId}`)**: Only verified admins (`request.auth.token.email_verified == true` and either the bootstrapped admin email or an existing `/admins/{uid}` document) may write to `/admins`, manage `/allowed_emails`, or write to `/hub_public`.
5. **No Blanket Reads or Lists**: All private collections (`/students`, `/profiles_private`, `/admins`) forbid `list` queries (`allow list: if false`) and never use `allow read: if isSignedIn()`. Non-admin users may only `get` their own lowercased `/allowed_emails/{email}` record (`email == request.auth.token.email.lower()`) and cannot `list` `/allowed_emails`.
6. **Batch-Only Access, Gmail Approval Gate & Profile Privacy Split (`/access_requests/{userId}`, `/profiles_private/{userId}`, `/profiles_public/{userId}`)**:
   - `isBatchMember()` requires verified `@sust.edu` or `@student.sust.edu` email, admin role, or an admin-approved `/allowed_emails/{email}` entry.
   - Non-SUST `@gmail.com` users who are not allowlisted cannot create or update `/profiles_private/{userId}` or `/profiles_public/{userId}` (`create` and `update` both enforce `isBatchMember()`). Instead, they may only submit/read/update their own `/access_requests/{userId}` record with `status: 'pending'` while awaiting admin approval.
   - Only verified admins may `list` `/access_requests`, update `status` (`approved` / `rejected`) alongside `reviewedByUid` and `adminNote`, and grant `/allowed_emails/{email}` access.
   - `/profiles_private/{userId}` stores the approved student's complete profile including private sectors, NID, and `hideFromDirectory` opt-out preference. Strictly `allow get, delete` for verified owner or admin; `allow create, update` for `isBatchMember() && (isOwner(userId) || isAdmin())`; `list` is strictly forbidden.
   - `/profiles_public/{userId}` contains ONLY sectors toggled public by the student (and is completely deleted if `hideFromDirectory == true`). Unauthenticated visitors and unapproved external `@gmail.com` accounts have **zero** read/list access.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read/write to `/students/alice`, `/profiles_private/alice`, `/profiles_public/alice`, `/access_requests/alice`, or `/allowed_emails/a@gmail.com`.
2. Arbitrary verified external `@gmail.com` user (not admin, not `@sust.edu`/`@student.sust.edu`, not in `/allowed_emails`) attempting `get` or `list` on `/profiles_public` or `create`/`update` on `/profiles_private/bob`.
3. Non-admin Gmail user attempting to create `/access_requests/bob` with `status: 'approved'`, forged `reviewedByUid`, or self-approve via update.
4. Non-admin student attempting to read/list `/allowed_emails`, list `/access_requests`, or write `/allowed_emails/intruder@gmail.com` to self-allowlist.
5. Authenticated user `bob` reading or listing `/profiles_private/alice` or `/access_requests/alice` (Private PII/NID leak attempt).
6. Authenticated user `alice` writing `/profiles_private/alice`, `/profiles_public/alice`, or `/access_requests/alice` with `uid: "bob"` (Identity spoofing).
7. Authenticated user `alice` writing with `email_verified: false` (Unverified / Email spoof attack).
8. Shadow-field injection (`isAdmin: true`, `role: "admin"`, `verified: true`) on `/students/alice`, `/access_requests/alice`, or `/profiles_*`.
9. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time`).
10. Updating immutable fields (`uid`, `email`, or `createdAt`) on `/students/alice`, `/access_requests/alice`, or `/profiles_*`.
11. Oversized string/ID/signature poisoning (`userId` > 128 chars or invalid regex, `displayName`/`fullName` > 120 chars, oversized signature path or map keys).
12. Non-admin student attempting to promote themselves by creating `/admins/bob` or modifying `/hub_public/live_state`.
