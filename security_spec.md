# DICETUBE Firestore Security Specification

## Data Invariants
1. User profiles (`/users/{userId}`) belong strictly to `request.auth.uid == userId` with verified email (`request.auth.token.email_verified == true`), store zero PII (`email`, `phone`, `address` omitted), and enforce `createdAt` immutability and `request.time` server timestamps.
2. User library entries (`/users/{userId}/library/{videoId}`) belong strictly to `userId == request.auth.uid`. Both `get` and `list` enforce `resource.data.userId == request.auth.uid`, and `create`/`update` enforce `isValidId(userId)`, `isValidId(videoId)`, `incoming().userId == userId`, `incoming().videoId == videoId`, and existence of parent `/users/{userId}` on creation (`exists(...)`).
3. Video comments (`/videos/{videoId}/comments/{commentId}`) can be read by users, while `create` requires `isVerifiedUser()`, valid `videoId`/`commentId`, `incoming().authorUid == request.auth.uid`, `incoming().createdAt == request.time`, and bounded field lengths (`text <= 1000`, `authorName <= 80`). Updates/deletes are restricted strictly to `existing().authorUid == request.auth.uid`, keeping `authorUid`, `videoId`, and `createdAt` immutable.
4. Comment likes (`/videos/{videoId}/comments/{commentId}/likes/{userId}`) enforce parent comment existence (`exists(...)`), `userId == request.auth.uid`, `incoming().userId == userId`, and `incoming().createdAt == request.time`.

## The "Dirty Dozen" Attack Payloads (All Must Result in PERMISSION_DENIED)
1. **Unauthenticated profile write**: Anonymous request writing `/users/user123`.
2. **Cross-user library read/list**: Authenticated `userA` reading or listing `/users/userB/library`.
3. **Unverified email write**: Authenticated user with `email_verified: false` creating a comment or library entry.
4. **Shadow field injection on profile**: Creating `/users/userA` with extra `{ role: "admin" }` or `{ isVerified: true }`.
5. **Identity spoofing on comment**: `userA` creating `/videos/yt-123/comments/c1` with `authorUid: "userB"`.
6. **Client-spoofed timestamp**: Creating `/users/userA/library/yt-123` with backdated `createdAt` / `updatedAt` != `request.time`.
7. **Immutable field mutation**: Updating `/users/userA/library/yt-123` to alter `videoId`, `userId`, or `createdAt`.
8. **ID Poisoning**: Creating `/videos/${"a".repeat(500)}/comments/bad..id` (invalid chars or >128 bytes).
9. **Resource exhaustion (1MB comment text)**: Creating a comment with `text` length > 1000 chars.
10. **Orphaned comment like**: Creating `/videos/yt-123/comments/missing/likes/userA` when the parent comment does not exist.
11. **Comment hijack update**: `userB` updating `text` on a comment authored by `userA`.
12. **Path mismatch**: Creating `/users/userA/library/yt-123` with `data.videoId: "yt-999"`.
